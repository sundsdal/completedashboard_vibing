// public/audio-processor.js
class AudioProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super(options);
    // This worklet is designed to forward raw audio data from the input.
    // No specific constructor options are processed in this basic version.
    // Messages from the main thread could be handled here if needed:
    // this.port.onmessage = (event) => {
    //   console.log('[AudioWorklet] Message from main thread:', event.data);
    // };
  }

  process(inputs, outputs, parameters) {
    // inputs is an array of inputs, each input is an array of channels (Float32Array)
    // We typically expect one input, and mono audio (one channel).
    const input = inputs[0];
    if (input && input.length > 0) {
      const inputChannelData = input[0]; // First channel of the first input

      if (inputChannelData && inputChannelData.length > 0) {
        // Post a copy of the Float32Array data to the main thread.
        // The main thread (the hook) will be responsible for any further processing
        // (e.g., converting to PCM16 if required by Speechmatics) and sending to the WebSocket.
        // Sending a copy (.slice(0)) is safer if the underlying buffer might be reused
        // or if multiple listeners on the main thread need the data.
        this.port.postMessage(inputChannelData.slice(0));
      }
    }

    // Return true to keep the processor alive.
    // If it returns false, the processor will be destroyed.
    return true;
  }
}

try {
  registerProcessor('audio-processor', AudioProcessor);
} catch (e) {
  console.error('Failed to register AudioWorklet processor:', e);
  // Handle registration error, e.g. if run in an environment without AudioWorklet support
  // or if registerProcessor is not available.
}