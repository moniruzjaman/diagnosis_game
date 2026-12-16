export function supportsDeviceSpeech(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function stopDeviceSpeech(): void {
  if (supportsDeviceSpeech()) window.speechSynthesis.cancel();
}

export type SpeechLocale = 'bn-BD' | 'en-US';

export function speakDevice(text: string, locale: SpeechLocale = 'bn-BD'): void {
  if (!supportsDeviceSpeech()) return;
  const cleanText = text.replace(/\s+/g, ' ').trim();
  if (!cleanText) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = locale;
  utterance.rate = 0.94;
  utterance.pitch = 1;
  utterance.volume = 1;
  window.speechSynthesis.speak(utterance);
}
