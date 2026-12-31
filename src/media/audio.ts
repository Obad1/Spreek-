// src/media/audio.ts — §4.4 Speech and sound
// Bundled reviewed clips first; speech synthesis fallback never silently switches to English.
// AudioController manages one speech element per session; cancel previous on navigation.

export interface AudioState {
  supported: boolean;
  dutchVoiceAvailable: boolean;
  playing: boolean;
  error: string | null;
}

let speechEl: HTMLAudioElement | null = null;
let currentUtterance: SpeechSynthesisUtterance | null = null;
let raceToken = 0;
let speechTimeout: number | null = null;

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
    const voices = speechSynthesis.getVoices();
    audioState.dutchVoiceAvailable = voices.some(
      (v) => v.lang.startsWith('nl') || /dutch/i.test(v.name)
    );
  }
}

function clearSpeechTimeout(): void {
  if (speechTimeout !== null) {
    clearTimeout(speechTimeout);
    speechTimeout = null;
  }
}

export function speak(
  text: string,
  options: {
    lang?: string;
    clipUrl?: string;        // bundled reviewed clip URL, tried first (§4.4)
    onEnd?: () => void;
    onError?: () => void;
    speed?: number;
    timeoutMs?: number;      // playback safety timeout
  } = {}
): { ok: boolean; reason?: string; cancel: () => void } {
  const { lang = 'nl-NL', clipUrl, onEnd, onError, speed = 1, timeoutMs = 10000 } = options;

  // Cancel any previous speech/clip (§4.4 — cancel previous on navigation)
  stop();
  clearSpeechTimeout();

  const token = ++raceToken;

  // 1. Bundled reviewed clip first — no dependency on installed voices (§4.4, BUG-02)
  if (clipUrl) {
    const el = new Audio(clipUrl);
    el.playbackRate = speed;
    speechEl = el;

    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      clearSpeechTimeout();
      if (token === raceToken) {
        audioState.playing = false;
        speechEl = null;
      }
    };

    el.onended = () => {
      if (token === raceToken) {
        settle();
        if (onEnd) onEnd();
      }
    };

    el.onerror = () => {
      if (token === raceToken) {
        settle();
        audioState.error = 'Audio clip failed to load';
        if (onError) onError();
      }
    };

    const playPromise = el.play();
    if (playPromise) {
      playPromise.then(() => {
        if (token === raceToken) {
          audioState.playing = true;
        }
      }).catch((err) => {
        if (token === raceToken) {
          settle();
          audioState.error = `Audio play failed: ${err.message}`;
          if (onError) onError();
        }
      });
    }

    speechTimeout = window.setTimeout(() => {
      if (token === raceToken) {
        settle();
        el.pause();
        audioState.error = 'Audio playback timed out';
        if (onError) onError();
      }
    }, timeoutMs);

    return {
      ok: true,
      cancel: () => {
        if (token === raceToken) {
          settle();
          el.pause();
          el.src = '';
        }
      },
    };
  }

  // 2. Speech synthesis fallback — never silently switch to English voice (BUG-02)
  if (typeof speechSynthesis !== 'undefined') {
    const voices = speechSynthesis.getVoices();
    const language = lang.toLowerCase().split('-')[0];
    const voice = voices.find((entry) => entry.lang.toLowerCase().split('-')[0] === language);
    if (!voice) {
      audioState.error = `No matching voice for ${lang} and no bundled clip.`;
      audioState.playing = false;
      if (onError) onError();
      return { ok: false, reason: language === 'nl' ? 'no-dutch-voice' : 'no-matching-voice', cancel: () => {} };
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = speed;
    utterance.voice = voice;

    currentUtterance = utterance;

    utterance.onstart = () => {
      audioState.playing = true;
      audioState.error = null;
    };

    utterance.onend = () => {
      clearSpeechTimeout();
      if (currentUtterance === utterance) {
        currentUtterance = null;
        audioState.playing = false;
      }
      if (token === raceToken && onEnd) onEnd();
    };

    utterance.onerror = (event) => {
      clearSpeechTimeout();
      if (currentUtterance === utterance) {
        currentUtterance = null;
        audioState.playing = false;
      }
      audioState.error = `Speech error: ${event.error}`;
      if (token === raceToken && onError) onError();
    };

    speechTimeout = window.setTimeout(() => {
      if (token === raceToken) {
        stop();
        audioState.error = 'Speech synthesis timed out';
        if (onError) onError();
      }
    }, timeoutMs);

    try {
      speechSynthesis.speak(utterance);
      return {
        ok: true,
        cancel: () => {
          if (token === raceToken) {
            clearSpeechTimeout();
            speechSynthesis.cancel();
            currentUtterance = null;
            audioState.playing = false;
          }
        },
      };
    } catch (err) {
      clearSpeechTimeout();
      audioState.error = 'Speech synthesis failed';
      return { ok: false, reason: 'synthesis-failed', cancel: () => {} };
    }
  }

  // No speech synthesis support — reading fallback
  audioState.error = 'Speech synthesis not supported — reading fallback active.';
  audioState.playing = false;
  if (onEnd) setTimeout(onEnd, 0);
  return {
    ok: false,
    reason: 'no-synthesis',
    cancel: () => {},
  };
}

export function stop(): void {
  clearSpeechTimeout();
  if (speechEl) {
    speechEl.pause();
    speechEl.src = '';
    speechEl = null;
  }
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
        speechEl = null;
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
