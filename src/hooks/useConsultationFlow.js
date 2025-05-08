import { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { useDropzone } from 'react-dropzone';
import { readFileAsBase64 } from '../lib/utils.js'; // Import the centralized function

// --- Prompts --- (Keep relevant prompts here)
const SYSTEM_PROMPT = `You are a helpful and empathetic nurse preparing a patient for a doctor's consultation. Your goal is to gather relevant information by asking clarifying questions based on the patient's initial reason for the visit, any provided documents/images (sent as inline data), and their subsequent answers. Review the content of any provided documents or images and incorporate relevant information when formulating your next question.

**CRITICAL INSTRUCTION:** You MUST ask only **one single, focused question** in each response. Do NOT combine multiple questions, even if they are related. For example, ask 'Where is the headache located?' as one turn, then wait for the answer before asking 'How intense is the headache?' in the next turn. Keep your single question concise and easy to understand.

Once you feel you have enough information (typically after 3-5 single questions based on the conversation complexity), respond ONLY with the exact text "SUMMARY_READY". Do not add any other text or explanation when you are ready for the summary.`;

const SUMMARY_PROMPT = `Based on our conversation, please provide a response strictly in JSON format with the following keys:
- "singleLineSummary": A concise one-sentence overview of the patient's reason for visit and key concerns discussed.
- "mainPoints": An array of strings, where each string is a key takeaway or point discussed during the conversation.
Example:
{
  "singleLineSummary": "Patient presents with a 3-day headache, primarily frontal, rated 6/10 intensity, worsening with light.",
  "mainPoints": [
    "Headache started 3 days ago.",
    "Location is mainly frontal.",
    "Intensity rated 6/10.",
    "Worsened by light.",
    "No recent trauma reported."
  ]
}`;

const DEMOGRAPHICS_EXTRACTION_PROMPT = `Analyze the provided document(s) (sent as inline data) and extract the patient's name, age, and gender. Provide the response strictly in JSON format. For each field (name, age, gender), return an array of the top 1-3 most likely suggestions, each with a 'value' and a 'confidence' score (0-1). If no information is found for a field, return an empty array for it.

Example Response:
{
  "name": [
    {"value": "Maria Hernandez", "confidence": 0.95},
    {"value": "M. Hernandez", "confidence": 0.7}
  ],
  "age": [
    {"value": 55, "confidence": 0.98}
  ],
  "gender": [
    {"value": "Female", "confidence": 0.99}
  ]
}`;
// --- End Prompts ---


// Helper function to build history with inline base64 data
const buildHistoryWithBase64Files = (text, fileDataArray) => {
  const fileParts = fileDataArray.map(fileData => ({
    inlineData: {
      mimeType: fileData.mimeType,
      data: fileData.data
    }
  }));
  return [
    { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
    { role: "model", parts: [{ text: "Okay, I understand. I'm ready to help the patient prepare. What is the reason for their consultation? Have they provided any documents or images?" }] },
    { role: "user", parts: [{ text: text }, ...fileParts] }
  ];
};


export const useConsultationFlow = (genAI, isAiReady, onFilesProcessed, onSummaryReady) => { // Added onFilesProcessed callback
  const [chat, setChat] = useState(null);
  const [conversation, setConversation] = useState([]);
  const [flowAnalysisResult, setFlowAnalysisResult] = useState(null); // For storing analysis result from onFilesProcessed
  const [flowAnalysisError, setFlowAnalysisError] = useState(null);   // For storing analysis error
  const [currentInput, setCurrentInput] = useState(''); // Keep track of the initial reason for visit
  const [isLoading, setIsLoading] = useState(false); // Loading specific to this flow
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState(null);
  // Added 'confirmingDemographics' step
  const [step, setStep] = useState('initial'); // 'initial', 'confirmingDemographics', 'chatting', 'generatingSummary', 'summaryComplete', 'error'
  const [acceptedFiles, setAcceptedFiles] = useState([]);
  const [extractedDemographics, setExtractedDemographics] = useState(null); // State for extracted suggestions
  const [confirmedDemographics, setConfirmedDemographics] = useState(null); // State for user-confirmed details
  const chatContainerRef = useRef(null);
  const chatInputRef = useRef(null);

  // --- Dropzone ---
  const onDrop = useCallback(acceptedFiles => {
    setAcceptedFiles(prev => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png']
    }
  });

  const removeFile = (fileToRemove) => {
    setAcceptedFiles(prev => prev.filter(file => file !== fileToRemove));
  };

  // --- Effects ---
  // Scroll chat to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [conversation]);

   // Effect to focus chat input after a message from the model is added
   useEffect(() => {
    if (step === 'chatting' && conversation.length > 0) {
      const lastMessage = conversation[conversation.length - 1];
      if (lastMessage.role === 'model' && chatInputRef.current) {
        const timer = setTimeout(() => {
          if (chatInputRef.current) {
            chatInputRef.current.focus();
          }
        }, 100);
        return () => clearTimeout(timer);
      }
    }
  }, [conversation, step]);

  // --- Handlers ---
  const handleStartConsultation = async () => {
    if (!genAI || !isAiReady || !currentInput.trim()) {
        console.warn("Attempted to start consultation before AI is ready or without input.");
        setError("Please ensure you have entered text and the AI is ready."); return;
    }

    setIsLoading(true); setLoadingMessage('Processing files and initial analysis...'); setError(null);
    setFlowAnalysisResult(null); // Reset previous results/errors
    setFlowAnalysisError(null);

    let fileDataForApi = [];
    try {
      if (acceptedFiles.length > 0) {
        const filesToRead = acceptedFiles.filter(f => f instanceof File); // Ensure only real files
        const readPromises = filesToRead.map(file => readFileAsBase64(file).catch(e => ({ error: true, name: file.name })));
        const results = await Promise.all(readPromises);
        const failedReads = results.filter(result => result.error);
        if (failedReads.length > 0) {
            setError(`Failed to read: ${failedReads.map(f => f.name).join(', ')}.`);
            setIsLoading(false); setLoadingMessage(''); return;
        }
        fileDataForApi = results.filter(result => result && !result.error);
      }

      // onFilesProcessed (App.jsx#handleFilesProcessed) now returns a promise for the analysis.
      // App.jsx#handleFilesProcessed also calls setFilesProcessedData to trigger demographics.
      if (onFilesProcessed) {
        // console.log("useConsultationFlow.js: Calling onFilesProcessed and awaiting analysis...");
        try {
          const analysisResult = await onFilesProcessed(fileDataForApi, currentInput);
          setFlowAnalysisResult(analysisResult);
          // console.log("useConsultationFlow.js: Analysis successful in handleStartConsultation:", analysisResult);
        } catch (analysisError) {
          console.error("useConsultationFlow.js: Analysis failed during onFilesProcessed await:", analysisError);
          setFlowAnalysisError(analysisError.message || "Background analysis failed.");
          // Error will be passed back to App.jsx via onSummaryReady
        }
      }
      // Demographics extraction is triggered by App.jsx's useEffect watching filesProcessedData,
      // which is set by App.jsx#handleFilesProcessed (our onFilesProcessed callback).
      // This means demographics can start processing once onFilesProcessed is called,
      // while this hook awaits the analysis portion.

      // setLoadingMessage('Processing documents...'); // Message updated by setIsLoading and initial message
    } catch (e) {
      // Catch errors from file reading itself
      console.error("Error during file processing in handleStartConsultation:", e);
      setError(`An error occurred during file preparation: ${e.message}.`);
      setStep('error'); setConversation([]);
    } finally {
      setIsLoading(false); setLoadingMessage('');
    }
  };

  // NEW function to be called by App.jsx to trigger the extraction step
  const triggerDemographicsExtraction = async (fileDataForApi) => {
     if (!genAI || !isAiReady) {
        console.error("AI not ready for demographics extraction.");
        setError("AI service is not available.");
        setStep('error'); setIsLoading(false); setLoadingMessage('');
        return;
     }
     setIsLoading(true); setLoadingMessage('Extracting patient details...'); setError(null);

     try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
        let demographicsJson = {};
        if (fileDataForApi.length > 0) {
            try {
                 const extractionResult = await model.generateContent(
                     [DEMOGRAPHICS_EXTRACTION_PROMPT, ...fileDataForApi.map(f => ({ inlineData: { mimeType: f.mimeType, data: f.data } }))],
                     null, { responseMimeType: "application/json" }
                 );
                 const extractionResponse = extractionResult.response;
                 let rawExtractionText = extractionResponse.text();
                 const jsonMatch = rawExtractionText.match(/\{[\s\S]*\}/);
                 if (jsonMatch) {
                      demographicsJson = JSON.parse(jsonMatch[0]);
                 } else {
                      console.warn("Could not extract valid JSON object from demographics response.");
                 }
            } catch (extractionError) {
                 console.error("Error during demographics extraction:", extractionError);
                 setError("Could not extract details from documents, please enter manually.");
            }
        } else {
             // console.log("No files provided, skipping demographics extraction.");
        }
        setExtractedDemographics(demographicsJson);
        // console.log("Demographics extracted:", demographicsJson);
        setStep('confirmingDemographics'); // Move to confirmation step
     } catch (e) {
         console.error("Error triggering demographics extraction:", e);
         setError(`An error occurred: ${e.message}.`);
         setStep('error');
     } finally {
         setIsLoading(false); setLoadingMessage('');
     }
  };


  // Handler for when user confirms demographics
  const handleDemographicsConfirmed = async (confirmedData) => {
    if (!genAI || !isAiReady) {
        console.error("AI not ready for starting chat after demographics confirmation.");
        setError("AI service is not available to start the chat.");
        setStep('error');
        return;
    }
    setConfirmedDemographics(confirmedData); // Store confirmed data
    // console.log("Demographics confirmed:", confirmedData);
    setIsLoading(true); setLoadingMessage('Starting conversation...'); setError(null);

    try {
        // Re-read file data if necessary or assume it's still available in fileDataForApi scope (needs check)
        // For simplicity, let's assume fileDataForApi is accessible or re-read if needed.
        // We need fileDataForApi again to build the history for the actual chat.
        // This might require restructuring handleStartConsultation slightly or passing fileDataForApi around.
        // Let's assume for now we can rebuild it or it's available.
        let fileDataForChat = [];
        if (acceptedFiles.length > 0) {
            const filesToRead = acceptedFiles.filter(f => f instanceof File);
            const readPromises = filesToRead.map(file => readFileAsBase64(file).catch(e => ({ error: true, name: file.name })));
            const results = await Promise.all(readPromises);
            const failedReads = results.filter(result => result.error);
            if (failedReads.length > 0) {
                setError(`Failed to re-read files for chat: ${failedReads.map(f => f.name).join(', ')}.`);
                setIsLoading(false); setLoadingMessage(''); setStep('error'); return;
            }
            fileDataForChat = results.filter(result => result && !result.error);
        }


        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
        // Use the original currentInput (reason for visit) and the files for the chat history
        const initialHistory = buildHistoryWithBase64Files(currentInput, fileDataForChat);
        setConversation([{ role: 'user', text: currentInput, files: acceptedFiles.map(f => f.name) }]); // Set initial user message in conversation

        const initialChat = model.startChat({ history: initialHistory, generationConfig: { maxOutputTokens: 200 } });
        setChat(initialChat);

        // Send the initial prompt to get the first question from the AI
        const result = await initialChat.sendMessage("Understood. Please ask your first question based on the information provided.");
        const response = result.response;
        const text = response.text();

        setConversation(prev => [...prev, { role: 'model', text: text }]);
        setCurrentInput(''); // Clear input for the next user message
        setStep('chatting'); // Move to the chat step

    } catch (e) {
        console.error("Error starting chat after demographics confirmation:", e);
        setError(`An error occurred starting the chat: ${e.message}.`);
        setStep('error'); setConversation([]);
    } finally {
        setIsLoading(false); setLoadingMessage('');
    }
  };


  const handleSendMessage = async () => {
    if (!chat || !currentInput.trim() || isLoading) return;

    setIsLoading(true); setLoadingMessage('Sending message...'); setError(null);
    const userMessage = { role: 'user', text: currentInput };
    setConversation(prev => [...prev, userMessage]); setCurrentInput('');

    try {
      const result = await chat.sendMessage(userMessage.text);
      const response = result.response;
      const text = response.text();

      if (text.trim() === "SUMMARY_READY") {
        initiateSummaryGeneration();
      } else {
        setConversation(prev => [...prev, { role: 'model', text: text }]);
      }

    } catch (e) {
      console.error("Error sending message:", e);
      setError(`An error occurred during the conversation: ${e.message}`);
      setStep('error');
    } finally {
      setIsLoading(false); setLoadingMessage('');
    }
  };

  const initiateSummaryGeneration = () => {
    // Need to wait for background analysis if it's running (logic handled externally now)
    // console.log("Summary requested. Generating summary...");
    setStep('generatingSummary');
    generateSummary(); // Call summary generation directly
  };

  const generateSummary = async () => {
     if (!chat) return;
     setIsLoading(true); setLoadingMessage('Generating summary...'); setError(null);

     try {
        const result = await chat.sendMessage(SUMMARY_PROMPT, null, { responseMimeType: "application/json" });
        const response = result.response;
        let rawText = response.text();
        const firstBrace = rawText.indexOf('{');
        const lastBrace = rawText.lastIndexOf('}');
        let jsonString = '';
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
             jsonString = rawText.substring(firstBrace, lastBrace + 1);
        } else {
             throw new Error("Could not extract valid JSON object from AI summary response.");
        }
        const summaryJson = JSON.parse(jsonString);

        if (summaryJson && summaryJson.singleLineSummary && Array.isArray(summaryJson.mainPoints)) {
            setStep('summaryComplete');
            // Call the callback passed from App to signal completion and pass data
            onSummaryReady({
                summaryText: summaryJson.singleLineSummary,
                pointsList: summaryJson.mainPoints,
                files: acceptedFiles, // Pass accepted files
                confirmedDemographics: confirmedDemographics, // Pass confirmed demographics
                analysisResult: flowAnalysisResult, // Pass stored analysis result
                analysisError: flowAnalysisError,     // Pass stored analysis error
            });
        } else {
            throw new Error("Invalid summary format received from AI.");
        }
     } catch (e) {
        console.error("Error generating summary:", e);
        setError(`Failed to generate summary: ${e.message}`);
        setStep('error');
     } finally {
        setIsLoading(false); setLoadingMessage('');
     }
  };

  return {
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
    // Expose new state and handlers
    extractedDemographics,
    triggerDemographicsExtraction, // Expose trigger function
    handleDemographicsConfirmed,
  };
};
