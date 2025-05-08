import React, { useState } from 'react'; // Import useState
import { Outlet, useLocation, useNavigate, useOutletContext } from 'react-router-dom'; // Import useNavigate and useOutletContext
import Sidebar from './Sidebar';
import Header from './Header';
// Removed useDashboardData import
import { useAnalysisQuery } from '../hooks/useAnalysisQuery';
import QueryBox from './QueryBox'; // Import the new query box component
// Import Components
import SummaryDashboard from './SummaryDashboard';
import AllEventsView from './AllEventsView';
import AllBiomarkersView from './AllBiomarkersView';
import DynamicDisplayView from './DynamicDisplayView'; // Component to render the plan
// Removed AnalysisPromptBar import

const MainLayout = ({
  dashboardData, // Receive dashboardData from App state via props
  genAI,
  transcriptionState, // Receive transcription state
  transcriptionHandlers, // Receive transcription handlers
}) => {
  const navigate = useNavigate(); // Get navigate function
  // Removed location state reading logic

  // Handle case where dashboardData prop is missing (e.g., direct access before flow completion)
  if (!dashboardData) {
    console.error("MainLayout: dashboardData prop is missing.");
    // DEFERRED TODO: Improve error handling for missing dashboardData. Consider redirecting to an error page or a more user-friendly startup sequence. Currently shows a basic error message.
    return <div className="p-4 text-red-700 bg-red-100">Error: Dashboard data is missing. Please start the flow again.</div>;
  }

  // Log the source if it exists within the data object
  // console.log(`MainLayout: Rendering dashboard with data from source: ${dashboardData.source || 'unknown'}`);

  // Initialize analysis query hook (used by AnalysisPromptBar)
  // Note: The results (displayPlan) might need to be handled differently now,
  // potentially navigating to a specific route or updating shared state.
  // For now, keep it simple for the prompt bar itself.
  // Instantiate useAnalysisQuery hook
  const {
    submitAnalysisQuery: submitAdHocQuery, // Rename to avoid conflict if dashboardData also has it
    displayPlan,
    analysisLoading: adHocAnalysisLoading, // Rename to avoid conflict
    analysisError: adHocAnalysisError,
    clearAnalysisResults: clearAdHocAnalysisResults,
    processingStatus
  } = useAnalysisQuery(genAI);

  // Local useAnalysisQuery hook removed. Functionality should rely on dashboardData or context from App.jsx
  // Child components like QueryView or InsightsBox might need to instantiate their own
  // useAnalysisQuery hook if they perform independent queries.

  // Destructure directly from dashboardData for clarity
  const {
    analysisResult, // This will serve as the basis for 'displayPlan'
    analysisResult: initialAnalysisResult, // Result from initial file processing
    isAnalysisLoading: initialIsAnalysisLoading, // Loading state from initial file processing
    analysisError: initialAnalysisError,     // Error state from initial file processing
    rawFilesData, // For context if needed by children
  } = dashboardData;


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
           {/* Pass dashboardData, genAI, and analysis state/handlers down via context */}
           <Outlet context={{
             dashboardData, // Contains initial load data (analysisResult, isAnalysisLoading, analysisError)
             genAI,
             // For ad-hoc queries via QueryBox/InsightsBox, handled by useAnalysisQuery in MainLayout
             displayPlan, // This is the displayPlan from useAnalysisQuery for QueryView
             analysisLoading: adHocAnalysisLoading,
             analysisError: adHocAnalysisError,
             submitAnalysisQuery: submitAdHocQuery,
             clearAnalysisResults: clearAdHocAnalysisResults,
             processingStatus
            }} />
       </main>
     </div>
     {/* Display potential errors from hooks */}
     {initialAnalysisError && <div className="p-4 text-red-600 bg-red-100 rounded m-4">Dashboard Data Error: {initialAnalysisError.message || initialAnalysisError}</div>}
     {adHocAnalysisError && <div className="p-4 text-orange-600 bg-orange-100 rounded m-4">Query Error: {adHocAnalysisError.message || adHocAnalysisError}</div>}
     {/* Render the QueryBox */}
     <QueryBox
       submitAnalysisQuery={submitAdHocQuery}
       analysisLoading={adHocAnalysisLoading}
     />
     {/* Removed direct rendering of DynamicDisplayView */}

     {/* Effect to navigate when analysisResult (acting as displayPlan) is ready */}
     {/* {React.useEffect(() => {
       // Navigate only if we have a result and are not already on the query page
       // Assuming analysisResult is an array or object that indicates a plan
       const hasDisplayableResult = analysisResult && (Array.isArray(analysisResult) ? analysisResult.length > 0 : typeof analysisResult === 'object' && Object.keys(analysisResult).length > 0);

       if (hasDisplayableResult && location.pathname !== '/query') {
         // console.log("MainLayout: Navigating to /query with new analysisResult (acting as displayPlan).");
         // navigate('/query'); // Intentionally commented out for debugging navigation issue
       }
     }, [analysisResult, navigate, location.pathname])} */}
   </div>
  );
};

export default MainLayout;

// Removed useEffect from outside the component scope
