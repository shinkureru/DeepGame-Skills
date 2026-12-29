extends SceneTree

class Probe extends Node:
	var exited := false
	func _exit_tree():
		exited = true

func _initialize():
	call_deferred("check")

func check():
	for i in range(10):
		var p := Probe.new()
		root.add_child(p)
		if not p.is_inside_tree():
			printerr("FAIL enter")
			quit(1)
			return
		root.remove_child(p)
		if not p.exited or p.is_inside_tree():
			printerr("FAIL exit")
			quit(1)
			return
		p.free()
	print("PASS 10 actual native Godot scene enter/exit cycles")
	quit(0)
