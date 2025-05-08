import { useState, useEffect, useCallback, useRef } from 'react';
import { RealtimeClient } from '@speechmatics/real-time-client';

// --- Configuration ---
const SPEECHMATICS_API_KEY = import.meta.env.VITE_SPEECHMATICS_API_KEY;
const RECORDING_SAMPLE_RATE = 16_000;
const JWT_TTL_SECONDS = 60 * 5;

if (!SPEECHMATICS_API_KEY) {
  console.error("VITE_SPEECHMATICS_API_KEY is not set in .env file for useSpeechmaticsTranscription hook.");
}

// Function to fetch JWT
// DEFERRED TODO: JWT fetching must be moved to a secure backend. This is a critical security measure.
const getSpeechmaticsJWT = async (apiKey) => {
  if (!apiKey) {
    throw new Error('Speechmatics API key not configured.');
  }
  try {
    const response = await fetch('https://mp.speechmatics.com/v1/api_keys?type=rt', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ ttl: JWT_TTL_SECONDS }),
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Failed to fetch JWT: ${response.status} ${response.statusText} - ${errorData.detail || errorData.error}`);
    }
    const data = await response.json();
    return data.key_value;
  } catch (err) {
    console.error("Error fetching Speechmatics JWT:", err);
    throw err;
  }
};

export function useSpeechmaticsTranscription() {
  const [transcriptionText, setTranscriptionText] = useState('');
  const [transcriptionError, setTranscriptionError] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [socketState, setSocketState] = useState('Idle');
  const socketStateRef = useRef(socketState); // Ref to hold current socket state

  const audioContextRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioWorkletNodeRef = useRef(null); // Renamed from scriptProcessorRef
  const sourceNodeRef = useRef(null);
  const clientRef = useRef(null);
  const handleReceiveMessageRef = useRef(null);

  // Define the message handler using useCallback to keep it stable
  const handleReceiveMessage = useCallback(({ data }) => {
    // console.log("useSpeechmaticsTranscription: Received message:", data); // Verbose log
    if (data.message === 'AddTranscript') {
      const text = data.results
        .map((r) => r.alternatives?.[0].content)
        .join(' ');
      // console.log("useSpeechmaticsTranscription: Extracted text:", text);
      setTranscriptionText(prevText => (prevText ? prevText + ' ' : '') + text);
    } else if (data.message === 'AddPartialTranscript') {
      // Optional: Handle partial transcripts
    } else if (data.message === 'EndOfTranscript') {
      // console.log("useSpeechmaticsTranscription: Received EndOfTranscript.");
    } else if (data.message === 'Error') {
      console.error("useSpeechmaticsTranscription: Received Error message:", data);
      setTranscriptionError(`Transcription Client Error: ${data.code} - ${data.reason}`);
      // Consider stopping recording/cleaning up here too?
    } else if (data.message === 'RecognitionStarted') {
        // console.log("useSpeechmaticsTranscription: RecognitionStarted");
        setSocketState('open'); // Update state based on client message
        setIsConnecting(false);
    } else if (data.message === 'EndOfStream') {
        // console.log("useSpeechmaticsTranscription: EndOfStream received");
        setSocketState('Closed'); // Or appropriate state
    }
    // Add handlers for other messages like Info, Warning if needed
  }, [setTranscriptionText, setTranscriptionError, setIsConnecting]); // Dependencies

  // Keep refs updated with the latest callback instances/state
  useEffect(() => {
    handleReceiveMessageRef.current = handleReceiveMessage;
  }, [handleReceiveMessage]);

  useEffect(() => {
    socketStateRef.current = socketState; // Keep ref in sync with state
  }, [socketState]);

  const startManualRecording = useCallback(async () => {
    if (isRecording) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('getUserMedia is not supported in this browser.');
    }

    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      // console.log("useSpeechmaticsTranscription: Creating new AudioContext...");
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: RECORDING_SAMPLE_RATE
      });
    }

    if (audioContextRef.current.state === 'suspended') {
      // console.log("useSpeechmaticsTranscription: Attempting to resume AudioContext...");
      await audioContextRef.current.resume();
    }

    if (audioContextRef.current.state !== 'running') {
      throw new Error(`AudioContext failed to start/resume. State: ${audioContextRef.current.state}`);
    }
    // console.log(`useSpeechmaticsTranscription: AudioContext state: ${audioContextRef.current.state}`);

    // Add the audio worklet module
    // Ensure the path to 'audio-processor.js' is correct, relative to the public directory
    try {
      await audioContextRef.current.audioWorklet.addModule('/audio-processor.js');
      // console.log("useSpeechmaticsTranscription: AudioWorklet module added.");
    } catch (e) {
      console.error("useSpeechmaticsTranscription: Error adding AudioWorklet module:", e);
      throw new Error(`Failed to load audio processor: ${e.message}`);
    }

    // console.log("useSpeechmaticsTranscription: Requesting microphone access...");
    mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({
      audio: {
        sampleRate: RECORDING_SAMPLE_RATE,
        channelCount: 1,
        echoCancellation: true
      },
      video: false
    });
    // console.log("useSpeechmaticsTranscription: Microphone stream obtained.");

    sourceNodeRef.current = audioContextRef.current.createMediaStreamSource(mediaStreamRef.current);
    
    // Create AudioWorkletNode
    audioWorkletNodeRef.current = new AudioWorkletNode(audioContextRef.current, 'audio-processor');
    // console.log("useSpeechmaticsTranscription: AudioWorkletNode created.");

    // Listen for messages (audio data) from the AudioWorkletProcessor
    audioWorkletNodeRef.current.port.onmessage = (event) => {
      const inputData = event.data; // This is the Float32Array from the worklet
      if (clientRef.current && socketStateRef.current === 'open') {
        clientRef.current.sendAudio(inputData);
      }
    };
    
    sourceNodeRef.current.connect(audioWorkletNodeRef.current);
    // The AudioWorkletNode does not need to be connected to the destination
    // if its only purpose is to process and send data, not play it back.
    // However, connecting to destination can be useful for debugging (to hear what's being processed).
    // audioWorkletNodeRef.current.connect(audioContextRef.current.destination);
    // console.log("useSpeechmaticsTranscription: Audio nodes connected.");

    setIsRecording(true);
    // console.log("useSpeechmaticsTranscription: Manual audio recording started.");
  }, [isRecording]); // Removed socketState dependency - ref handles it

  const stopManualRecording = useCallback(() => {
    if (!mediaStreamRef.current && !audioWorkletNodeRef.current) return;

    // console.log("useSpeechmaticsTranscription: Stopping manual audio recording...");
    if (audioWorkletNodeRef.current) {
      audioWorkletNodeRef.current.port.onmessage = null; // Remove message listener
      audioWorkletNodeRef.current.disconnect();
      audioWorkletNodeRef.current = null;
      // console.log("useSpeechmaticsTranscription: AudioWorkletNode disconnected.");
    }
    if (sourceNodeRef.current) {
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current = null;
      // console.log("useSpeechmaticsTranscription: SourceNode disconnected.");
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
      // console.log("useSpeechmaticsTranscription: MediaStream tracks stopped.");
    }
    // Don't close AudioContext here, might be needed again
    setIsRecording(false);
  }, []); // No dependencies needed

  const startSession = useCallback(async () => {
    if (!SPEECHMATICS_API_KEY) {
      setTranscriptionError('Speechmatics API key not configured.');
      return;
    }
    setTranscriptionError('');
    setTranscriptionText('');
    setIsConnecting(true);
    setSocketState('connecting'); // Set initial state

    try {
      if (!clientRef.current) {
        // console.log("useSpeechmaticsTranscription: Creating new RealtimeClient instance.");
        clientRef.current = new RealtimeClient();
      }

      // Remove previous listener if any
      if (handleReceiveMessageRef.current && clientRef.current) {
        clientRef.current.removeEventListener('receiveMessage', handleReceiveMessageRef.current);
        // console.log("useSpeechmaticsTranscription: Removed existing message listener.");
      }

      // Add the event listener
      // console.log("useSpeechmaticsTranscription: Adding 'receiveMessage' listener.");
      if (clientRef.current && handleReceiveMessageRef.current) {
        clientRef.current.addEventListener('receiveMessage', handleReceiveMessageRef.current);
      } else {
        throw new Error("Client or message handler ref not available.");
      }

      // Start microphone input AFTER listener is attached
      await startManualRecording();

      // Fetch JWT
      // console.log("useSpeechmaticsTranscription: Fetching JWT...");
      const jwt = await getSpeechmaticsJWT(SPEECHMATICS_API_KEY);
      // console.log("useSpeechmaticsTranscription: JWT fetched.");

      // Configure and start client
      // console.log("useSpeechmaticsTranscription: Starting client connection...");
      const config = {
        transcription_config: { language: 'en',     diarization: "speaker",     operating_point: "enhanced", },
        audio_format: { type: 'raw', encoding: 'pcm_f32le', sample_rate: RECORDING_SAMPLE_RATE }
      };
      await clientRef.current.start(jwt, config);
      // console.log("useSpeechmaticsTranscription: Client connection initiated.");
      // State updates (isConnecting=false, socketState='open') will happen via handleReceiveMessage

    } catch (err) {
      console.error("useSpeechmaticsTranscription: Error starting session:", err);
      setTranscriptionError(`Error starting session: ${err.message || 'Unknown error'}`);
      setIsConnecting(false);
      setSocketState('Error');
      stopManualRecording(); // Stop mic
      // Clean up listener on error
      if (clientRef.current && handleReceiveMessageRef.current) {
        clientRef.current.removeEventListener('receiveMessage', handleReceiveMessageRef.current);
      }
      // Attempt to stop client recognition
      try {
        if (clientRef.current) await clientRef.current.stopRecognition();
      } catch (stopErr) { /* Ignore */ }
    }
  }, [startManualRecording, stopManualRecording]); // Dependencies

  const stopSession = useCallback(async () => {
    // console.log('useSpeechmaticsTranscription: Stopping session');
    stopManualRecording(); // Stop microphone input first

    // Remove listener
    if (clientRef.current && handleReceiveMessageRef.current) {
      // console.log("useSpeechmaticsTranscription: Removing message listener.");
      clientRef.current.removeEventListener('receiveMessage', handleReceiveMessageRef.current);
    }

    // Stop recognition via clientRef
    if (clientRef.current) {
      // console.log("useSpeechmaticsTranscription: Attempting client stopRecognition...");
      try {
        await clientRef.current.stopRecognition();
        // console.log("useSpeechmaticsTranscription: Client stopRecognition called successfully.");
        setSocketState('Closed'); // Update state after successful stop
      } catch (err) {
        console.warn("useSpeechmaticsTranscription: Error calling client stopRecognition:", err);
        setTranscriptionError(`Error stopping transcription: ${err.message}`);
        setSocketState('Error'); // Indicate error state
      }
    } else {
      // console.log("useSpeechmaticsTranscription: Skipping client stopRecognition - clientRef is null.");
      setSocketState('Closed'); // Assume closed if no client instance
    }

    setIsConnecting(false); // Ensure connecting state is false
  }, [stopManualRecording]); // Dependencies

  // Cleanup effect for component unmount
  useEffect(() => {
    const clientInstance = clientRef.current; // Capture instance for cleanup
    const messageHandler = handleReceiveMessageRef.current; // Capture handler
    const currentAudioContext = audioContextRef.current; // Capture audio context

    return () => {
      // console.log("useSpeechmaticsTranscription: Cleaning up on unmount...");
      stopManualRecording(); // Ensure mic is stopped

      // Remove listener
      if (clientInstance && messageHandler) {
        // console.log("useSpeechmaticsTranscription: Removing message listener during unmount cleanup.");
        clientInstance.removeEventListener('receiveMessage', messageHandler);
      }

      // Stop client recognition
      if (clientInstance) {
        // console.log("useSpeechmaticsTranscription: Attempting client stopRecognition during unmount cleanup.");
        // Use try-catch as it might fail if already stopped/closed
        try { clientInstance.stopRecognition(); } catch (cleanupErr) { /* Ignore */ }
      }

      // Close AudioContext
      if (currentAudioContext && currentAudioContext.state !== 'closed') {
        currentAudioContext.close().then(() => { /* console.log("useSpeechmaticsTranscription: AudioContext closed on unmount.") */ });
      }
    };
  }, [stopManualRecording]); // Dependency ensures cleanup runs if stopManualRecording changes (it shouldn't)

  return {
    transcriptionText,
    transcriptionError,
    isConnecting,
    isRecording,
    socketState, // Provide the derived socket state
    startSession,
    stopSession,
  };
}