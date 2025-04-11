import React, { useState } from 'react'; // Import useState
import { ArrowLeftIcon } from '@heroicons/react/24/solid';
import AnalysisChartView from './AnalysisChartView';
import DocumentSearchResults from './DocumentSearchResults';
import PdfPreviewModal from './PdfPreviewModal'; // Import the modal
import { mockDashboardPatientData } from '../utils/mockDashboardData'; // Import mock data
// Import other potential result components here later

// Map component names from the display plan to actual React components
const componentMap = {
  AnalysisChart: AnalysisChartView,
  DocumentSearchResults: DocumentSearchResults,
  // Add other components here as needed
};

// Add analysisResult and acceptedFiles to the props destructuring
const DynamicDisplayView = ({ displayPlan, query, onBack, analysisResult, acceptedFiles }) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewFileUrl, setPreviewFileUrl] = useState(''); // Store URL now
  const [previewPage, setPreviewPage] = useState(1);

  const handleOpenPreview = (docName, pageNum) => {
    // Find the file URL from the acceptedFiles prop (passed down from dashboardData.files)
    const file = acceptedFiles?.find(f => f.name === docName);
    // Construct URL - assuming files are served from public root if no explicit URL
    const fileUrl = file?.url || `/${docName}`;
    console.log(`DynamicDisplayView: Opening preview for ${docName} at page ${pageNum} with URL: ${fileUrl}`);
    setPreviewFileUrl(fileUrl); // Store the URL
    setPreviewPage(pageNum);
    setIsPreviewOpen(true);
  };

  const handleClosePreview = () => {
    setIsPreviewOpen(false);
    setPreviewFileUrl(''); // Clear the URL
    setPreviewPage(1);
  };

  if (!displayPlan || !Array.isArray(displayPlan) || displayPlan.length === 0) {
    // Handle cases where the plan is empty or invalid (e.g., Gemini couldn't parse)
    return (
      <div className="p-6 h-full flex flex-col">
         <div className="flex items-center mb-4">
            <button
              onClick={onBack}
              className="p-2 rounded-full hover:bg-gray-200 transition-colors mr-3"
              aria-label="Go back"
            >
              <ArrowLeftIcon className="h-5 w-5 text-gray-700" />
            </button>
            <h2 className="text-xl font-semibold text-gray-800">Analysis Results</h2>
         </div>
         <div className="flex-grow flex items-center justify-center">
             <div className="text-center text-gray-500">
                <p>Could not determine the analysis to perform from your query:</p>
                <p className="mt-1 text-sm italic">"{query}"</p>
                <p className="mt-3 text-sm">Please try rephrasing your request.</p>
             </div>
         </div>
      </div>
    );
  }

  return (
    <div className="p-6 h-full flex flex-col space-y-4">
       <div className="flex items-center mb-0"> {/* Reduced bottom margin */}
         <button
           onClick={onBack}
           className="p-2 rounded-full hover:bg-gray-200 transition-colors mr-3"
           aria-label="Go back"
         >
           <ArrowLeftIcon className="h-5 w-5 text-gray-700" />
         </button>
         {/* Maybe make title dynamic later based on plan */}
         <h2 className="text-xl font-semibold text-gray-800">Analysis Results</h2>
       </div>

       {/* Iterate through the display plan and render components */}
       {displayPlan.map((item, index) => {
         const ComponentToRender = componentMap[item.component];
         if (!ComponentToRender) {
           console.warn(`Component "${item.component}" not found in componentMap.`);
           return <div key={index} className="text-red-500">Error: Unknown display component "{item.component}".</div>;
         }
         // Pass the specific params for this component
         // Note: AnalysisChartView expects dataSeries1/2 etc, DocumentSearchResults expects params.query
         // This might need refinement based on how data fetching is handled
         // Prepare props based on the component type
         let componentProps = {};
         if (item.component === 'AnalysisChart') {
             const params = item.params;
             const metric1Key = params.metric1;
             const metric2Key = params.metric2;
             const metric1Info = params.metric1Info;
             const metric2Info = params.metric2Info;

             let series1 = [];
             let series2 = [];

             // Add logging to inspect props just before filtering
             console.log("DynamicDisplayView: Received analysisResult:", JSON.stringify(analysisResult, null, 2));
             console.log("DynamicDisplayView: Received metric1Info:", JSON.stringify(metric1Info, null, 2));
             console.log("DynamicDisplayView: Received metric2Info:", JSON.stringify(metric2Info, null, 2));
             console.log("DynamicDisplayView: Filtering for metric1Key:", metric1Key);
             console.log("DynamicDisplayView: Filtering for metric2Key:", metric2Key);


             // Only require analysisResult and metric1Info; metric2Info is optional
             if (analysisResult && metric1Info) {
                 // Extract data for metric 1 based on its type
                 if (metric1Info.type === 'bloodTest' && Array.isArray(analysisResult.bloodResults)) {
                     series1 = analysisResult.bloodResults.filter(d => d.name === metric1Info.name) || [];
                 } else if (metric1Info.type === 'wearable' && Array.isArray(analysisResult.timeSeriesData)) {
                     series1 = analysisResult.timeSeriesData.filter(d => d.metricKey === metric1Key) || [];
                     console.log(`DynamicDisplayView: Filtered series1 (wearable ${metric1Key})`, series1);
                 }

                 // Extract data for metric 2 only if metric2Info exists
                 if (metric2Info) {
                     if (metric2Info.type === 'bloodTest' && Array.isArray(analysisResult.bloodResults)) {
                         series2 = analysisResult.bloodResults.filter(d => d.name === metric2Info.name) || [];
                         console.log(`DynamicDisplayView: Filtered series2 (bloodTest ${metric2Info.name})`, series2);
                     } else if (metric2Info.type === 'wearable' && Array.isArray(analysisResult.timeSeriesData)) {
                         series2 = analysisResult.timeSeriesData.filter(d => d.metricKey === metric2Key) || [];
                         console.log(`DynamicDisplayView: Filtered series2 (wearable ${metric2Key})`, series2);
                     }
                 } else {
                     series2 = []; // Ensure series2 is empty if metric2Info is null
                 }
             } else {
                 console.warn("Missing analysisResult or metricInfo for AnalysisChart", { analysisResult, metric1Info, metric2Info });
             }
 
             // --- START: Mock Data Substitution for B12 vs HRV ---
             const isB12vsHrv = (metric1Key === 'vitamin_b12' && metric2Key === 'hrv') || (metric1Key === 'hrv' && metric2Key === 'vitamin_b12');
 
             if (isB12vsHrv) {
                 console.log("DynamicDisplayView: Substituting mock data for B12 vs HRV chart.");
 
                 const mockB12Data = mockDashboardPatientData.analysisResult.bloodResults.filter(d => d.name === 'Vitamin B12') || [];
                 const mockHrvData = mockDashboardPatientData.analysisResult.timeSeriesData.filter(d => d.metricKey === 'hrv') || [];
 
                 if (metric1Key === 'vitamin_b12') {
                     series1 = mockB12Data;
                     series2 = mockHrvData;
                 } else { // metric1Key must be 'hrv'
                     series1 = mockHrvData;
                     series2 = mockB12Data;
                 }
                  console.log("DynamicDisplayView: Mock series1:", series1);
                  console.log("DynamicDisplayView: Mock series2:", series2);
             }
             // --- END: Mock Data Substitution ---
 
 
             componentProps = {
                 metric1Info,
                 metric2Info,
                 dataSeries1: series1,
                 dataSeries2: series2,
                 timeRange: params.timeRange, // Pass timeRange if needed by chart
             };

         } else if (item.component === 'DocumentSearchResults') {
             // Pass necessary props for DocumentSearchResults
             // DocumentSearchResults expects props nested under 'params'
             componentProps = {
                 params: {
                     query: item.params?.query,
                     findings: item.params?.findings // Pass the findings array
                 },
                 acceptedFiles: acceptedFiles, // Pass file context directly as it's not part of 'params'
                 onOpenPreview: handleOpenPreview, // Pass the handler function
             };
             // Removed Roo Debug Log
         } else {
             // Default pass-through for unknown components (or components needing full context)
             componentProps = {
                 ...item.params,
                 analysisResult: analysisResult,
                 acceptedFiles: acceptedFiles,
             };
         }

         return <ComponentToRender key={index} {...componentProps} />;
       })}

      {/* Render the modal */}
      <PdfPreviewModal
        isOpen={isPreviewOpen}
        onClose={handleClosePreview}
        pdfUrl={previewFileUrl} // Pass the URL
        initialPage={previewPage} // Pass the page number
      />
    </div>
  );
};

export default DynamicDisplayView;
