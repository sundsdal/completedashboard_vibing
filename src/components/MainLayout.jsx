import React, { useState } from 'react'; // Import useState
import { Outlet, useLocation, useNavigate, useOutletContext } from 'react-router-dom'; // Import useNavigate and useOutletContext
import Sidebar from './Sidebar';
import Header from './Header';
// Removed useDashboardData import
import { useAnalysisQuery } from '../hooks/useAnalysisQuery';
import InsightsBox from './InsightsBox'; // Import the insights component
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
   // Get the full analysis query hook state and functions
   const {
       submitAnalysisQuery,
       displayPlan,
       analysisLoading,
       analysisError: queryError, // Keep alias for now if used elsewhere
       processingStatus, // May be useful for display
       clearAnalysisResults // Needed to close the dynamic view
   } = useAnalysisQuery(genAI);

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
             dashboardData,
             genAI,
             displayPlan,
             analysisLoading,
             analysisError: queryError, // Pass the error state using the correct variable name
             processingStatus,
             clearAnalysisResults,
             submitAnalysisQuery // Pass submit down too, if QueryView needs to re-trigger
            }} />
        </main>
      </div>
      {/* Display potential errors from hooks */}
      {/* {analysisError && <div className="p-4 text-red-600 bg-red-100 rounded m-4">Dashboard Data Error: {analysisError}</div>} */}
      {/* Render the InsightsBox, passing necessary props */}
      <InsightsBox
        transcriptionText={transcriptionState?.text || ''}
        submitAnalysisQuery={submitAnalysisQuery}
        displayPlan={displayPlan}
        analysisLoading={analysisLoading}
        analysisError={queryError}
        genAI={genAI} // Pass genAI instance down
      />
      {/* Keep this error display for now? Or let InsightsBox handle it?
          If InsightsBox handles errors originating from transcript queries, this might be redundant.
          Let's comment it out for now.
      {queryError && <div className="p-4 text-red-600 bg-red-100 rounded m-4 fixed bottom-20 right-4 z-50">Analysis Query Error: {queryError?.message}</div>}
      */}
      {/* Render the QueryBox */}
      {/* QueryBox is always rendered */}
      <QueryBox
        submitAnalysisQuery={submitAnalysisQuery}
        analysisLoading={analysisLoading}
      />
      {/* Removed direct rendering of DynamicDisplayView */}

      {/* Effect to navigate when displayPlan is ready */}
      {React.useEffect(() => {
        // Navigate only if we have a plan and are not already on the query page
        if (displayPlan && displayPlan.length > 0 && location.pathname !== '/query') {
          console.log("MainLayout: Navigating to /query with new displayPlan.");
          navigate('/query');
          // Note: We don't pass state via navigate anymore, using context instead.
        }
      }, [displayPlan, navigate, location.pathname])}
    </div>
  );
};

export default MainLayout;

// Removed useEffect from outside the component scope
