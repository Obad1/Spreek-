// Capture only the input channel. Do not send microphone audio to the speakers.
registerProcessor('spreek-voice-capture', class extends AudioWorkletProcessor {
  process(inputs) {
    const channel = inputs[0]?.[0];
    if (channel?.length) {
      const copy = channel.slice();
      this.port.postMessage(copy, [copy.buffer]);
    }
    return true;
  }
});
