// Helper to trigger haptic feedback and custom audio mechanical clicks
// This gives the app a high-end tactile feel of hardware dials or tactile buttons

let audioCtx: AudioContext | null = null;

export function triggerHaptic(type: 'click' | 'success' | 'warning' | 'double' = 'click', forceEnabled = true) {
  if (!forceEnabled) return;

  // 1. Device physical vibration (Haptic)
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      if (type === 'click') {
        navigator.vibrate(12); // Short crisp snap
      } else if (type === 'success') {
        navigator.vibrate([15, 30, 15]); // Soft double tap
      } else if (type === 'warning') {
        navigator.vibrate([40, 50, 40]); // Double solid buzz
      } else if (type === 'double') {
        navigator.vibrate([10, 20, 10]); // Mechanical dial detent
      }
    } catch {
      // Ignore vibration failures due to browser security policies
    }
  }

  // 2. Synthesize High-Fidelity Mechanical Click via Web Audio API
  // This produces a beautiful, organic "wooden" or "plastic" mechanical switch snap
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      if (!audioCtx) {
        audioCtx = new AudioContextClass();
      }
      
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      const now = audioCtx.currentTime;

      if (type === 'click') {
        // Crisp high-frequency mechanical switch snap
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(4500, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.04);

        gainNode.gain.setValueAtTime(0.06, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'double') {
        // Dial gear feedback, slightly lower tone
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(3200, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.03);

        gainNode.gain.setValueAtTime(0.04, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

        osc.start(now);
        osc.stop(now + 0.04);
      } else if (type === 'success') {
        // Cozy high-end double notification chime
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1320, now + 0.08);

        gainNode.gain.setValueAtTime(0.05, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === 'warning') {
        // Soft error alarm
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.2);

        gainNode.gain.setValueAtTime(0.06, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        osc.start(now);
        osc.stop(now + 0.25);
      }
    }
  } catch {
    // Web Audio blocked or unsupported
  }
}
