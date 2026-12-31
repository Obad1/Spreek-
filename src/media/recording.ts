import { speak, stop as stopReferenceAudio } from './audio';

export function mountRecording(container: HTMLElement, model?: string): void {
  container.innerHTML = `
    <details>
      <summary>Practise aloud</summary>
      <p>Your recording stays on this device and is discarded when you leave this task.</p>
      <button type="button" id="voice-record">Record</button>
      <button type="button" id="voice-stop" disabled>Stop</button>
      <button type="button" id="voice-cancel" disabled>Cancel</button>
      <span class="recording-time" aria-hidden="true"></span>
      <button type="button" id="voice-delete" disabled>Delete recording</button>
      ${model ? '<button type="button" id="voice-model">Listen to the example</button><p>Compare your take with the example. Check the sounds and where the voice puts the stress.</p>' : ''}
      <audio controls hidden aria-label="Your recording"></audio>
      <p role="status"></p>
    </details>
  `;
  const record = container.querySelector<HTMLButtonElement>('#voice-record')!;
  const stop = container.querySelector<HTMLButtonElement>('#voice-stop')!;
  const cancel = container.querySelector<HTMLButtonElement>('#voice-cancel')!;
  const time = container.querySelector<HTMLElement>('.recording-time')!;
  const remove = container.querySelector<HTMLButtonElement>('#voice-delete')!;
  const audio = container.querySelector('audio')!;
  const status = container.querySelector<HTMLElement>('[role=status]')!;
  let recorder: MediaRecorder | undefined;
  let stream: MediaStream | undefined;
  let url: string | undefined;
  let limit: number | undefined;
  let ticker: number | undefined;
  let captureGeneration = 0;

  function releaseMic(): void {
    clearTimeout(limit);
    clearInterval(ticker);
    time.textContent = '';
    stream?.getTracks().forEach((track) => track.stop());
    stream = undefined;
  }

  function clearTake(): void {
    audio.pause();
    audio.removeAttribute('src');
    if (url) URL.revokeObjectURL(url);
    url = undefined;
    audio.hidden = true;
    remove.disabled = true;
  }

  function stopCapture(): void {
    if (recorder?.state === 'recording') recorder.stop();
    releaseMic();
    stop.disabled = cancel.disabled = true;
  }

  const observer = new MutationObserver(() => {
    if (container.isConnected) return;
    observer.disconnect();
    captureGeneration++;
    stopCapture();
    clearTake();
  });
  observer.observe(document.getElementById('app-main')!, { childList: true, subtree: true });

  record.onclick = async () => {
    record.disabled = true;
    cancel.disabled = false;
    const generation = ++captureGeneration;
    stopReferenceAudio();
    status.textContent = 'Opening the microphone…';
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        throw new Error('Recording unavailable');
      }
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!container.isConnected || generation !== captureGeneration) {
        mic.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = mic;
      const take = new MediaRecorder(mic);
      recorder = take;
      const chunks: Blob[] = [];
      take.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      take.onstop = () => {
        if (!container.isConnected || generation !== captureGeneration) return;
        record.disabled = false;
        stop.disabled = true;
        if (!chunks.length) {
          status.textContent = 'No audio was captured. Try again or type your answer.';
          return;
        }
        clearTake();
        url = URL.createObjectURL(new Blob(chunks, { type: take.mimeType }));
        audio.src = url;
        audio.hidden = false;
        remove.disabled = false;
        status.textContent = 'Recording ready to play back.';
      };
      take.onerror = () => {
        if (generation !== captureGeneration) return;
        captureGeneration++;
        releaseMic();
        record.disabled = false;
        stop.disabled = cancel.disabled = true;
        status.textContent = 'Recording failed. Try again or type your answer.';
      };
      take.start();
      stop.disabled = false;
      status.textContent = 'Recording…';
      const startedAt = Date.now();
      time.textContent = '0 / 20 s';
      ticker = window.setInterval(() => { time.textContent = `${Math.floor((Date.now() - startedAt) / 1000)} / 20 s`; }, 250);
      limit = window.setTimeout(stopCapture, 20000);
    } catch {
      if (generation !== captureGeneration) return;
      cancel.disabled = true;
      releaseMic();
      record.disabled = false;
      status.textContent = 'Microphone unavailable. Check permission or type your answer.';
    }
  };

  container.querySelector<HTMLButtonElement>('#voice-model')?.addEventListener('click', () => {
    if (recorder?.state === 'recording' || (!record.disabled && !model)) return;
    if (record.disabled) return;
    audio.pause();
    speak(model!, { onError: () => { status.textContent = 'The example audio is unavailable on this device.'; } });
  });
  audio.onplay = stopReferenceAudio;
  stop.onclick = stopCapture;
  cancel.onclick = () => {
    captureGeneration++;
    stopCapture();
    record.disabled = false;
    status.textContent = 'Recording cancelled.';
  };
  remove.onclick = () => {
    clearTake();
    status.textContent = 'Recording deleted.';
  };
}
