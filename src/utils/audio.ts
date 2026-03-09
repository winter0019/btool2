/**
 * Utility to play base64 audio data using Web Audio API.
 * This is more robust than using the Audio element for different formats.
 */
export const playBase64Audio = async (base64Data: string): Promise<void> => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Convert base64 to ArrayBuffer
    const binaryString = window.atob(base64Data);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const arrayBuffer = bytes.buffer;

    let audioBuffer: AudioBuffer;

    try {
      // Try standard decoding (handles WAV, MP3, etc.)
      // We slice(0) to pass a copy because decodeAudioData detaches the buffer
      audioBuffer = await audioContext.decodeAudioData(arrayBuffer.slice(0));
    } catch (e) {
      console.warn('decodeAudioData failed, trying raw PCM 24kHz mono fallback', e);
      
      // Fallback: Assume raw PCM 16-bit mono 24kHz (common for Gemini TTS)
      const int16Array = new Int16Array(arrayBuffer);
      const float32Array = new Float32Array(int16Array.length);
      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
      }
      
      audioBuffer = audioContext.createBuffer(1, float32Array.length, 24000);
      audioBuffer.getChannelData(0).set(float32Array);
    }

    // Create a source and play it
    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    
    return new Promise((resolve) => {
      source.onended = () => {
        audioContext.close();
        resolve();
      };
      source.start(0);
    });
  } catch (error) {
    console.error('Error playing audio:', error);
    throw error;
  }
};
