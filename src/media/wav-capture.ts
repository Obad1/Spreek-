import processor from './voice-capture-worklet.js?raw';

function encodeWave(chunks: Float32Array[], sampleRate: number): Blob {
  const samples = chunks.reduce((total, chunk) => total + chunk.length, 0);
  const buffer = new ArrayBuffer(44 + samples * 2);
  const wave = new DataView(buffer);
  const tag = (offset: number, value: string) => {
    [...value].forEach((letter, index) => wave.setUint8(offset + index, letter.charCodeAt(0)));
  };
  tag(0, 'RIFF');
  wave.setUint32(4, buffer.byteLength - 8, true);
  tag(8, 'WAVE');
  tag(12, 'fmt ');
  wave.setUint32(16, 16, true);
  wave.setUint16(20, 1, true);
  wave.setUint16(22, 1, true);
  wave.setUint32(24, sampleRate, true);
  wave.setUint32(28, sampleRate * 2, true);
  wave.setUint16(32, 2, true);
  wave.setUint16(34, 16, true);
  tag(36, 'data');
  wave.setUint32(40, samples * 2, true);
  let offset = 44;
  for (const chunk of chunks) {
    for (const sample of chunk) {
      const value = Math.max(-1, Math.min(1, sample));
      wave.setInt16(offset, value * (value < 0 ? 32768 : 32767), true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

export async function startWaveCapture(stream: MediaStream): Promise<{ finish: () => Blob; cancel: () => void }> {
  const context = new AudioContext();
  try {
    // Worklet loads can bypass a service worker in WebKit. Bundle the
    // processor with the app so it is available with no connection.
    const moduleUrl = URL.createObjectURL(new Blob([processor], { type: 'text/javascript' }));
    try {
      await context.audioWorklet.addModule(moduleUrl);
    } finally {
      URL.revokeObjectURL(moduleUrl);
    }
    await context.resume();
    const node = new AudioWorkletNode(context, 'spreek-voice-capture');
    const source = context.createMediaStreamSource(stream);
    const silent = context.createGain();
    silent.gain.value = 0;
    source.connect(node);
    node.connect(silent);
    silent.connect(context.destination);
    const chunks: Float32Array[] = [];
    let sampleCount = 0;
    node.port.onmessage = (event: MessageEvent<Float32Array>) => {
      if (sampleCount >= context.sampleRate * 20) return;
      chunks.push(event.data);
      sampleCount += event.data.length;
    };

    function cleanup(): void {
      node.port.onmessage = null;
      source.disconnect();
      node.disconnect();
      silent.disconnect();
      void context.close();
    }

    return {
      cancel: cleanup,
      finish: () => {
        cleanup();
        return sampleCount > 0 ? encodeWave(chunks, context.sampleRate) : new Blob();
      },
    };
  } catch (error) {
    void context.close();
    throw error;
  }
}
