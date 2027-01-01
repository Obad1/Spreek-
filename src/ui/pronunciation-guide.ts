import { pronunciationPose } from '../content/pronunciation-cues';
import { esc } from '../types';

export function pronunciationGuide(word: string): string {
  return `<figure class="pronunciation-guide">
    <div class="pronunciation-portrait" aria-hidden="true" data-mouth="rest">
      <span class="pronunciation-hair"></span>
      <span class="pronunciation-face">
        <span class="pronunciation-eyes"></span>
        <span class="pronunciation-mouth"></span>
      </span>
      <span class="pronunciation-shirt"></span>
    </div>
    <figcaption>Watch the animated guide as you listen. <strong lang="nl">${esc(word)}</strong></figcaption>
  </figure>`;
}

export function trackPronunciation(portrait: HTMLElement | null, taskId: string) {
  if (!portrait || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
  return (seconds: number | null): void => {
    const mouth = seconds === null ? 'rest' : pronunciationPose(taskId, seconds);
    if (portrait.dataset.mouth !== mouth) portrait.dataset.mouth = mouth;
  };
}
