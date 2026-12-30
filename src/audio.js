// Warm procedural sound design, music ducking, and unit vocabulary audio playback.

export function createAudio() {
  let ctx = null;
  let enabled = true;
  let voice = null;
  const music = new Audio('run.mp3');
  music.loop = true;
  music.preload = 'none';
  music.volume = 0.22;

  function unlock() {
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore blocked audio contexts
    }
  }

  function setEnabled(on) {
    enabled = !!on;
    if (!enabled) {
      music.pause();
      if (voice) voice.pause();
    }
  }

  function setMusic(playing, duck = false) {
    if (!enabled || !playing) {
      music.pause();
      return;
    }
    music.volume = duck ? 0.06 : 0.21;
    music.play().catch(() => {});
  }

  function stopVoice() {
    if (voice) {
      try {
        voice.pause();
      } catch {}
      voice = null;
    }
  }

  function speakUnitWord(bank, wordKey, onError) {
    if (!bank?.audio?.[wordKey]) return false;
    stopVoice();
    const clip = new Audio('data:audio/mpeg;base64,' + bank.audio[wordKey]);
    clip.volume = 1.0;
    voice = clip;
    clip.play().catch(err => {
      if (err?.name !== 'AbortError' && onError) onError();
    });
    return true;
  }

  // Warm marimba / harmonic bell tones rather than harsh retro square beeps
  function note(freq, duration = 0.14, vol = 0.06, type = 'triangle', delay = 0, slideTo = null) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, now);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.025);
  }

  function whoosh(duration = 0.28, cutoff = 1800, vol = 0.08, delay = 0) {
    if (!enabled || !ctx) return;
    const now = ctx.currentTime + delay;
    const len = Math.max(1, Math.ceil(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoff * 0.6, now);
    filter.frequency.exponentialRampToValueAtTime(cutoff * 1.4, now + duration);
    filter.Q.value = 1.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  function play(kind) {
    if (!enabled || !ctx) return;
    switch (kind) {
      case 'ui':
        note(520, 0.08, 0.045, 'sine', 0, 680);
        break;
      case 'lane':
        whoosh(0.09, 1200, 0.035);
        break;
      case 'jump':
        note(260, 0.16, 0.055, 'triangle', 0, 560);
        whoosh(0.14, 1500, 0.04);
        break;
      case 'doubleJump':
        note(420, 0.18, 0.06, 'sine', 0, 880);
        whoosh(0.18, 2200, 0.05);
        break;
      case 'slide':
        whoosh(0.22, 900, 0.065);
        break;
      case 'spring':
        note(240, 0.28, 0.075, 'triangle', 0, 920);
        note(480, 0.24, 0.04, 'sine', 0.05, 1180);
        break;
      case 'boost':
        whoosh(0.36, 2600, 0.085);
        note(392, 0.22, 0.055, 'triangle', 0, 784);
        note(587, 0.26, 0.05, 'sine', 0.06, 1046);
        break;
      case 'gem':
        note(880, 0.09, 0.035, 'sine', 0, 1320);
        break;
      case 'correct':
        note(523.25, 0.16, 0.07, 'triangle', 0);
        note(659.25, 0.18, 0.07, 'triangle', 0.07);
        note(783.99, 0.28, 0.075, 'sine', 0.14);
        break;
      case 'smash':
        whoosh(0.26, 1100, 0.14);
        note(170, 0.22, 0.09, 'triangle', 0, 62);
        note(587, 0.22, 0.06, 'sine', 0.09, 880);
        break;
      case 'wrong':
        note(275, 0.2, 0.065, 'triangle', 0, 195);
        note(215, 0.24, 0.055, 'triangle', 0.1, 155);
        break;
      case 'stumble':
        whoosh(0.18, 700, 0.09);
        note(190, 0.2, 0.07, 'triangle', 0, 95);
        break;
      case 'checkpoint':
        note(440, 0.18, 0.065, 'triangle', 0);
        note(554.37, 0.18, 0.065, 'triangle', 0.09);
        note(659.25, 0.24, 0.07, 'sine', 0.18);
        note(880, 0.38, 0.07, 'sine', 0.27);
        break;
      case 'rush':
        whoosh(0.6, 2800, 0.1);
        note(330, 0.3, 0.07, 'triangle', 0, 660);
        note(495, 0.35, 0.065, 'sine', 0.08, 990);
        note(660, 0.45, 0.06, 'sine', 0.16, 1320);
        break;
      case 'magnet':
        note(320, 0.14, 0.04, 'sine', 0, 520);
        break;
      case 'victory':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          note(f, 0.38, 0.075, 'triangle', idx * 0.11);
        });
        break;
    }
  }

  return { unlock, setEnabled, setMusic, speakUnitWord, stopVoice, play };
}
