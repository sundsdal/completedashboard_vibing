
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
import BiomarkerDetailView from './components/BiomarkerDetailView'; // Import BiomarkerDetailView
import QueryView from './components/QueryView'; // Import the actual QueryView component
import FilesView from './components/FilesView'; // Import the actual FilesView component
import ClinicView from './components/ClinicView'; // Import the new ClinicView component
import PatientListView from './components/PatientListView'; // Import the new PatientListView component
import ClinicianProfileView from './components/ClinicianProfileView'; // Import the new Profile view component
import OnboardingFormsSection from './components/OnboardingFormsSection'; // Import OnboardingFormsSection
// Diet Feature Components (Placeholders for now)
import DietView from './components/DietView';
import RecipeDetailView from './components/RecipeDetailView';
import RecipeForm from './components/RecipeForm';
// Diet Plan Components
import DietPlanForm from './components/DietPlanForm';
// Transcription Components
import TranscriptionListView from './components/TranscriptionListView';
import TranscriptionDetailView from './components/TranscriptionDetailView';
import QuestionnaireEditorModal from './components/QuestionnaireEditorModal'; // Import modal
import PatientProfileEditorModal from './components/PatientProfileEditorModal'; // Import modal
// const FilesView = () => <div className="p-4">Files Page Placeholder - Needs Implementation</div>; // Remove placeholder
import { mockDashboardPatientData } from './utils/mockDashboardData'; // Import mock data again
import MockDataLoader from './components/MockDataLoader'; // Re-import the loader component
import { fetchAndEncodeFile } from './lib/utils'; // Import from utils

// --- Configuration ---
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
// Speechmatics constants removed, handled by the hook

if (!GEMINI_API_KEY) {
  console.error("VITE_GEMINI_API_KEY is not set in .env file.");
}
// Speechmatics API key check removed, handled by the hook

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
  const [cachedEncodedMockFiles, setCachedEncodedMockFiles] = useState(null); // For caching mock file data
  const [finalAnalysisResultForDashboard, setFinalAnalysisResultForDashboard] = useState(null);
  const [finalConsultationDataForDashboard, setFinalConsultationDataForDashboard] = useState(null);

  // --- State for Onboarding Forms & Modals (lifted from ClinicView) ---
  const [questionnaires, setQuestionnaires] = useState([
    { id: 'q1', title: 'Consultation (standard)', type: 'ai', creator: 'Livv', createdAt: new Date(), updatedAt: new Date() },
    { id: 'q2', title: 'First consultation (try to understand upsell)', type: 'ai', creator: 'Audun Finstad', createdAt: new Date(), updatedAt: new Date() },
    { id: 'q3', title: 'Lifestyle consultation', type: 'ai', creator: 'Charlotte Salter', createdAt: new Date(), updatedAt: new Date() },
    { id: 'q4', title: 'Health check', type: 'strict', creator: 'Malin Finstad', createdAt: new Date(), updatedAt: new Date() },
    { id: 'q5', title: 'Occupational Health', type: 'strict', creator: 'Charlotte Alter', createdAt: new Date(), updatedAt: new Date() },
    { id: 'q6', title: 'RAND 36', type: 'strict', creator: 'Ruth Thorkildsen', createdAt: new Date(), updatedAt: new Date() },
  ]);
  const [patientProfiles, setPatientProfiles] = useState([
    { id: 'p1', name: 'Average Patient', description: 'A typical patient with no major pre-existing conditions.' },
    { id: 'p2', name: 'Sleep Issues Profile', description: 'A patient reporting significant difficulties with falling asleep and staying asleep.' },
  ]);
  const [isQuestionnaireModalOpen, setIsQuestionnaireModalOpen] = useState(false);
  const [editingQuestionnaire, setEditingQuestionnaire] = useState(null);
  const [newQuestionnaireType, setNewQuestionnaireType] = useState('strict');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(null);
  // --- End State for Onboarding Forms & Modals ---

  // Transcription state and refs removed, handled by the hook

  const location = useLocation();
  const navigate = useNavigate(); // Keep navigate for potential future use
  // const isMockRoute = location.pathname.startsWith('/mockdashboard'); // Removed, route path determines mode now

  // Initialize AI Service (runs once if API_KEY exists)
  // --- Initialize AI Service ---
  useEffect(() => {
    if (!genAI && GEMINI_API_KEY) {
      // console.log("App.jsx: Initializing AI Service...");
      try {
        const ai = new GoogleGenerativeAI(GEMINI_API_KEY);
        setGenAI(ai);
        setIsAiReady(true);
        // console.log("App.jsx: AI Initialized successfully.");
      } catch (e) {
        console.error("Error initializing GoogleGenerativeAI:", e);
        setAppError("Failed to initialize AI service.");
        setIsAiReady(false);
        // console.log("App.jsx: Setting appStep to 'error' due to AI init failure.");
        setAppStep('error');
      }
    } else if (!GEMINI_API_KEY) {
      console.error("App.jsx: API Key is missing.");
      setAppError("API Key is missing.");
      setIsAiReady(false);
      // console.log("App.jsx: Setting appStep to 'error' due to missing API key.");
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
           // console.log("App.jsx: Setting appStep to 'error' in handleFilesProcessed (AI not ready).");
           setAppStep('error');
           return;
       }
       // console.log("App.jsx: Files processed, setting state to trigger parallel tasks...");
       setFilesProcessedData({ fileDataForApi, initialUserInput }); // Store data to trigger useEffect
       setRawFilesData(fileDataForApi); // Store raw file data for later use (e.g., analysis query context)

       // Start background analysis immediately
       setIsAnalysisLoading(true);
       setAnalysisError(null);
       // The promise is returned to be handled by useConsultationFlow
       return dashboardHook.analyzeFilesInBackground(fileDataForApi);
  }, [genAI, isAiReady, dashboardHook, setIsAnalysisLoading, setAnalysisError]); // Updated dependencies

  // Callback from Consultation Flow when summary is ready
  const handleConsultationComplete = useCallback((results) => {
    // console.log("App.jsx: Consultation complete signal received with results:", results);
    // results now contains: { summaryText, pointsList, files, confirmedDemographics, analysisResult, analysisError }

    // Set the main consultation data (excluding analysis parts for this specific state)
    const consultationInfo = {
      summaryText: results.summaryText,
      pointsList: results.pointsList,
      files: results.files,
      confirmedDemographics: results.confirmedDemographics,
    };
    setConsultationData(consultationInfo);
    setFinalConsultationDataForDashboard(consultationInfo); // For dashboard assembly

    // Set the analysis result and error from the flow directly
    if (results.analysisError) {
      console.error("App.jsx: Analysis error from consultation flow:", results.analysisError);
      setAnalysisError(results.analysisError);
      setFinalAnalysisResultForDashboard(null); // Ensure no stale analysis result
      setAnalysisResult(null); // Clear general analysis result as well
    } else {
      // console.log("App.jsx: Analysis result from consultation flow:", results.analysisResult);
      setAnalysisResult(results.analysisResult); // Keep for general use
      setFinalAnalysisResultForDashboard(results.analysisResult); // For dashboard assembly
      setAnalysisError(null); // Clear any previous error
    }
    setIsAnalysisLoading(false); // Analysis is now complete (or errored out) from the flow

    // currentDashboardData and appStep will be set by the useEffect watching finalConsultationDataForDashboard and finalAnalysisResultForDashboard
  }, [setConsultationData, setFinalConsultationDataForDashboard, setAnalysisResult, setFinalAnalysisResultForDashboard, setAnalysisError, setIsAnalysisLoading]);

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
      // console.log("App.jsx: Triggering demographics extraction via useEffect.");
      // Call the trigger function from the hook instance
      consultationFlowHook.triggerDemographicsExtraction(filesProcessedData.fileDataForApi);
      setFilesProcessedData(null); // Reset state after triggering to prevent re-triggering
    }
    // Dependency array includes the state that triggers the effect and the hook instance
  }, [filesProcessedData, consultationFlowHook]);

  // New useEffect to assemble and set dashboard data when both parts are ready
  useEffect(() => {
    // Check if both consultation data and analysis (result or error) are available
    if (finalConsultationDataForDashboard && (finalAnalysisResultForDashboard !== null || analysisError !== null)) {
      // console.log("App.jsx: Assembling dashboard data from finalConsultationData and finalAnalysisResult.");
      const liveDataForState = {
        analysisResult: finalAnalysisResultForDashboard,
        singleLineSummaryText: finalConsultationDataForDashboard?.summaryText,
        mainPointsList: finalConsultationDataForDashboard?.pointsList,
        files: finalConsultationDataForDashboard?.files,
        confirmedDemographics: finalConsultationDataForDashboard?.confirmedDemographics,
        isAnalysisLoading: false, // Analysis is complete or errored
        analysisError: analysisError, // Use the main analysisError state
        rawFilesData: rawFilesData, // rawFilesData is already in App's scope
        source: 'live'
      };

      setCurrentDashboardData(liveDataForState);
      setAppStep('dashboard');
      // console.log("App.jsx: Dashboard data assembled and appStep set to 'dashboard'.");

      // Optionally reset trigger states if they should only be used once per flow
      // setFinalConsultationDataForDashboard(null);
      // setFinalAnalysisResultForDashboard(null);
    }
  }, [finalConsultationDataForDashboard, finalAnalysisResultForDashboard, analysisError, rawFilesData, setCurrentDashboardData, setAppStep]);


  // Handler to load mock data into state
  const handleLoadMockData = useCallback(async () => {
    // console.log("App.jsx: Loading mock data into state...");
    setIsLoading(true);
    setAppError(null);

    let encodedFilesData;

    if (cachedEncodedMockFiles) {
      // console.log("App.jsx: Using cached mock files.");
      encodedFilesData = cachedEncodedMockFiles;
    } else {
      // console.log("App.jsx: Fetching and encoding mock files.");
      const mockFileUrls = [
        { url: '/journal.pdf', mimeType: 'application/pdf', name: 'journal.pdf' },
        { url: '/lab.pdf', mimeType: 'application/pdf', name: 'lab.pdf' }
        // Add other mock files here if needed
      ];
      const fetchPromises = mockFileUrls.map(file => fetchAndEncodeFile(file.url, file.mimeType, file.name));
      encodedFilesData = (await Promise.all(fetchPromises)).filter(Boolean);
      setCachedEncodedMockFiles(encodedFilesData); // Cache the fetched data
      // console.log(`App.jsx: Fetched, encoded, and cached ${encodedFilesData.length} mock files.`);
    }

    const mockDataForState = {
      analysisResult: mockDashboardPatientData.analysisResult,
      singleLineSummaryText: mockDashboardPatientData.singleLineSummaryText,
      mainPointsList: mockDashboardPatientData.mainPointsList,
      files: mockDashboardPatientData.files, // Assuming mockDashboardPatientData.files is correct
      confirmedDemographics: mockDashboardPatientData.confirmedDemographics,
      isAnalysisLoading: false, // Mock data is not loading analysis
      analysisError: null,      // Mock data has no analysis error
      rawFilesData: encodedFilesData,
      source: 'mock'
    };

    setCurrentDashboardData(mockDataForState);
    setAppStep('dashboard');
    setIsLoading(false);
    navigate('/', { replace: true });
  }, [cachedEncodedMockFiles, setCachedEncodedMockFiles, setCurrentDashboardData, setAppStep, navigate, setIsLoading, setAppError]);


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
    // console.log("App.jsx: Saving transcription text:", transcriptionText);
    addTranscription(transcriptionText); // Save the final text
  }, [handleStopTranscriptionSession, addTranscription, transcriptionText]);
  // --- End Transcription Store Hook ---

  // --- Handlers for Onboarding Forms & Modals (lifted from ClinicView) ---
  const handleAddProfile = useCallback(() => {
    setEditingProfile(null);
    setIsProfileModalOpen(true);
  }, []);

  const handleEditProfile = useCallback((profileId) => {
    const profileToEdit = patientProfiles.find(p => p.id === profileId);
    if (profileToEdit) {
      setEditingProfile(profileToEdit);
      setIsProfileModalOpen(true);
    }
  }, [patientProfiles]);

  const handleDeleteProfile = useCallback((profileId) => {
    const profileToDelete = patientProfiles.find(p => p.id === profileId);
    if (!profileToDelete) return;
    if (window.confirm(`Are you sure you want to delete the profile "${profileToDelete.name}"?`)) {
      setPatientProfiles(prev => prev.filter(p => p.id !== profileId));
    }
  }, [patientProfiles]);

  const handleSaveProfile = useCallback((savedProfile) => {
    setPatientProfiles(prev => {
      const exists = prev.some(p => p.id === savedProfile.id);
      if (exists) {
        return prev.map(p => p.id === savedProfile.id ? savedProfile : p);
      } else {
        return [...prev, { ...savedProfile, id: savedProfile.id || `p${Date.now()}` }]; // Ensure ID for new profiles
      }
    });
    setIsProfileModalOpen(false);
    setEditingProfile(null);
  }, []);

  const handleCloseProfileModal = useCallback(() => {
    setIsProfileModalOpen(false);
    setEditingProfile(null);
  }, []);

  const handleOpenCreateQuestionnaireModal = useCallback((type) => {
    setNewQuestionnaireType(type);
    setEditingQuestionnaire(null);
    setIsQuestionnaireModalOpen(true);
  }, []);

  const handleOpenEditQuestionnaireModal = useCallback((questionnaireId) => {
    const questionnaireToEdit = questionnaires.find(q => q.id === questionnaireId);
    if (questionnaireToEdit) {
      setEditingQuestionnaire(questionnaireToEdit);
      setIsQuestionnaireModalOpen(true);
    }
  }, [questionnaires]);

  const handleCloseQuestionnaireModal = useCallback(() => {
    setIsQuestionnaireModalOpen(false);
    setEditingQuestionnaire(null);
  }, []);

  const handleSaveQuestionnaire = useCallback((savedQuestionnaire) => {
    if (editingQuestionnaire) {
      setQuestionnaires(prev =>
        prev.map(q => (q.id === savedQuestionnaire.id ? savedQuestionnaire : q))
      );
    } else {
      setQuestionnaires(prev => [...prev, { ...savedQuestionnaire, id: savedQuestionnaire.id || `q${Date.now()}`, createdAt: new Date(), updatedAt: new Date() }]); // Ensure ID and dates for new
    }
    setIsQuestionnaireModalOpen(false);
    setEditingQuestionnaire(null);
  }, [editingQuestionnaire]);

  const handleDeleteQuestionnaire = useCallback((questionnaireId) => {
    if (window.confirm(`Are you sure you want to delete this questionnaire?`)) {
       setQuestionnaires(prev => prev.filter(q => q.id !== questionnaireId));
    }
  }, []);

  const handleSimulateQuestionnaire = useCallback((questionnaireId) => {
    const questionnaireToSimulate = questionnaires.find(q => q.id === questionnaireId);
    console.log("Simulate questionnaire:", questionnaireToSimulate);
    alert(`Simulate action triggered for "${questionnaireToSimulate?.title}". Check console.`);
  }, [questionnaires]);
  // --- End Handlers for Onboarding Forms & Modals ---


  // Handle App Step based on route and AI readiness
  useEffect(() => {
    if (appStep === 'error') return;
    if (isAiReady && appStep === 'initial') {
      // console.log("App.jsx: AI ready, app step is initial (consultation phase).");
    } else if (appStep === 'dashboard') {
      // console.log("App.jsx: App step is dashboard.");
    } else if (!isAiReady && GEMINI_API_KEY && appStep !== 'error') {
      // console.log("App.jsx: Waiting for AI initialization...");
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
    <> {/* Outer fragment to hold Routes and Modals as siblings */}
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
              <MainLayout
                dashboardData={currentDashboardData}
                genAI={genAI}
                transcriptionState={{
                  isConnecting: isConnectingTranscription,
                  isRecording: isManualRecording,
                  error: transcriptionError,
                  text: transcriptionText,
                }}
                transcriptionHandlers={{
                  onStart: handleStartTranscriptionSession,
                  onStop: handleStopAndSaveTranscription,
                }}
              />
            }
          >
            <Route index element={<SummaryDashboard />} />
            <Route path="events" element={<AllEventsView />} />
            <Route path="biomarkers" element={<AllBiomarkersView />} />
            <Route path="biomarkers/:biomarkerName" element={<BiomarkerDetailView />} />
            <Route path="query" element={<QueryView />} />
            <Route path="files" element={<FilesView />} />
            <Route path="transcriptions" element={<TranscriptionListView />} />
            <Route path="transcriptions/:transcriptionId" element={<TranscriptionDetailView />} />
            <Route path="clinic/*" element={
              <ClinicView
                questionnaires={questionnaires}
                // patientProfiles={patientProfiles}
              />
            }
            >
              {/* <Route index element={<ClinicDashboard />} /> */}
            </Route>
            <Route path="diet" element={<DietView />} />
            <Route path="diet/new" element={<RecipeForm mode="create" />} />
            <Route path="diet/:recipeId" element={<RecipeDetailView />} />
            <Route path="diet/:recipeId/edit" element={<RecipeForm mode="edit" />} />
            <Route path="patients" element={<PatientListView />} />
            <Route path="profile" element={<ClinicianProfileView />} />
            <Route path="onboarding-forms" element={
              <OnboardingFormsSection
                questionnaires={questionnaires}
                patientProfiles={patientProfiles}
                onCreateStrict={() => handleOpenCreateQuestionnaireModal('strict')}
                onCreateAI={() => handleOpenCreateQuestionnaireModal('ai')}
                onEdit={handleOpenEditQuestionnaireModal}
                onDelete={handleDeleteQuestionnaire}
                onSimulate={handleSimulateQuestionnaire}
              />}
            />
            <Route path="diet/plans/new" element={<DietPlanForm />} />
            <Route path="diet/plans/:planId" element={<DietPlanForm />} />
          </Route>
        )}

        {/* Route for MockDataLoader - needs to be a direct child of Routes */}
        <Route path="/load-mock" element={<MockDataLoader onLoadMock={handleLoadMockData} />} />
      </Routes>

      {/* Modals rendered at App level, controlled by App's state, sibling to Routes */}
      {appStep === 'dashboard' && (
        <>
          <QuestionnaireEditorModal
            isOpen={isQuestionnaireModalOpen}
            onClose={handleCloseQuestionnaireModal}
            onSave={handleSaveQuestionnaire}
            questionnaireToEdit={editingQuestionnaire}
            questionnaireType={newQuestionnaireType}
            onDelete={handleDeleteQuestionnaire}
            patientProfiles={patientProfiles}
            genAI={genAI}
            onAddProfile={handleAddProfile}
            onEditProfile={handleEditProfile}
            onDeleteProfile={handleDeleteProfile}
          />
          <PatientProfileEditorModal
            isOpen={isProfileModalOpen}
            onClose={handleCloseProfileModal}
            onSave={handleSaveProfile}
            profileToEdit={editingProfile}
          />
        </>
      )}
    </>
  );
}

export default App;
