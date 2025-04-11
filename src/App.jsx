
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { GoogleGenerativeAI } from "@google/generative-ai";
// Speechmatics imports removed, will be handled by the hook

// Import Hooks & Components
import { useConsultationFlow } from './hooks/useConsultationFlow';
import { useSpeechmaticsTranscription } from './hooks/useSpeechmaticsTranscription'; // Import the new hook
import { useTranscriptionStore } from './hooks/useTranscriptionStore'; // Import transcription store hook
import { useDashboardData } from './hooks/useDashboardData'; // Import the dashboard data hook
import ConsultationPrepView from './components/ConsultationPrepView';
import DemographicsConfirmationView from './components/DemographicsConfirmationView'; // Import the new view
import MainLayout from './components/MainLayout';
import SummaryDashboard from './components/SummaryDashboard'; // Import SummaryDashboard
import AllEventsView from './components/AllEventsView'; // Import AllEventsView
import AllBiomarkersView from './components/AllBiomarkersView'; // Import AllBiomarkersView
import QueryView from './components/QueryView'; // Import the actual QueryView component
import FilesView from './components/FilesView'; // Import the actual FilesView component
import ClinicView from './components/ClinicView'; // Import the new ClinicView component
import PatientListView from './components/PatientListView'; // Import the new PatientListView component
import ClinicianProfileView from './components/ClinicianProfileView'; // Import the new Profile view component
// Diet Feature Components (Placeholders for now)
import DietView from './components/DietView';
import RecipeDetailView from './components/RecipeDetailView';
import RecipeForm from './components/RecipeForm';
// Diet Plan Components
import DietPlanListView from './components/DietPlanListView';
import DietPlanForm from './components/DietPlanForm';
// Transcription Components
import TranscriptionListView from './components/TranscriptionListView';
import TranscriptionDetailView from './components/TranscriptionDetailView';
// const FilesView = () => <div className="p-4">Files Page Placeholder - Needs Implementation</div>; // Remove placeholder
import { mockDashboardPatientData } from './utils/mockDashboardData'; // Import mock data again
import MockDataLoader from './components/MockDataLoader'; // Re-import the loader component

// --- Configuration ---
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
// Speechmatics constants removed, handled by the hook

if (!GEMINI_API_KEY) {
  console.error("VITE_GEMINI_API_KEY is not set in .env file.");
}
// Speechmatics API key check removed, handled by the hook

// Helper function to fetch file and convert to base64 object
const fetchAndEncodeFile = async (url, mimeType, fileName) => { // Add fileName parameter
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status} for ${url}`);
    }
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result;
        const base64Data = base64String.substring(base64String.indexOf(',') + 1);
        resolve({ name: fileName, mimeType: mimeType, data: base64Data }); // Include filename
      };
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error(`Error fetching or encoding file ${url}:`, error);
    return null; // Return null or handle error as needed
  }
};

// getSpeechmaticsJWT function removed, handled by the hook

function App() {
  const [genAI, setGenAI] = useState(null);
  const [isAiReady, setIsAiReady] = useState(false);
  const [appError, setAppError] = useState(null);
  const [appStep, setAppStep] = useState('initial'); // 'initial', 'dashboard', 'error'
  const [consultationData, setConsultationData] = useState(null); // State to hold consultation flow results (summary, points, demographics, files)
  const [analysisResult, setAnalysisResult] = useState(null); // State specifically for the main dashboard analysis result
  const [isAnalysisLoading, setIsAnalysisLoading] = useState(false); // Loading state for the main analysis
  const [analysisError, setAnalysisError] = useState(null); // Error state for the main analysis
  const [filesProcessedData, setFilesProcessedData] = useState(null); // State to hold data when files are ready
  const [rawFilesData, setRawFilesData] = useState([]); // State to hold raw file data (base64) for context
  const [currentDashboardData, setCurrentDashboardData] = useState(null); // State to hold the active dashboard data (live or mock)
  const [isLoading, setIsLoading] = useState(false);

  // Transcription state and refs removed, handled by the hook

  const location = useLocation();
  const navigate = useNavigate(); // Keep navigate for potential future use
  // const isMockRoute = location.pathname.startsWith('/mockdashboard'); // Removed, route path determines mode now

  // Initialize AI Service (runs once if API_KEY exists)
  // --- Initialize AI Service ---
  useEffect(() => {
    if (!genAI && GEMINI_API_KEY) {
      console.log("App.jsx: Initializing AI Service...");
      try {
        const ai = new GoogleGenerativeAI(GEMINI_API_KEY);
        setGenAI(ai);
        setIsAiReady(true);
        console.log("App.jsx: AI Initialized successfully.");
      } catch (e) {
        console.error("Error initializing GoogleGenerativeAI:", e);
        setAppError("Failed to initialize AI service.");
        setIsAiReady(false);
        console.log("App.jsx: Setting appStep to 'error' due to AI init failure.");
        setAppStep('error');
      }
    } else if (!GEMINI_API_KEY) {
      console.error("App.jsx: API Key is missing.");
      setAppError("API Key is missing.");
      setIsAiReady(false);
      console.log("App.jsx: Setting appStep to 'error' due to missing API key.");
      setAppStep('error');
    }
  }, [GEMINI_API_KEY, genAI]); // Use correct key dependency

  // Initialize dashboard data hook
  const dashboardHook = useDashboardData(genAI);

  // Define handleFilesProcessed - This will now just set state and start background analysis
   const handleFilesProcessed = useCallback((fileDataForApi, initialUserInput) => {
       if (!genAI || !isAiReady) {
           console.error("App.jsx: AI not ready when files processed.");
           setAppError("AI service is not available for processing.");
           console.log("App.jsx: Setting appStep to 'error' in handleFilesProcessed (AI not ready).");
           setAppStep('error');
           return;
       }
       console.log("App.jsx: Files processed, setting state to trigger parallel tasks...");
       setFilesProcessedData({ fileDataForApi, initialUserInput }); // Store data to trigger useEffect
       setRawFilesData(fileDataForApi); // Store raw file data for later use (e.g., analysis query context)

       // Start background analysis immediately
       setIsAnalysisLoading(true);
       setAnalysisError(null);
       dashboardHook.analyzeFilesInBackground(fileDataForApi)
         .then(result => {
           console.log("App.jsx: Background analysis completed.", result);
           setAnalysisResult(result);
         })
         .catch(error => {
           console.error("App.jsx: Background analysis failed:", error);
           setAnalysisError(error.message || "Failed to analyze documents for dashboard.");
           setAnalysisResult(null);
         })
         .finally(() => {
           setIsAnalysisLoading(false);
         });
   }, [genAI, isAiReady, dashboardHook]); // Dependencies for the callback

   // Callback from Consultation Flow when summary is ready
   const handleConsultationComplete = useCallback((results) => {
     console.log("App.jsx: Consultation complete signal received with results:", results);
     setConsultationData(results); // Store the results (summary, points, demographics, files)

     // Prepare data object to pass via navigation state
     const liveDataForState = {
        analysisResult: analysisResult, // From App state
        singleLineSummaryText: results?.summaryText, // From consultation results
        mainPointsList: results?.pointsList,
        files: results?.files,
        confirmedDemographics: results?.confirmedDemographics,
        isAnalysisLoading: isAnalysisLoading, // Pass loading/error states too
        analysisError: analysisError,
        rawFilesData: rawFilesData // Include raw file data
     };

     console.log("App.jsx: Setting live dashboard data state.");
     console.log("App.jsx: About to set currentDashboardData in handleConsultationComplete"); // Log before setting state
     setCurrentDashboardData(liveDataForState); // Set the live data into state
     console.log("App.jsx: Setting appStep to 'dashboard' in handleConsultationComplete.");
     setAppStep('dashboard'); // Set step to trigger dashboard rendering
     // Navigation state is no longer used here

   }, [analysisResult, isAnalysisLoading, analysisError, rawFilesData, setCurrentDashboardData, setAppStep]); // Added rawFilesData dependency

  // Initialize consultation flow hook *outside* render logic
   const consultationFlowHook = useConsultationFlow(
     genAI,
     isAiReady,
     handleFilesProcessed, // Pass the state-setting callback
     handleConsultationComplete // Pass the existing completion handler
   );

  // Effect to trigger demographic extraction when filesProcessedData is set
  useEffect(() => {
    // Ensure the hook and its trigger function are available
    if (filesProcessedData && consultationFlowHook?.triggerDemographicsExtraction) {
      console.log("App.jsx: Triggering demographics extraction via useEffect.");
      // Call the trigger function from the hook instance
      consultationFlowHook.triggerDemographicsExtraction(filesProcessedData.fileDataForApi);
      setFilesProcessedData(null); // Reset state after triggering to prevent re-triggering
    }
    // Dependency array includes the state that triggers the effect and the hook instance
  }, [filesProcessedData, consultationFlowHook]);


  // Handler to load mock data into state
  const handleLoadMockData = useCallback(async () => { // Make async
    console.log("App.jsx: Loading mock data into state...");
    setIsLoading(true); // Add loading state indication if desired
    setAppError(null);

    // Fetch and encode the actual mock PDF files
    const mockFileUrls = [
      { url: '/journal.pdf', mimeType: 'application/pdf', name: 'journal.pdf' },
      { url: '/lab.pdf', mimeType: 'application/pdf', name: 'lab.pdf' }
      // Add other mock files here if needed
    ];

    const fetchPromises = mockFileUrls.map(file => fetchAndEncodeFile(file.url, file.mimeType, file.name)); // Pass file.name
    const encodedFilesData = (await Promise.all(fetchPromises)).filter(Boolean); // Filter out nulls on error

    console.log(`App.jsx: Fetched and encoded ${encodedFilesData.length} mock files.`);

    const mockDataForState = {
      analysisResult: mockDashboardPatientData.analysisResult,
      singleLineSummaryText: mockDashboardPatientData.singleLineSummaryText,
      mainPointsList: mockDashboardPatientData.mainPointsList,
      // Use the file list from mockFileUrls to ensure consistency
      files: mockFileUrls.map(f => ({ name: f.name, url: f.url })), // Ensure files list matches fetched files
      confirmedDemographics: mockDashboardPatientData.confirmedDemographics,
      isAnalysisLoading: mockDashboardPatientData.isAnalysisLoading, // Should likely be false initially
      analysisError: mockDashboardPatientData.analysisError,
      // Use the actual encoded data
      rawFilesData: encodedFilesData,
      source: 'mock' // Add source indicator to the data itself
    };
    console.log("App.jsx: About to set currentDashboardData in handleLoadMockData"); // Log before setting state
    setCurrentDashboardData(mockDataForState);
    console.log("App.jsx: Setting appStep to 'dashboard' in handleLoadMockData.");
    setAppStep('dashboard');
    setIsLoading(false); // Clear loading state
    // Navigate after setting state to ensure dashboard renders with data
    navigate('/', { replace: true });
  }, [setCurrentDashboardData, setAppStep, navigate, setIsLoading, setAppError]);


  // --- Use Transcription Hook ---
  const {
    transcriptionText,
    transcriptionError,
    isConnecting: isConnectingTranscription, // Rename to match existing usage
    isRecording: isManualRecording,         // Rename to match existing usage
    // socketState, // We might not need this directly in App if MainLayout handles UI based on isConnecting/isRecording/error
    startSession: handleStartTranscriptionSession, // Rename to match existing usage
    stopSession: handleStopTranscriptionSession,   // Rename to match existing usage
  } = useSpeechmaticsTranscription();
  // --- End Transcription Hook ---

  // --- Use Transcription Store Hook ---
  const { addTranscription } = useTranscriptionStore();

  // Wrapper function to stop session AND save the transcription
  const handleStopAndSaveTranscription = useCallback(async () => {
    await handleStopTranscriptionSession(); // Wait for the original stop to complete
    console.log("App.jsx: Saving transcription text:", transcriptionText);
    addTranscription(transcriptionText); // Save the final text
  }, [handleStopTranscriptionSession, addTranscription, transcriptionText]);
  // --- End Transcription Store Hook ---


  // Handle App Step based on route and AI readiness
  useEffect(() => {
    if (appStep === 'error') return;
    if (isAiReady && appStep === 'initial') {
      console.log("App.jsx: AI ready, app step is initial (consultation phase).");
    } else if (appStep === 'dashboard') {
      console.log("App.jsx: App step is dashboard.");
    } else if (!isAiReady && GEMINI_API_KEY && appStep !== 'error') {
      console.log("App.jsx: Waiting for AI initialization...");
    }
  }, [isAiReady, appStep, GEMINI_API_KEY]);


  // --- Render Logic ---
  if (appError) {
      return <div className="p-4 text-red-700 bg-red-100">Error: {appError}</div>;
  }
  if (!isAiReady && appStep === 'initial') {
      return <div className="p-4 text-gray-500">Initializing AI...</div>;
  }

  return (
        <Routes>
            {/* Route for the initial consultation/setup flow */}
            {(appStep === 'initial' || appStep === 'error') && (
                <Route
                    path="/*"
                    element={
                        <>
                            {appStep === 'error' && <div className="p-4 text-red-700 bg-red-100">Error: {appError || consultationFlowHook.error || 'Unknown error.'}</div>}
                            {!isAiReady && appStep !== 'error' && <div className="p-4 text-gray-500">Initializing AI...</div>}
                            {isAiReady && appStep !== 'error' && (
                                <>
                                    {consultationFlowHook.step === 'confirmingDemographics' ? (
                                        <DemographicsConfirmationView
                                            extractedDemographics={consultationFlowHook.extractedDemographics}
                                            handleDemographicsConfirmed={consultationFlowHook.handleDemographicsConfirmed}
                                            isLoading={consultationFlowHook.isLoading}
                                        />
                                    ) : (
                                        <ConsultationPrepView {...consultationFlowHook} isAiReady={isAiReady} />
                                    )}
                                </>
                            )}
                        </>
                    }
                />
            )}

            {/* Routes for the main dashboard */}
            {appStep === 'dashboard' && (
                <Route
                    path="/"
                    element={
                        /* Pass transcription state and handlers down */
                        <MainLayout
                            dashboardData={currentDashboardData}
                            genAI={genAI}
                            transcriptionState={{
                                isConnecting: isConnectingTranscription, // From new hook
                                isRecording: isManualRecording,         // From new hook
                                error: transcriptionError,              // From new hook
                                text: transcriptionText,                // From new hook
                            }}
                            transcriptionHandlers={{
                                onStart: handleStartTranscriptionSession, // From new hook
                                onStop: handleStopAndSaveTranscription,   // Use the wrapper function
                            }}
                        />
                    }
                >
                    <Route index element={<SummaryDashboard />} />
                    <Route path="events" element={<AllEventsView />} />
                    <Route path="biomarkers" element={<AllBiomarkersView />} />
                    <Route path="query" element={<QueryView />} />
                    <Route path="files" element={<FilesView />} />
                    {/* Transcription Routes */}
                    <Route path="transcriptions" element={<TranscriptionListView />} />
                    <Route path="transcriptions/:transcriptionId" element={<TranscriptionDetailView />} />
                    {/* Clinic Route with Nested Diet Routes */}
                    <Route path="clinic/*" element={<ClinicView />}>
                        {/* Define an index route for /clinic if needed, or ClinicView handles it */}
                        {/* <Route index element={<ClinicDashboard />} /> */}
                        <Route path="diet" element={<DietView />} />
                        <Route path="diet/new" element={<RecipeForm mode="create" />} />
                        <Route path="diet/:recipeId" element={<RecipeDetailView />} />
                        <Route path="diet/:recipeId/edit" element={<RecipeForm mode="edit" />} />
                        {/* Add other clinic sub-routes here */}
                    </Route>
                    <Route path="patients" element={<PatientListView />} />
                    <Route path="profile" element={<ClinicianProfileView />} /> {/* Add Profile Route */}
                    {/* Diet Plan Routes */}
                    <Route path="diet-plans" element={<DietPlanListView />} />
                    <Route path="diet-plans/new" element={<DietPlanForm />} /> {/* Implicit create mode */}
                    <Route path="diet-plans/:planId" element={<DietPlanForm />} /> {/* Implicit edit mode */}
                 </Route>
            )}

            {/* Route for MockDataLoader */}
            <Route path="/load-mock" element={<MockDataLoader onLoadMock={handleLoadMockData} />} />
        </Routes>
  );
}

export default App;
