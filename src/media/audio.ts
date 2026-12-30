// src/media/audio.ts — §4.4 Speech and sound
// Piper TTS Dutch Ronnie medium; SFX; AudioController manages one speech element per session

export interface AudioState {
  supported: boolean;
  dutchVoiceAvailable: boolean;
  playing: boolean;
  error: string | null;
}

let speechEl: HTMLAudioElement | null = null;
let currentUtterance: SpeechSynthesisUtterance | null = null;
let raceToken = 0;

export const audioState: AudioState = {
  supported: typeof Audio !== 'undefined' || typeof speechSynthesis !== 'undefined',
  dutchVoiceAvailable: false,
  playing: false,
  error: null,
};

export function initAudio(): void {
  if (typeof speechSynthesis !== 'undefined') {
    speechSynthesis.addEventListener('voiceschanged', () => {
      const voices = speechSynthesis.getVoices();
      audioState.dutchVoiceAvailable = voices.some(
        (v) => v.lang.startsWith('nl') || /dutch/i.test(v.name)
      );
    });
    // Initial check
    const voices = speechSynthesis.getVoices();
    audioState.dutchVoiceAvailable = voices.some(
      (v) => v.lang.startsWith('nl') || /dutch/i.test(v.name)
    );
  }
}

export function speak(
  text: string,
  options: {
    lang?: string;
    onEnd?: () => void;
    onError?: () => void;
    speed?: number;
  } = {}
): { ok: boolean; reason?: string; cancel: () => void } {
  const { lang = 'nl-NL', onEnd, onError, speed = 1 } = options;

  // Cancel any previous speech (§4.4 — cancel previous on navigation)
  stop();

  const token = ++raceToken;

  if (typeof speechSynthesis !== 'undefined') {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = speed;

    // Prefer Dutch voice if available
    const voices = speechSynthesis.getVoices();
    const dutchVoice = voices.find(
      (v) => v.lang.startsWith('nl') || /dutch/i.test(v.name)
    );
    if (dutchVoice) {
      utterance.voice = dutchVoice;
    } else {
      audioState.error = 'No Dutch voice available — using reading fallback.';
      // Continue with default; caller should show fallback UI
    }

    currentUtterance = utterance;

    utterance.onstart = () => {
      audioState.playing = true;
      audioState.error = null;
    };

    utterance.onend = () => {
      if (currentUtterance === utterance) {
        currentUtterance = null;
        audioState.playing = false;
      }
      if (token === raceToken && onEnd) onEnd();
    };

    utterance.onerror = (event) => {
      if (currentUtterance === utterance) {
        currentUtterance = null;
        audioState.playing = false;
      }
      audioState.error = `Speech error: ${event.error}`;
      if (token === raceToken && onError) onError();
    };

    try {
      speechSynthesis.speak(utterance);
      return {
        ok: true,
        cancel: () => {
          if (token === raceToken) {
            speechSynthesis.cancel();
            currentUtterance = null;
            audioState.playing = false;
          }
        },
      };
    } catch (err) {
      audioState.error = 'Speech synthesis failed';
      return { ok: false, reason: 'synthesis-failed', cancel: () => {} };
    }
  }

  // No speech synthesis support — reading fallback
  audioState.error = 'Speech synthesis not supported — reading fallback active.';
  if (onEnd) setTimeout(onEnd, 0);
  return {
    ok: false,
    reason: 'no-synthesis',
    cancel: () => {},
  };
}

export function stop(): void {
  if (typeof speechSynthesis !== 'undefined') {
    speechSynthesis.cancel();
  }
  currentUtterance = null;
  audioState.playing = false;
}

// Play an audio clip from a URL (bundled MP3/Opus per §4.4)
export function playClip(url: string): { ok: boolean; cancel: () => void } {
  stop(); // cancel speech while playing clip

  const token = ++raceToken;
  const el = new Audio(url);
  speechEl = el;

  let resolved = false;

  const promise = el.play();
  if (promise) {
    promise.then(() => {
      if (token === raceToken) {
        audioState.playing = true;
      }
    }).catch((err) => {
      if (token === raceToken) {
        audioState.error = `Audio play failed: ${err.message}`;
        audioState.playing = false;
      }
    });
  }

  el.onended = () => {
    if (token === raceToken) {
      audioState.playing = false;
      speechEl = null;
    }
  };

  el.onerror = () => {
    if (token === raceToken) {
      audioState.error = 'Audio clip failed to load';
      audioState.playing = false;
      speechEl = null;
    }
  };

  return {
    ok: true,
    cancel: () => {
      if (token === raceToken) {
        el.pause();
        el.src = '';
        audioState.playing = false;
        speechEl = null;
      }
    },
  };
}

export function releaseBlobUrl(url: string): void {
  try {
    URL.revokeObjectURL(url);
  } catch {
    // Ignore
  }
}

export function getAudioState(): AudioState {
  return { ...audioState };
}
