import { speak, stop as stopReferenceAudio } from './audio';
import { startWaveCapture } from './wav-capture';

export function mountRecording(container: HTMLElement, model?: string, clipUrl?: string, onModel?: () => void): void {
  container.innerHTML = `
    <details>
      <summary>Practise aloud</summary>
      <p>Your recording stays on this device and is discarded when you leave this task.</p>
      <button type="button" id="voice-record">Record</button>
      <button type="button" id="voice-stop" disabled>Stop</button>
      <button type="button" id="voice-cancel" disabled>Cancel</button>
      <span class="recording-time" aria-hidden="true"></span>
      <button type="button" id="voice-delete" disabled>Delete recording</button>
      <button type="button" id="voice-replay" disabled>Replay recording</button>
      ${model ? '<button type="button" id="voice-model">Listen to the example</button><p>Compare your take with the example. Check the sounds and where the voice puts the stress.</p>' : ''}
      <audio controls hidden aria-label="Your recording"></audio>
      <p role="status"></p>
    </details>
  `;
  const record = container.querySelector<HTMLButtonElement>('#voice-record')!;
  const stop = container.querySelector<HTMLButtonElement>('#voice-stop')!;
  const cancel = container.querySelector<HTMLButtonElement>('#voice-cancel')!;
  const time = container.querySelector<HTMLElement>('.recording-time')!;
  const replay = container.querySelector<HTMLButtonElement>('#voice-replay')!;
  const remove = container.querySelector<HTMLButtonElement>('#voice-delete')!;
  const audio = container.querySelector('audio')!;
  const status = container.querySelector<HTMLElement>('[role=status]')!;
  let recorder: MediaRecorder | undefined;
  let wave: Awaited<ReturnType<typeof startWaveCapture>> | undefined;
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
    remove.disabled = replay.disabled = true;
  }

  function showTake(blob: Blob): void {
    record.disabled = false;
    stop.disabled = cancel.disabled = true;
    if (!blob.size) {
      status.textContent = 'No audio was captured. Try again or type your answer.';
      return;
    }
    clearTake();
    url = URL.createObjectURL(blob);
    audio.src = url;
    audio.hidden = false;
    remove.disabled = replay.disabled = false;
    status.textContent = 'Recording ready to play back.';
  }

  function stopCapture(keep = true): void {
    if (recorder?.state === 'recording') recorder.stop();
    if (wave) {
      if (keep) showTake(wave.finish());
      else wave.cancel();
      wave = undefined;
    }
    releaseMic();
    stop.disabled = cancel.disabled = true;
  }

  const observer = new MutationObserver(() => {
    if (container.isConnected) return;
    observer.disconnect();
    captureGeneration++;
    stopCapture(false);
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
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Recording unavailable');
      }
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!container.isConnected || generation !== captureGeneration) {
        mic.getTracks().forEach((track) => track.stop());
        return;
      }
      stream = mic;
      if (typeof MediaRecorder === 'undefined') {
        const capture = await startWaveCapture(mic);
        if (!container.isConnected || generation !== captureGeneration) {
          capture.cancel();
          return;
        }
        wave = capture;
      } else {
        const supportedType = ['audio/webm;codecs=opus', 'audio/mp4'].find((type) => MediaRecorder.isTypeSupported(type));
        const take = new MediaRecorder(mic, supportedType ? { mimeType: supportedType } : undefined);
        recorder = take;
        const chunks: Blob[] = [];
        take.ondataavailable = (event) => {
          if (event.data.size) chunks.push(event.data);
        };
        take.onstop = () => {
          if (!container.isConnected || generation !== captureGeneration) return;
          showTake(new Blob(chunks, { type: take.mimeType }));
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
      }
      stop.disabled = false;
      status.textContent = 'Recording…';
      const startedAt = performance.now();
      time.textContent = '0 / 20 s';
      ticker = window.setInterval(() => { time.textContent = `${Math.floor((performance.now() - startedAt) / 1000)} / 20 s`; }, 250);
      limit = window.setTimeout(() => stopCapture(), 20000);
    } catch {
      if (generation !== captureGeneration) return;
      cancel.disabled = true;
      releaseMic();
      record.disabled = false;
      status.textContent = 'Microphone unavailable. Check permission or type your answer.';
    }
  };

  container.querySelector<HTMLButtonElement>('#voice-model')?.addEventListener('click', () => {
    if (!model || record.disabled) return;
    audio.pause();
    onModel?.();
    status.textContent = '';
    speak(model, {
      clipUrl,
      onEnd: () => { status.textContent = 'Example audio finished.'; },
      onError: () => { status.textContent = 'The example audio is unavailable on this device.'; },
    });
  });
  audio.onplay = stopReferenceAudio;
  stop.onclick = () => stopCapture();
  cancel.onclick = () => {
    captureGeneration++;
    stopCapture(false);
    record.disabled = false;
    status.textContent = 'Recording cancelled.';
  };
  replay.onclick = () => {
    audio.currentTime = 0;
    void audio.play().catch(() => { status.textContent = 'Playback unavailable. Your recording is still here.'; });
  };
  remove.onclick = () => {
    clearTake();
    status.textContent = 'Recording deleted.';
  };
}
