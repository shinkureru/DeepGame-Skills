"""Synthetic contract probes. Not a game, real engine, device, or server test."""

from collections import deque
from dataclasses import dataclass, replace
import random
import unittest


@dataclass(frozen=True)
class CardState:
    hand: tuple[str, ...] = ("jab#1", "guard#1")
    discard: tuple[str, ...] = ()
    energy: int = 2
    shield: int = 0
    hp: int = 9
    receipts: tuple[tuple[str, str], ...] = ()


def play(s, command_id, card_id):
    past = dict(s.receipts)
    if not command_id or (command_id in past and past[command_id] != card_id):
        return s, "REFUSED"
    if command_id in past:
        return s, "REPLAY"
    cards = {"jab": (2, 4, 0), "guard": (1, 0, 3)}
    definition, sep, instance = card_id.partition("#")
    if not sep or not instance or s.hand.count(card_id)!=1 or definition not in cards or s.hp==0:
        return s, "REFUSED"
    cost, damage, guard = cards[definition]
    if s.energy < cost:
        return s, "REFUSED"
    return replace(
        s,
        hand=tuple(c for c in s.hand if c != card_id),
        discard=s.discard + (card_id,),
        energy=s.energy - cost,
        shield=s.shield + guard,
        hp=max(0, s.hp - damage),
        receipts=s.receipts + ((command_id, card_id),),
    ), "APPLIED"


def move(src, dst, amount, cap, partial=False):
    if (any(type(x) is not int for x in (src, dst, amount, cap))
            or not 0 <= dst <= cap or not 0 < amount <= src):
        return src, dst, 0
    fits = min(amount, cap - dst)
    if fits < amount and not partial:
        return src, dst, 0
    return src - fits, dst + fits, fits


def seeded_corridor(seed, rows=5, cols=6):
    if not (3 <= rows <= 8 and 3 <= cols <= 8):
        raise ValueError("bounded toy dimensions are 3..8")
    turns = ["south"] * (rows - 1) + ["east"] * (cols - 1)
    random.Random(seed).shuffle(turns)
    visited = [(0, 0)]
    for direction in turns:
        row, col = visited[-1]
        visited.append((row + (direction == "south"), col + (direction == "east")))
    return tuple(visited)


def reachable_with_key(edges, pickup, start, goal):
    """A unique consumable key in bounded fixture; remember whether it was taken."""
    start_state = (start, 0, False)
    seen = {start_state}
    pending = deque([start_state])
    while pending:
        position, key_count, picked = pending.popleft()
        if position == goal:
            return True
        if position == pickup and not picked:
            key_count, picked = 1, True
        for target, cost in edges.get(position, ()):
            if key_count >= cost:
                step = target, key_count - cost, picked
                if step not in seen:
                    seen.add(step)
                    pending.append(step)
    return False


@dataclass(frozen=True)
class Quest:
    active: bool = True
    objective_ready: bool = False
    complete: bool = False
    reward: int = 0
    used: frozenset[str] = frozenset()


def turn_in(state, event_id, tick, deadline):
    # This fixture explicitly resolves expiry first when tick == deadline.
    if event_id in state.used or not state.active:
        return state
    if tick >= deadline:
        return replace(state, active=False)
    if not state.objective_ready:return state
    return Quest(active=False, objective_ready=True, complete=True, reward=state.reward + 5, used=state.used | {event_id})


class GameplayContracts(unittest.TestCase):
    def test_card_rejection_atomic(self):
        before = CardState(energy=1)
        after, receipt = play(before, "act-0", "jab#1")
        self.assertEqual(receipt, "REFUSED")
        self.assertIs(before, after)

    def test_card_order_and_unique_zones(self):
        initial = CardState()
        guarded, result = play(initial, "act-1", "guard#1")
        self.assertEqual(("APPLIED", 1, 3), (result, guarded.energy, guarded.shield))
        self.assertEqual(sorted(initial.hand), sorted(guarded.hand + guarded.discard))
        self.assertEqual(len(set(guarded.hand + guarded.discard)), 2)
        self.assertEqual(play(guarded, "act-2", "jab#1"), (guarded, "REFUSED"))

    def test_card_receipt_replay_and_conflict(self):
        applied, _ = play(CardState(), "act-1", "jab#1")
        self.assertEqual(5, applied.hp)
        self.assertEqual((applied, "REPLAY"), play(applied, "act-1", "jab#1"))
        self.assertEqual((applied, "REFUSED"), play(applied, "act-1", "guard#1"))

    def test_card_instances_share_definition_not_identity(self):
        initial=CardState(hand=("jab#1","jab#2","guard#1"))
        after,result=play(initial,"act-duplicate-def","jab#1")
        self.assertEqual(result,"APPLIED")
        self.assertEqual(after.hand,("jab#2","guard#1"))
        self.assertEqual(after.discard,("jab#1",))
        self.assertEqual(sorted(initial.hand),sorted(after.hand+after.discard))
        corrupt=CardState(hand=("jab#1","jab#1"))
        self.assertEqual(play(corrupt,"act-invalid","jab#1"),(corrupt,"REFUSED"))

    def test_inventory_refusal_and_partial_conserve(self):
        self.assertEqual((7, 4, 0), move(7, 4, 2, 5))
        self.assertEqual((6, 5, 1), move(7, 4, 2, 5, partial=True))
        self.assertEqual((7, 4, 0), move(7, 4, -1, 5))

    def test_pcg_bounded_seeded_replay_and_route(self):
        for seed in range(100):
            cells = seeded_corridor(seed)
            self.assertEqual(cells, seeded_corridor(seed))
            self.assertEqual(((0, 0), (4, 5)), (cells[0], cells[-1]))
            self.assertEqual(10, len(set(cells)))
            for (r1, c1), (r2, c2) in zip(cells, cells[1:]):
                self.assertEqual(1, abs(r2 - r1) + abs(c2 - c1))
        with self.assertRaises(ValueError):
            seeded_corridor(5, 20, 20)

    def test_pcg_key_is_one_use_and_behind_gate_is_unreachable(self):
        edges = {"S": [("K", 0), ("D", 1)], "K": [("S", 0)], "D": [("E", 0)]}
        self.assertTrue(reachable_with_key(edges, "K", "S", "E"))
        self.assertFalse(reachable_with_key(edges, "D", "S", "E"))
        edges["D"] = [("E", 1), ("S", 0)]
        self.assertFalse(reachable_with_key(edges, "K", "S", "E"))

    def test_quest_deadline_boundary_and_no_double_reward(self):
        incomplete = Quest()
        self.assertIs(turn_in(incomplete, "e-1", 9, 10),incomplete)
        initial = Quest(objective_ready=True)
        paid = turn_in(initial, "e-1", 9, 10)
        self.assertTrue(paid.complete)
        self.assertEqual(5, paid.reward)
        self.assertEqual(paid, turn_in(paid, "e-1", 9, 10))
        self.assertEqual(paid, turn_in(paid, "e-2", 9, 10))
        self.assertEqual(Quest(active=False,objective_ready=True), turn_in(initial, "e-1", 10, 10))


if __name__ == "__main__":
    unittest.main()
