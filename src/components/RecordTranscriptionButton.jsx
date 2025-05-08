import React, { useState } from 'react';
// Removed useRealtimeTranscription import
import { Mic, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { buttonVariants } from './ui/button'; // Import variants instead of Button component
import { cn } from '../lib/utils'; // Import cn utility
import { Textarea } from './ui/textarea';

// Removed constants (RECORDING_SAMPLE_RATE, JWT_TTL_SECONDS)
// Removed getJWT function

// Component now receives state and handlers as props
const RecordTranscriptionButton = ({
  transcriptionState,
  transcriptionHandlers,
}) => {
  console.log("RecordTranscriptionButton rendering (Presentational)...");

  const [isTranscriptionVisible, setIsTranscriptionVisible] = useState(false);

  // Destructure props for easier access
  const {
    isConnecting,
    isRecording, // Renamed from isManualRecording in props
    error,
    text: transcription, // Renamed from transcriptionText in props
  } = transcriptionState || {}; // Add default empty object for safety

  const {
    onStart, // Renamed from handleStartTranscriptionSession
    onStop,  // Renamed from handleStopTranscriptionSession
  } = transcriptionHandlers || {}; // Add default empty object for safety

  // Simplified button click handler
  const handleButtonClick = () => {
    if (isRecording || isConnecting) {
      if (onStop) onStop();
    } else {
      if (onStart) onStart();
    }
  };

  // Determine button content/state based on props
  let buttonContent;
  let buttonClassName = 'rounded-full transition-all duration-200 ease-in-out';
  let buttonSize = 'icon'; // Use 'size' to match buttonVariants prop name
  // Disable button if handlers are missing or if API key wasn't configured (handled in App.jsx now)
  const isDisabled = !onStart || !onStop;

  if (isConnecting) {
    buttonContent = <Loader2 className="h-4 w-4 animate-spin" />;
    buttonClassName += ' ';
    buttonSize = 'icon';
  } else if (isRecording) {
    buttonContent = (
      <span className="flex items-center gap-1">
        <Mic className="h-4 w-4" />
        Recording
      </span>
    );
    buttonClassName += ' animate-pulse px-3';
    buttonSize = undefined; // Let default size apply if not icon
  } else {
    buttonContent = <Mic className="h-4 w-4" />;
    buttonClassName += ' ';
    buttonSize = 'icon';
  }

  return (
    <div className="relative flex items-center space-x-2">
      {/* Render a standard button and apply variants manually */}
      <button
        type="button" // Explicitly set type for standard button
        className={cn(
          buttonVariants({ variant: 'destructive', size: buttonSize }), // Apply variants
          buttonClassName // Apply dynamic classes (like pulse)
        )}
        onClick={handleButtonClick}
        disabled={isDisabled || isConnecting}
        title={isRecording ? "Stop Recording" : (isConnecting ? "Connecting..." : "Start Recording")}
      >
        {buttonContent}
      </button>

      {/* Button to toggle transcription visibility */}
      {(isConnecting || isRecording || error) && (
        <button
          type="button"
          className={cn(
            buttonVariants({ variant: 'outline', size: 'icon' }),
            'rounded-full'
          )}
          onClick={() => setIsTranscriptionVisible(!isTranscriptionVisible)}
          title={isTranscriptionVisible ? "Hide Transcription" : "Show Transcription"}
        >
          {isTranscriptionVisible ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      )}

      {/* Transcription Display Area */}
      {isTranscriptionVisible && (isConnecting || isRecording || error) && (
        <div
          className="absolute top-full left-0 mt-2 w-80 max-h-64 overflow-hidden p-4 bg-white border border-gray-300 rounded-md shadow-lg z-10 flex flex-col"
        >
          {error ? (
            <p className="text-red-500 font-medium mb-2">Error: {error}</p>
          ) : isConnecting ? (
            <p className="text-gray-500 italic">Connecting...</p>
          ) : (
             <Textarea
               readOnly
               value={transcription || (isRecording ? 'Listening...' : '')}
               placeholder={isRecording ? 'Listening...' : 'Transcription will appear here...'}
               className="flex-grow resize-none text-sm border-gray-200 h-full"
               rows={8}
             />
          )}
        </div>
      )}
    </div>
  );
};

export default RecordTranscriptionButton;