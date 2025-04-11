import React from 'react';
// Remove the direct import of the hook, as it's called in App.jsx now
// import { useConsultationFlow } from '../hooks/useConsultationFlow';

// Helper function to render file preview cards (can be moved to utils if needed)
const renderFilePreviewCards = (files, removeFileHandler) => {
  return files.map(file => (
    <div key={file.path || file.name || file.url} className="bg-white border border-gray-200 text-gray-700 p-2 rounded-lg flex flex-col items-start w-40 mr-2 mb-2 relative shadow-sm">
       <span className="text-xs font-bold mb-1 break-all">{file.name}</span>
       <span className={`text-xs ${file.type?.includes('pdf') ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'} px-1 rounded`}>{file.type?.split('/')[1]?.toUpperCase() || 'FILE'}</span>
       {file.size && <span className="text-xs mt-1 text-gray-500">{(file.size / 1024).toFixed(1)} KB</span>}
       <button
         onClick={() => removeFileHandler(file)}
         className="absolute top-1 right-1 text-gray-400 hover:text-gray-600 text-xs font-bold"
         aria-label={`Remove ${file.name}`}
       >
         X
       </button>
    </div>
  ));
};

// Helper function to render the conversation
const renderConversation = (conversation, isLoading, loadingMessage, chatContainerRef) => (
    <div ref={chatContainerRef} className="flex-grow overflow-y-auto p-4 space-y-4 bg-white rounded-lg shadow mb-4 h-96">
      {conversation.map((msg, index) => {
        let alignment = 'justify-start';
        let bgColor = 'bg-gray-100'; // Default model color
        let textColor = 'text-gray-800';
        let prefix = null;
        let filesAttached = null;

        if (msg.role === 'user') {
          alignment = 'justify-end';
          bgColor = 'bg-purple-600'; // User message color
          textColor = 'text-white';
          if (index === 0 && msg.files && msg.files.length > 0) {
            filesAttached = (
              <div className="mt-2 pt-2 border-t border-white/30">
                <p className="text-xs font-semibold mb-1">Attached files:</p>
                <ul className="list-disc list-inside text-xs space-y-0.5">
                  {msg.files.map(fileName => (<li key={fileName}>{fileName}</li>))}
                </ul>
              </div>
            );
          }
        }
        // Add other role styles if needed (e.g., 'analysis', 'summary')

        return (
          <div key={index} className={`flex ${alignment}`}>
            <div className={`px-4 py-2 rounded-lg max-w-[80%] whitespace-pre-wrap ${bgColor} ${textColor}`}>
              {prefix}
              {msg.text}
              {filesAttached}
            </div>
          </div>
        );
      })}
      {isLoading && (
        <div className="flex justify-start">
          <div className="px-4 py-2 rounded-lg bg-gray-200 text-gray-500 italic">
            {loadingMessage || 'Thinking...'}
          </div>
        </div>
      )}
    </div>
  );


// Receive props directly from App.jsx where the hook is now called
const ConsultationPrepView = ({
  // Props from useConsultationFlow hook (passed from App.jsx)
  step,
  error,
  isLoading,
  loadingMessage,
  conversation,
  currentInput,
  setCurrentInput,
  acceptedFiles,
  chatContainerRef,
  chatInputRef,
  getRootProps,
  getInputProps,
  isDragActive,
  removeFile,
  handleStartConsultation,
  handleSendMessage,
  // Other props passed directly from App.jsx
  isAiReady,
  // genAI and onConsultationComplete are used by the hook in App.jsx, not directly here
}) => {
  // Remove the redundant hook call below
  /*
  const {
    step,
    error,
    isLoading,
    loadingMessage,
    conversation,
    currentInput,
    setCurrentInput,
    acceptedFiles,
    chatContainerRef,
    chatInputRef,
    getRootProps,
    getInputProps,
    isDragActive,
    removeFile,
    handleStartConsultation,
    handleSendMessage,
  } = useConsultationFlow(genAI, isAiReady, onConsultationComplete); // Pass the callback
  */

  const filePreviewElements = renderFilePreviewCards(acceptedFiles, removeFile);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4 sm:p-8 font-sans">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow p-6 flex flex-col">
        <h1 className="text-3xl sm:text-4xl font-bold mb-6 text-center text-gray-800">
          Livv Health - Consultation Prep
        </h1>

        {step === 'error' && (
          <div className="text-center p-4 bg-red-100 text-red-700 rounded-lg mb-4">
            <p><strong>Error:</strong> {error}</p>
          </div>
        )}

        {step === 'initial' && (
          <>
             <p className="text-lg sm:text-xl mb-4 text-gray-700 text-center">
              What is the purpose of your consultation?
            </p>
            <textarea
              className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none text-base text-gray-700 bg-white mb-4"
              placeholder="Describe the reason for your visit..."
              value={currentInput}
              onChange={(e) => setCurrentInput(e.target.value)}
              disabled={isLoading || !isAiReady}
            />
            <div {...getRootProps()} className={`mt-4 p-6 border border-gray-300 rounded-lg text-center cursor-pointer bg-gray-50 hover:bg-gray-100 ${isDragActive ? 'border-purple-500 ring-2 ring-purple-200' : 'hover:border-gray-400'}`}>
              <input {...getInputProps()} />
              {isDragActive ? <p className="text-purple-600">Drop the files here ...</p> : <p className="text-gray-500">Drag 'n' drop relevant files here, or click to select (PDF, DOCX, TXT, JPG, PNG)</p>}
            </div>
            {acceptedFiles.length > 0 && (
              <div className="mt-4">
                <h4 className="font-semibold text-sm mb-2 text-gray-600">Selected files:</h4>
                <div className="flex flex-wrap gap-2">{filePreviewElements}</div>
              </div>
            )}
            <button
              className={`w-full mt-6 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded-lg text-base transition duration-300 ease-in-out shadow-sm ${(isLoading || !currentInput.trim() || !isAiReady) ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={handleStartConsultation}
              disabled={isLoading || !currentInput.trim() || !isAiReady}
            >
              {isLoading ? loadingMessage : (!isAiReady ? 'Initializing AI...' : 'Start Consultation')}
            </button>
          </>
        )}

        {(step === 'chatting' || step === 'generatingSummary') && (
          <>
            {renderConversation(conversation, isLoading, loadingMessage, chatContainerRef)}
            {step === 'chatting' && (
              <div className="flex items-center border-t border-gray-200 pt-4">
                <input
                  ref={chatInputRef}
                  type="text"
                  className="flex-grow p-3 border border-gray-300 rounded-l-lg shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-base text-gray-700 bg-white"
                  placeholder="Your answer..."
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleSendMessage()}
                  disabled={isLoading}
                />
                <button
                  className={`bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-r-lg transition duration-300 ease-in-out shadow-sm ${(isLoading || !currentInput.trim()) ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={handleSendMessage}
                  disabled={isLoading || !currentInput.trim()}
                >
                  {isLoading ? '...' : 'Send'}
                </button>
              </div>
            )}
             {step === 'generatingSummary' && isLoading && (
                 <div className="text-center p-4 text-gray-600">{loadingMessage || 'Generating summary...'}</div>
             )}
          </>
         )}
      </div>
    </div>
  );
};

export default ConsultationPrepView;
