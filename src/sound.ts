// Shared game sounds — used by App.tsx phases and the field world engine.
const SOUND_URLS = {
  click: 'https://unpkg.com/@notion-render/client@1.2.0/dist/assets/click.mp3',
  walk: 'https://www.soundjay.com/footsteps/footsteps-4.mp3',
  success: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3',
  complete: 'https://www.soundjay.com/misc/sounds/magic-chime-01.mp3',
  think: 'https://www.soundjay.com/misc/sounds/button-10.mp3',
  error: 'https://www.soundjay.com/misc/sounds/fail-trombone-01.mp3'
};

export type SoundName = keyof typeof SOUND_URLS;

export const playSound = (soundName: SoundName, enabled: boolean) => {
  if (!enabled) return;
  const audio = new Audio(SOUND_URLS[soundName]);
  audio.volume = 0.4;
  audio.play().catch(() => {});
};
