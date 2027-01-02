import { FIRST_FOOD_AUDIO, FIRST_FOOD_SCENES } from '../content/first-food';
import { speak } from '../media/audio';
import { pronunciationGuide, trackPronunciation } from '../ui/pronunciation-guide';
import { COURSE_AUDIO } from '../content/course-audio';
import { ADVANCED_READING } from '../content/advanced-reading';
import { COURSE_PLAN, DAILY_STUDY, PRONUNCIATION_PLAN } from '../content/course-plan';
import { mountRecording } from '../media/recording';
import { esc, matchAnswer } from '../types';
import { updateMainContent } from '../ui/shell';

export function renderCoursePreview(): void {
  updateMainContent(`
    <section class="screen">
      <h1>Dutch course preview</h1>
      <p>24 draft modules for teacher review. Each sample teaches one pattern and ends with an independent written task.</p>
      <p>${DAILY_STUDY.reviewMinutes} minutes review, ${DAILY_STUDY.newMinutes} new material and ${DAILY_STUDY.voiceMinutes} speaking or listening.</p>
      <label for="course-module">Choose a module</label>
      <select id="course-module">${COURSE_PLAN.map((module) =>
        `<option value="${module.id}">${module.level} · ${esc(module.title)}</option>`).join('')}</select>
      <article class="card" id="course-sample"></article>
      <details class="card" id="course-pronunciation"><summary>Pronunciation practice</summary>
        <label for="practice-word">Choose a word</label>
        <select id="practice-word">${Object.entries(FIRST_FOOD_SCENES).map(([id, scene]) =>
          `<option value="${id}" lang="nl">${esc(scene.word)}</option>`).join('')}</select>
        <div id="practice-guide"></div>
        <button type="button" class="btn btn-primary" id="practice-play">Listen to the word slowly</button>
        <p id="practice-status" role="status"></p>
        <ol>${PRONUNCIATION_PLAN.map((item) => `<li>${esc(item.title)} <span lang="nl">${esc(item.example)}</span></li>`).join('')}</ol>
      </details>
      <details class="card" id="course-intonation"><summary>Listen and compare Dutch questions</summary>
        <p>Listen to the whole sentence first. Then say it aloud and compare where you put the stress and how your voice moves near the end.</p>
        <label for="intonation-example">Choose a sentence</label>
        <select id="intonation-example">
          <option value="path-05">A polite statement</option>
          <option value="path-07">A question asking for directions</option>
          <option value="path-09">A question you can answer yes or no</option>
        </select>
        <p id="intonation-transcript" lang="nl"></p>
        <p>Draft model audio.</p>
        <button type="button" class="btn btn-primary" id="intonation-play">Listen to the sentence</button>
        <p id="intonation-status" role="status"></p>
      </details>
      <details class="card" id="advanced-reading"><summary>Advanced reading samples · B2–C2</summary>
        <p>These original draft activities are for Dutch review. Written transfer is for self-practice.</p>
        ${ADVANCED_READING.map((item, index) => `<details>
          <summary>${item.level} · ${esc(item.title)}</summary>
          <p lang="nl">${esc(item.text)}</p>
          <form data-advanced="${index}"><fieldset>
            <legend>${esc(item.prompt)}</legend>
             ${[1, 2, 0].map((option, position, order) => order[(position + index) % order.length]).map(option => `<label lang="nl"><input type="radio" name="answer" value="${option}" required> ${esc(item.options[option])}</label><br>`).join('')}
            <button type="submit" class="btn btn-outline">Check interpretation</button>
            <p role="status"></p>
          </fieldset></form>
          <label>${esc(item.transfer)}<textarea lang="nl" rows="3"></textarea></label>
        </details>`).join('')}
      </details>
      <button class="btn btn-outline" data-screen="learn">Back to Learn</button>
    </section>
  `);
  const practice = document.querySelector<HTMLDetailsElement>('#course-pronunciation')!;
  const wordPicker = practice.querySelector<HTMLSelectElement>('#practice-word')!;
  const guide = practice.querySelector<HTMLElement>('#practice-guide')!;
  const practiceStatus = practice.querySelector<HTMLElement>('#practice-status')!;
  let cancelPractice: (() => void) | undefined;
  function renderGuide(): void {
    const scene = FIRST_FOOD_SCENES[wordPicker.value as keyof typeof FIRST_FOOD_SCENES];
    guide.innerHTML = pronunciationGuide(scene.word.replace(/^(de|het) /, ''));
    practiceStatus.textContent = '';
  }
  wordPicker.onchange = () => {
    cancelPractice?.();
    renderGuide();
  };
  practice.ontoggle = () => {
    if (!practice.open) cancelPractice?.();
  };
  practice.querySelector<HTMLButtonElement>('#practice-play')!.onclick = () => {
    const id = wordPicker.value as keyof typeof FIRST_FOOD_SCENES;
    practiceStatus.textContent = '';
    cancelPractice = speak(FIRST_FOOD_SCENES[id].word, {
      clipUrl: FIRST_FOOD_AUDIO[id],
      speed: 0.8,
      onClipProgress: trackPronunciation(guide.querySelector('.pronunciation-portrait'), id),
      onEnd: () => { practiceStatus.textContent = 'Audio finished.'; },
      onError: () => { practiceStatus.textContent = 'The word audio is unavailable. Open lesson 00D to download its offline media.'; },
    }).cancel;
  };
  renderGuide();
  const intonation = document.querySelector<HTMLDetailsElement>('#course-intonation')!;
  const intonationPicker = intonation.querySelector<HTMLSelectElement>('#intonation-example')!;
  const intonationStatus = intonation.querySelector<HTMLElement>('#intonation-status')!;
  const selectedSentence = () => COURSE_AUDIO.find(item => item.moduleId === intonationPicker.value)!;
  let cancelIntonation: (() => void) | undefined;
  function renderIntonation(): void {
    cancelIntonation?.();
    intonationStatus.textContent = '';
    intonation.querySelector('#intonation-transcript')!.textContent = selectedSentence().transcript;
  }
  intonationPicker.onchange = renderIntonation;
  intonation.ontoggle = () => { if (!intonation.open) renderIntonation(); };
  intonation.querySelector<HTMLButtonElement>('#intonation-play')!.onclick = () => {
    const clip = selectedSentence();
    intonationStatus.textContent = '';
    cancelIntonation = speak(clip.transcript, {
      clipUrl: clip.url,
      onEnd: () => { intonationStatus.textContent = 'Audio finished.'; },
      onError: () => { intonationStatus.textContent = 'The example audio is unavailable. You can still read the sentence.'; },
    }).cancel;
  };
  renderIntonation();
  const picker = document.querySelector<HTMLSelectElement>('#course-module')!;
  const sample = document.querySelector<HTMLElement>('#course-sample')!;
  function renderSample(): void {
    const module = COURSE_PLAN.find((entry) => entry.id === picker.value)!;
    const clip = COURSE_AUDIO.find(item => item.moduleId === module.id && item.transcript === module.example);
    sample.innerHTML = `<h2>${esc(module.title)}</h2><p>${esc(module.goal)}</p>
      <div id="course-teach">
        <p>Pattern <b lang="nl">${esc(module.pattern)}</b></p>
        <p lang="nl">${esc(module.example)}</p>
        <ul>${module.terms.map(({ english, dutch }) => `<li><b lang="nl">${esc(dutch)}</b> · ${esc(english)}</li>`).join('')}</ul>
        ${clip ? '<p>Bundled Dutch model · draft pronunciation</p>' : ''}
        <div id="course-voice"></div>
        <button type="button" class="btn btn-primary" id="course-begin">Try without the model</button>
      </div>
      <details class="card"><summary>Read a new situation</summary>
        <p lang="nl">${esc(module.reading.text)}</p>
        <form id="course-reading-check">
          <label>${esc(module.reading.prompt)}<input required autocomplete="off"></label>
          <button class="btn btn-outline">Check reading</button>
          <p role="status"></p>
        </form>
      </details>
      <form id="course-writing-check" hidden><label>${esc(module.check.prompt)}<input lang="nl" required autocomplete="off"></label>
        <button class="btn btn-primary">Check answer</button>
      <button type="button" id="course-reopen">Reopen model</button></form>
      <p role="status"></p>`;
    mountRecording(sample.querySelector<HTMLElement>('#course-voice')!, module.example, clip?.url);
    sample.querySelector<HTMLButtonElement>('#course-reopen')!.onclick = renderSample;
    const readingForm = sample.querySelector<HTMLFormElement>('#course-reading-check')!;
    readingForm.onsubmit = event => {
      event.preventDefault();
      const answer = readingForm.querySelector('input')!.value;
      readingForm.querySelector('[role=status]')!.textContent = matchAnswer(answer, module.reading.accepted).ok
        ? 'Correct.' : 'Read the message again and look for that detail.';
    };
    const form = sample.querySelector<HTMLFormElement>('#course-writing-check')!;
    const input = form.querySelector('input')!;
    const feedback = sample.lastElementChild!;
    sample.querySelector<HTMLButtonElement>('#course-begin')!.onclick = () => {
      sample.querySelector('#course-teach')?.remove();
      form.hidden = false;
      input.focus();
    };
    form.onsubmit = (event) => {
      event.preventDefault();
      feedback.textContent = matchAnswer(input.value, module.check.accepted).ok
        ? 'Correct. Speaking review is optional and pending.' : 'Try again, or reopen the model for supported practice.';
    };
  }
  document.querySelectorAll<HTMLFormElement>('[data-advanced]').forEach(form => {
    form.onsubmit = event => {
      event.preventDefault();
      const item = ADVANCED_READING[Number(form.dataset.advanced)];
      const answer = new FormData(form).get('answer');
      form.querySelector('[role=status]')!.textContent = answer === '0' ? item.explain : 'Read the passage again and check which detail supports your answer.';
    };
  });
  picker.onchange = renderSample;
  renderSample();
}
