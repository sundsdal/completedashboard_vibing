import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { RealtimeTranscriptionProvider } from '@speechmatics/real-time-client-react'; // Re-added Provider import
// TODO: Check if PCMAudioRecorderProvider/workletScriptURL are needed later
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  // <StrictMode> {/* Temporarily disabled for debugging async effects */}
    <BrowserRouter>
      {/* Providers for Speechmatics transcription and audio input */}
      {/* Using a placeholder appId, replace if needed */}
      {/* Using a placeholder appId, replace if needed */}
      <RealtimeTranscriptionProvider appId="my-vite-app">
        <App />
      </RealtimeTranscriptionProvider>
    </BrowserRouter>
  // </StrictMode>,
);
