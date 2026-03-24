export const speak = (text: string) => {
  if (!('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported in this browser.');
    return;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  
  // Try to find a friendly child-like or clear voice
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(v => 
    v.name.includes('Google') || 
    v.name.includes('Female') || 
    v.lang.startsWith('en-GB')
  );

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.pitch = 1.2; // Slightly higher pitch for a friendlier mascot feel
  utterance.rate = 0.9;  // Slightly slower for better clarity
  
  window.speechSynthesis.speak(utterance);
};
