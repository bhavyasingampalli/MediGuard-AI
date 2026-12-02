// MediGuard AI - Smart Medicine Alarm Audio & Notification Service

let audioCtx = null;
let alarmInterval = null;
let autoStopTimer = null;

function getAudioContext() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Play a two-tone medical reminder chime using Web Audio API.
 */
export function playChimeOnce(volume = 0.25) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return false;

    const now = ctx.currentTime;
    const notes = [
      { freq: 659.25, start: 0, dur: 0.18 },    // E5
      { freq: 880.0, start: 0.2, dur: 0.28 },   // A5
      { freq: 1046.5, start: 0.48, dur: 0.32 }, // C6
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(volume, now + note.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + note.start + note.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.dur + 0.02);
    }
    return true;
  } catch (_err) {
    return false;
  }
}

export function startAlarmSound(volume = 0.25) {
  stopAlarmSound();
  playChimeOnce(volume);
  alarmInterval = setInterval(() => {
    playChimeOnce(volume);
  }, 2200);

  // Safety auto-mute after 60s so browser tab doesn't ring indefinitely
  autoStopTimer = setTimeout(() => {
    stopAlarmSound();
  }, 60000);
}

export function stopAlarmSound() {
  if (alarmInterval) {
    clearInterval(alarmInterval);
    alarmInterval = null;
  }
  if (autoStopTimer) {
    clearTimeout(autoStopTimer);
    autoStopTimer = null;
  }
}

export async function unlockAudio() {
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      await ctx.resume();
    }
    return Boolean(ctx);
  } catch (_err) {
    return false;
  }
}

export function getNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch (_err) {
    return Notification.permission;
  }
}

export async function showMedicineNotification({ title, body, reminderId }) {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && reg.showNotification) {
        await reg.showNotification(title, {
          body,
          icon: '/favicon.svg',
          badge: '/favicon.svg',
          vibrate: [200, 100, 200, 100, 300],
          tag: `mediguard-${reminderId || Date.now()}`,
          requireInteraction: true,
          data: { reminderId },
          actions: [
            { action: 'take', title: 'Take Medicine' },
            { action: 'snooze', title: 'Snooze 5 Min' },
          ],
        });
        return true;
      }
    }

    new Notification(title, {
      body,
      icon: '/favicon.svg',
      tag: `mediguard-${reminderId || Date.now()}`,
    });
    return true;
  } catch (_err) {
    return false;
  }
}

/**
 * Parse a medicine time string like "08:00 AM, 08:00 PM" or "20:30" into structured slot objects.
 */
export function parseTimeSlots(timeString = '08:00 AM') {
  const rawParts = String(timeString)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (rawParts.length === 0) {
    return [{ label: '08:00 AM', hours: 8, minutes: 0, totalMinutes: 480 }];
  }

  return rawParts.map((part) => {
    const match = part.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!match) {
      return { label: part, hours: 8, minutes: 0, totalMinutes: 480 };
    }
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const period = match[3]?.toUpperCase();

    if (period === 'PM' && hours < 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;

    return {
      label: part,
      hours,
      minutes,
      totalMinutes: hours * 60 + minutes,
    };
  });
}

