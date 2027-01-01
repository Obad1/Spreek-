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
let endClipProgress: (() => void) | undefined;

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
    onClipProgress?: (seconds: number | null) => void;
    onError?: () => void;
    speed?: number;
    timeoutMs?: number;      // playback safety timeout
  } = {}
): { ok: boolean; reason?: string; cancel: () => void } {
  const { lang = 'nl-NL', clipUrl, onEnd, onError, speed = 1, timeoutMs = 10000 } = options;

  // Cancel any previous speech/clip (§4.4 — cancel previous on navigation)
  stop();
  audioState.error = null;

  const token = raceToken;

  // 1. Bundled reviewed clip first — no dependency on installed voices (§4.4, BUG-02)
  if (clipUrl) {
    const el = new Audio(clipUrl);
    el.playbackRate = speed;
    if ('preservesPitch' in el) el.preservesPitch = true;
    speechEl = el;

    let frame = 0;
    const progress = options.onClipProgress;
    if (progress) {
      endClipProgress = () => {
        cancelAnimationFrame(frame);
        progress(null);
      };
    }

    function updateProgress(): void {
      if (!progress || token !== raceToken || settled) return;
      progress(el.currentTime);
      frame = requestAnimationFrame(updateProgress);
    }

    let settled = false;
    const settle = () => {
      if (settled || token !== raceToken) return false;
      settled = true;
      endClipProgress?.();
      endClipProgress = undefined;
      el.onloadedmetadata = el.onended = el.onerror = null;
      clearSpeechTimeout();
      audioState.playing = false;
      speechEl = null;
      return true;
    };

    el.onended = () => {
      if (settle()) {
        if (onEnd) onEnd();
      }
    };

    el.onerror = () => {
      if (settle()) {
        audioState.error = 'Audio clip failed to load';
        if (onError) onError();
      }
    };

    function armPlaybackTimeout(): void {
      if (token !== raceToken || settled) return;
      clearSpeechTimeout();
      const duration = Number.isFinite(el.duration) ? el.duration : 0;
      const deadline = options.timeoutMs ?? Math.max(timeoutMs, duration * 1000 / el.playbackRate + 4000);
      speechTimeout = window.setTimeout(() => {
        if (settle()) {
          el.pause();
          audioState.error = 'Audio playback timed out';
          onError?.();
        }
      }, deadline);
    }

    el.onloadedmetadata = armPlaybackTimeout;
    armPlaybackTimeout();
    const playPromise = el.play();
    if (playPromise) {
      playPromise.then(() => {
        if (token === raceToken && !settled) {
          audioState.playing = true;
          armPlaybackTimeout();
          updateProgress();
        }
      }).catch((err) => {
        if (settle()) {
          audioState.error = `Audio play failed: ${err.message}`;
          onError?.();
        }
      });
    }

    return {
      ok: true,
      cancel: () => {
        if (token === raceToken) {
          stop();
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
      if (token !== raceToken || currentUtterance !== utterance) return;
      audioState.playing = true;
      audioState.error = null;
    };

    utterance.onend = () => {
      if (token !== raceToken || currentUtterance !== utterance) return;
      clearSpeechTimeout();
      currentUtterance = null;
      audioState.playing = false;
      onEnd?.();
    };

    utterance.onerror = (event) => {
      if (token !== raceToken || currentUtterance !== utterance) return;
      clearSpeechTimeout();
      currentUtterance = null;
      audioState.playing = false;
      audioState.error = `Speech error: ${event.error}`;
      onError?.();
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
            stop();
          }
        },
      };
    } catch (err) {
      stop();
      audioState.error = 'Speech synthesis failed';
      onError?.();
      return { ok: false, reason: 'synthesis-failed', cancel: () => {} };
    }
  }

  // No speech synthesis support — reading fallback
  audioState.error = 'Speech synthesis not supported — reading fallback active.';
  audioState.playing = false;
  onError?.();
  return {
    ok: false,
    reason: 'no-synthesis',
    cancel: () => {},
  };
}

export function stop(): void {
  raceToken++;
  endClipProgress?.();
  endClipProgress = undefined;
  clearSpeechTimeout();
  if (speechEl) {
    speechEl.onloadedmetadata = speechEl.onended = speechEl.onerror = null;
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
