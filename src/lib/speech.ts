/** Reads text aloud, with a Shona or Zimbabwean voice when the device has one. */
export function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'sn-ZW';
  const voices = window.speechSynthesis.getVoices();
  const voice =
    voices.find(v => /^sn\b/i.test(v.lang) || /shona/i.test(v.name)) ??
    voices.find(v => /en-ZW|en-ZA|en-GB/i.test(v.lang)) ??
    voices[0];
  if (voice) utterance.voice = voice;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
