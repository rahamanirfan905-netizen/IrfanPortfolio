import { useEffect, useRef, useState } from "react";
import { MdVolumeOff, MdVolumeUp } from "react-icons/md";
import "./styles/BackgroundAudio.css";

const STORAGE_KEY = "portfolio-audio-muted";
const MASTER_VOLUME = 0.2;

// D minor / Drop-D inspired dark atmospheric power-chord progression
const CHORDS = [
  { root: 73.42, fifth: 110.0, octave: 146.83, sub: 36.71 }, // D2
  { root: 58.27, fifth: 87.31, octave: 116.54, sub: 29.14 }, // Bb1
  { root: 65.41, fifth: 98.0, octave: 130.81, sub: 32.7 }, // C2
  { root: 55.0, fifth: 82.41, octave: 110.0, sub: 27.5 }, // A1
];

// Slow melancholic electric-lead motif (frequencies in Hz)
const LEAD_NOTES = [
  293.66, // D4
  349.23, // F4
  329.63, // E4
  261.63, // C4
  293.66, // D4
  220.0, // A3
  233.08, // Bb3
  220.0, // A3
];

function createOverdriveCurve(amount: number): Float32Array {
  const samples = 44100;
  const curve = new Float32Array(samples);
  const k = amount;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    // Warm analog-style soft clipping
    curve[i] = Math.tanh(k * x);
  }
  return curve;
}

function createReverbImpulse(
  ctx: AudioContext,
  duration = 3.2,
  decay = 2.6
): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      data[i] = (Math.random() * 2 - 1) * env;
    }
  }
  return impulse;
}

interface AudioEngine {
  ctx: AudioContext;
  masterGain: GainNode;
  schedulerId: number | null;
  stop: () => void;
}

function createAmbientMetalEngine(): AudioEngine {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  const ctx = new AudioCtx();

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  masterGain.connect(ctx.destination);

  // Subtle dark cabinet lowpass + reverb bus
  const dryBus = ctx.createGain();
  dryBus.gain.value = 0.65;
  dryBus.connect(masterGain);

  const reverb = ctx.createConvolver();
  reverb.buffer = createReverbImpulse(ctx, 3.4, 2.4);
  const wetBus = ctx.createGain();
  wetBus.gain.value = 0.45;
  reverb.connect(wetBus);
  wetBus.connect(masterGain);

  // Warm guitar amp chain (shared for smooth CPU usage)
  const ampDrive = ctx.createWaveShaper();
  ampDrive.curve = createOverdriveCurve(3.4);
  ampDrive.oversample = "2x";

  const cabMidBoost = ctx.createBiquadFilter();
  cabMidBoost.type = "peaking";
  cabMidBoost.frequency.value = 260;
  cabMidBoost.Q.value = 1.0;
  cabMidBoost.gain.value = 3.5;

  const cabLowpass = ctx.createBiquadFilter();
  cabLowpass.type = "lowpass";
  cabLowpass.frequency.value = 820;
  cabLowpass.Q.value = 1.4;

  const guitarBus = ctx.createGain();
  guitarBus.gain.value = 0.36;

  ampDrive.connect(cabMidBoost);
  cabMidBoost.connect(cabLowpass);
  cabLowpass.connect(guitarBus);
  guitarBus.connect(dryBus);
  guitarBus.connect(reverb);

  // Lead ambient bus (higher shimmer, spacious reverb)
  const leadDrive = ctx.createWaveShaper();
  leadDrive.curve = createOverdriveCurve(2.5);
  const leadFilter = ctx.createBiquadFilter();
  leadFilter.type = "lowpass";
  leadFilter.frequency.value = 1400;
  leadFilter.Q.value = 1.2;
  const leadBus = ctx.createGain();
  leadBus.gain.value = 0.14;
  leadDrive.connect(leadFilter);
  leadFilter.connect(leadBus);
  leadBus.connect(dryBus);
  leadBus.connect(reverb);

  const barDuration = 3.6; // ~67 BPM, 4 beats per chord
  let step = 0;

  const playChordBar = (startTime: number, chordIndex: number) => {
    const chord = CHORDS[chordIndex % CHORDS.length];
    const voices = [
      { freq: chord.root, detune: -7, gain: 0.48 },
      { freq: chord.root, detune: 7, gain: 0.48 },
      { freq: chord.fifth, detune: -5, gain: 0.34 },
      { freq: chord.fifth, detune: 5, gain: 0.34 },
      { freq: chord.octave, detune: 0, gain: 0.18 },
    ];

    // Sustained atmospheric distorted power-chord pad
    voices.forEach(({ freq, detune, gain }) => {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime(detune, startTime);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.exponentialRampToValueAtTime(gain, startTime + 0.45);
      env.gain.setValueAtTime(gain * 0.85, startTime + barDuration - 0.55);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + barDuration + 0.25);

      osc.connect(env);
      env.connect(ampDrive);
      osc.start(startTime);
      osc.stop(startTime + barDuration + 0.3);
    });

    // Deep sub-bass anchor
    const subOsc = ctx.createOscillator();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(chord.sub, startTime);
    const subEnv = ctx.createGain();
    subEnv.gain.setValueAtTime(0.0001, startTime);
    subEnv.gain.exponentialRampToValueAtTime(0.32, startTime + 0.3);
    subEnv.gain.setValueAtTime(0.28, startTime + barDuration - 0.5);
    subEnv.gain.exponentialRampToValueAtTime(0.0001, startTime + barDuration + 0.2);
    subOsc.connect(subEnv);
    subEnv.connect(dryBus);
    subOsc.start(startTime);
    subOsc.stop(startTime + barDuration + 0.25);

    // Subtle slow palm-muted low chug pulse (beats 1 & 3)
    [0, barDuration / 2].forEach((offset) => {
      const t = startTime + offset;
      const chugOsc = ctx.createOscillator();
      chugOsc.type = "triangle";
      chugOsc.frequency.setValueAtTime(chord.root * 1.02, t);
      chugOsc.frequency.exponentialRampToValueAtTime(chord.root * 0.96, t + 0.24);

      const chugEnv = ctx.createGain();
      chugEnv.gain.setValueAtTime(0.0001, t);
      chugEnv.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
      chugEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);

      chugOsc.connect(chugEnv);
      chugEnv.connect(ampDrive);
      chugOsc.start(t);
      chugOsc.stop(t + 0.36);
    });

    // Distant peaceful echoing guitar lead (2 slow notes per bar)
    [0, 1].forEach((half) => {
      const noteIdx = (chordIndex * 2 + half) % LEAD_NOTES.length;
      const t = startTime + half * (barDuration / 2) + 0.15;
      const leadOsc = ctx.createOscillator();
      leadOsc.type = "triangle";
      leadOsc.frequency.setValueAtTime(LEAD_NOTES[noteIdx], t);

      const vibrato = ctx.createOscillator();
      vibrato.frequency.value = 4.6;
      const vibGain = ctx.createGain();
      vibGain.gain.value = 2.2;
      vibrato.connect(vibGain);
      vibGain.connect(leadOsc.frequency);

      const leadEnv = ctx.createGain();
      leadEnv.gain.setValueAtTime(0.0001, t);
      leadEnv.gain.exponentialRampToValueAtTime(0.45, t + 0.22);
      leadEnv.gain.exponentialRampToValueAtTime(0.0001, t + barDuration * 0.55);

      leadOsc.connect(leadEnv);
      leadEnv.connect(leadDrive);
      leadOsc.start(t);
      vibrato.start(t);
      leadOsc.stop(t + barDuration * 0.6);
      vibrato.stop(t + barDuration * 0.6);
    });
  };

  let nextBarTime = ctx.currentTime + 0.08;
  const scheduleAhead = () => {
    while (nextBarTime < ctx.currentTime + barDuration * 1.4) {
      playChordBar(nextBarTime, step);
      nextBarTime += barDuration;
      step += 1;
    }
  };

  scheduleAhead();
  const schedulerId = window.setInterval(scheduleAhead, 900);

  return {
    ctx,
    masterGain,
    schedulerId,
    stop: () => {
      window.clearInterval(schedulerId);
      ctx.close().catch(() => {});
    },
  };
}

const BackgroundAudio = () => {
  const engineRef = useRef<AudioEngine | null>(null);
  const suspendTimerRef = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const startAudio = async () => {
    if (suspendTimerRef.current !== null) {
      window.clearTimeout(suspendTimerRef.current);
      suspendTimerRef.current = null;
    }
    if (!engineRef.current) {
      engineRef.current = createAmbientMetalEngine();
    }
    const { ctx, masterGain } = engineRef.current;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
    masterGain.gain.exponentialRampToValueAtTime(MASTER_VOLUME, now + 1.8);
    setIsPlaying(true);
    return true;
  };

  const stopAudio = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (suspendTimerRef.current !== null) {
      window.clearTimeout(suspendTimerRef.current);
    }
    const { ctx, masterGain } = engine;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    suspendTimerRef.current = window.setTimeout(() => {
      if (ctx.state === "running") {
        ctx.suspend().catch(() => {});
      }
      suspendTimerRef.current = null;
    }, 500);
    setIsPlaying(false);
  };

  useEffect(() => {
    const userMuted = localStorage.getItem(STORAGE_KEY) === "true";
    if (userMuted) return;

    // Auto-start softly on first user interaction (respecting browser autoplay rules)
    const onFirstInteraction = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest(".audio-toggle")) return;
      startAudio();
      cleanupListeners();
    };

    const cleanupListeners = () => {
      document.removeEventListener("pointerdown", onFirstInteraction);
      document.removeEventListener("keydown", onFirstInteraction);
    };

    document.addEventListener("pointerdown", onFirstInteraction, { once: false });
    document.addEventListener("keydown", onFirstInteraction, { once: false });

    return () => {
      cleanupListeners();
      if (suspendTimerRef.current !== null) {
        window.clearTimeout(suspendTimerRef.current);
        suspendTimerRef.current = null;
      }
      if (engineRef.current) {
        engineRef.current.stop();
        engineRef.current = null;
      }
    };
  }, []);

  const handleToggle = () => {
    if (isPlaying) {
      localStorage.setItem(STORAGE_KEY, "true");
      stopAudio();
    } else {
      localStorage.setItem(STORAGE_KEY, "false");
      startAudio();
    }
  };

  return (
    <button
      type="button"
      className={`audio-toggle ${isPlaying ? "audio-playing" : ""}`}
      onClick={handleToggle}
      aria-label={
        isPlaying
          ? "Mute ambient heavy-metal background audio"
          : "Play ambient heavy-metal background audio"
      }
      title={isPlaying ? "Mute ambient metal" : "Play ambient metal"}
      data-cursor="disable"
    >
      <span className="audio-icon">
        {isPlaying ? <MdVolumeUp /> : <MdVolumeOff />}
      </span>
      <span className="audio-bars" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="audio-label">{isPlaying ? "SOUND ON" : "SOUND"}</span>
    </button>
  );
};

export default BackgroundAudio;
