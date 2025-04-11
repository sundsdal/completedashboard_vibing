import React, { useState } from 'react'; // Import useState
import { Outlet, useLocation } from 'react-router-dom'; // Import Outlet and useLocation
import Sidebar from './Sidebar';
import Header from './Header';
// Removed useDashboardData import
import { useAnalysisQuery } from '../hooks/useAnalysisQuery';
// Import Components
import SummaryDashboard from './SummaryDashboard';
import AllEventsView from './AllEventsView';
import AllBiomarkersView from './AllBiomarkersView';
import DynamicDisplayView from './DynamicDisplayView';
// Removed AnalysisPromptBar import

const MainLayout = ({
  dashboardData, // Receive dashboardData from App state via props
  genAI,
  transcriptionState, // Receive transcription state
  transcriptionHandlers, // Receive transcription handlers
}) => {
  // Removed location state reading logic

  // Handle case where dashboardData prop is missing (e.g., direct access before flow completion)
  if (!dashboardData) {
    console.error("MainLayout: dashboardData prop is missing.");
    // TODO: Implement better handling - redirect or show a more user-friendly message
    return <div className="p-4 text-red-700 bg-red-100">Error: Dashboard data is missing. Please start the flow again.</div>;
  }

  // Log the source if it exists within the data object
  console.log(`MainLayout: Rendering dashboard with data from source: ${dashboardData.source || 'unknown'}`);

  // Initialize analysis query hook (used by AnalysisPromptBar)
  // Note: The results (displayPlan) might need to be handled differently now,
  // potentially navigating to a specific route or updating shared state.
  // For now, keep it simple for the prompt bar itself.
  // Removed state and hook usage related to the old AnalysisPromptBar
  // const [currentDisplayPlan, setCurrentDisplayPlan] = useState(null);
  // const [currentAnalysisQuery, setCurrentAnalysisQuery] = useState('');
  // const {
  //   analysisLoading,
  //   analysisError: queryError, // Keep queryError if needed for global display
  //   submitAnalysisQuery,
  // } = useAnalysisQuery(genAI);

  // Let's check if queryError is actually used elsewhere before keeping the hook just for it.
  // Line 117 uses queryError. We'll keep the hook for now just for that.
   const { analysisError: queryError, analysisLoading } = useAnalysisQuery(genAI); // Keep hook for error reporting

  // Removed handlers related to the old AnalysisPromptBar
  // const handleAnalysisQuerySubmitInternal = ...
  // const handleBackFromAnalysis = ...

  // Get current location to conditionally render elements
  const location = useLocation();
  const isClinicView = location.pathname === '/clinic' || location.pathname === '/patients';

  // Removed internal view state management and renderCurrentView function
  // Routing is now handled by react-router-dom and the <Outlet /> component
  return (
    <div className="flex h-screen bg-gray-100 font-sans relative">
       <Sidebar />
       <div className="flex-grow flex flex-col">
         {/* Pass confirmed demographics down to Header */}
         {/* Pass confirmed demographics from the state data */}
         <Header
           patientDemographics={dashboardData?.confirmedDemographics}
           isClinicView={isClinicView}
           // Pass transcription props down to Header
           transcriptionState={transcriptionState}
           transcriptionHandlers={transcriptionHandlers}
         />
         <main className="flex-grow p-6 overflow-auto"> {/* Removed pb-20 as prompt bar is gone */}
           {/* Always render the matched nested route component via Outlet */}
           {/* Pass dashboardData prop and genAI prop down via context */}
           <Outlet context={{ dashboardData, genAI }} />
        </main>
      </div>
      {/* Display potential errors from hooks */}
      {/* {analysisError && <div className="p-4 text-red-600 bg-red-100 rounded m-4">Dashboard Data Error: {analysisError}</div>} */}
      {queryError && <div className="p-4 text-red-600 bg-red-100 rounded m-4 fixed bottom-20 right-4 z-50">Analysis Query Error: {queryError}</div>}

      {/* AnalysisPromptBar removed */}
    </div>
  );
};

export default MainLayout;
