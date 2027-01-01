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
      <details class="card"><summary>Pronunciation practice sequence</summary>
        <ol>${PRONUNCIATION_PLAN.map((item) => `<li>${esc(item.title)} <span lang="nl">${esc(item.example)}</span></li>`).join('')}</ol>
      </details>
      <button class="btn btn-outline" data-screen="learn">Back to Learn</button>
    </section>
  `);
  const picker = document.querySelector<HTMLSelectElement>('#course-module')!;
  const sample = document.querySelector<HTMLElement>('#course-sample')!;
  function renderSample(): void {
    const module = COURSE_PLAN.find((entry) => entry.id === picker.value)!;
    sample.innerHTML = `<h2>${esc(module.title)}</h2><p>${esc(module.goal)}</p>
      <div id="course-teach">
        <p>Pattern <b lang="nl">${esc(module.pattern)}</b></p>
        <p lang="nl">${esc(module.example)}</p>
        <ul>${module.terms.map(({ english, dutch }) => `<li><b lang="nl">${esc(dutch)}</b> · ${esc(english)}</li>`).join('')}</ul>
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
    mountRecording(sample.querySelector<HTMLElement>('#course-voice')!, module.example);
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
  picker.onchange = renderSample;
  renderSample();
}
