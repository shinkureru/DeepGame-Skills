/**
 * Local one-shot foley with one caller-owned Web Audio graph.
 * Call unlock() directly in a DOM activation; play() never creates or resumes it.
 * No clocks, autoplay, external assets, listener registration, or queued cues.
 */
export const CUE_PRIORITIES = Object.freeze({
  charge: 1, dash: 2, swing1: 2, swing2: 2, swing3: 2,
  impact1: 3, impact2: 4, impact3: 5, recover: 1, backstep: 1,
});
const NAMES = Object.freeze(Object.keys(CUE_PRIORITIES));
const MAX_VOICES = 4;
// Max simultaneous distinct approved peaks: .73+.64+.55+.41=2.33 fs.
// 2.33*.42=.9786 fs even if all four source peaks line up in phase.
const SFX_GAIN = 0.42;

export function createAudio(resolveAsset = name => new URL('assets/audio/' + name + '.wav', document.baseURI).href) {
  let context = null;
  let bus = null;
  let enabled = false;
  let disposed = false;
  let loading = null;
  let lifetime = null;
  const buffers = new Map();
  const voices = new Set();
  let voicePeak = 0;
  let starts = 0;

  function clean(voice, stop) {
    if (!voices.delete(voice)) return;
    const source = voice.source;
    source.onended = null;
    if (stop) {
      try { source.stop(); } catch { /* Ended or unsupported graph state. */ }
    }
    try { source.disconnect(); } catch { /* Already disconnected. */ }
    try { source.buffer = null; } catch { /* Some hosts disallow reassignment after start. */ }
  }

  function stopAll() {
    // Muting or seeking cancels all scheduled/playing cues immediately.
    for (const voice of voices) clean(voice, true);
  }

  function setEnabled(value) {
    if (disposed) return false;
    enabled = Boolean(value);
    if (!enabled) stopAll();
    return enabled;
  }

  async function cacheAll(current, signal) {
    const missing = NAMES.filter(name => !buffers.has(name));
    await Promise.allSettled(missing.map(async name => {
      const file = resolveAsset(name);
      const response = await fetch(file, { signal });
      if (!response.ok) throw new Error('SFX asset could not be read: ' + name);
      const bytes = await response.arrayBuffer();
      if (signal.aborted || disposed) return;
      const decoded = await current.decodeAudioData(bytes);
      if (!signal.aborted && !disposed && current === context) buffers.set(name, decoded);
    }));
  }

  async function unlock() {
    if (disposed) return false;
    try {
      if (!context) {
        const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!Audio) return false;
        context = new Audio();
        bus = context.createGain();
        bus.gain.value = SFX_GAIN;
        bus.connect(context.destination);
        lifetime = new AbortController();
      }
      const current = context;
      // Start resume while trusted activation is still on the call stack.
      const resuming = current.state === 'running' ? Promise.resolve() : current.resume();
      if (!loading && buffers.size < NAMES.length) {
        loading = cacheAll(current,lifetime.signal).finally(() => { loading = null; });
      }
      await Promise.all([resuming, loading]);
      return !disposed && current.state === 'running' && buffers.size > 0;
    } catch {
      // The visual timeline remains authoritative. Next explicit intent can retry.
      return false;
    }
  }

  function play(name) {
    if (disposed || !enabled || context?.state !== 'running' || !buffers.has(name)) return false;
    const priority = CUE_PRIORITIES[name];
    // A retrigger of the same authored one-shot replaces the previous voice.
    for (const current of voices) {
      if (current.name === name) clean(current, true);
    }
    if (voices.size >= MAX_VOICES) {
      let candidate = null;
      for (const current of voices) {
        if (!candidate || current.priority < candidate.priority) candidate = current;
      }
      if (!candidate || candidate.priority > priority) return false;
      clean(candidate, true);
    }
    const source = context.createBufferSource();
    const voice = { source, name, priority };
    try {
      source.buffer = buffers.get(name);
      source.connect(bus);
      source.onended = () => clean(voice, false);
      voices.add(voice);
      source.start();
      voicePeak = Math.max(voicePeak, voices.size);
      starts++;
      return true;
    } catch {
      if (voices.has(voice)) clean(voice, true);
      else { try { source.disconnect(); } catch {} }
      return false;
    }
  }

  function stats() {
    let pcmBytes = 0;
    for (const buffer of buffers.values()) pcmBytes += buffer.length * buffer.numberOfChannels * 4;
    return Object.freeze({
      enabled, disposed, decoded: buffers.size, pcmBytes, activeVoices: voices.size,
      voicePeak, starts, contextState: context?.state ?? (disposed ? 'closed' : 'uncreated'),
    });
  }

  async function dispose() {
    if (disposed) return;
    disposed = true;
    enabled = false;
    lifetime?.abort();
    stopAll();
    buffers.clear();
    if (bus) { try { bus.disconnect(); } catch {} }
    const current = context;
    context = bus = lifetime = null;
    if (current && current.state !== 'closed') {
      try { await current.close(); } catch { /* Host shutdown or already closed. */ }
    }
  }

  return Object.freeze({ unlock, play, setEnabled, stopAll, stats, dispose });
}
