import React, { useState, useEffect, useCallback, useRef } from 'react'; // Import useRef

import AnalysisChartView from './AnalysisChartView';
import DocumentSearchResults from './DocumentSearchResults'; // Import the actual component

// Placeholders removed
// const CompactDocumentSearchResults = ({ params }) => ( ... placeholder removed ... );

// TODO: Define props based on where useAnalysisQuery is managed (Context or passed down)
// Expected props:
// - transcriptionText: string
// - submitAnalysisQuery: function
// - displayPlan: array | null
// - analysisLoading: boolean
// - analysisError: object | null
// - genAI: GoogleGenerativeAI instance
export const InsightsBox = ({
  transcriptionText = '',
  submitAnalysisQuery,
  displayPlan,
  analysisLoading,
  analysisError,
  genAI, // Add genAI prop
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [previousExtractedQuery, setPreviousExtractedQuery] = useState(null); // Store the last query submitted
  const [currentDisplayPlan, setCurrentDisplayPlan] = useState(null); // Store the plan that made the box visible
  const [isProcessingTranscript, setIsProcessingTranscript] = useState(false); // Prevent overlapping Gemini calls
  const previousTranscriptRef = useRef(''); // Store previously processed text
  const autoHideTimeoutRef = useRef(null); // Ref for the auto-hide timeout ID

  // --- Constants ---
  const POLLING_INTERVAL_MS = 15000; // Check every 15 seconds
  const TRANSCRIPT_SEGMENT_CHARS = 500; // Analyze the last 500 characters

  // --- Gemini Query Extraction Prompt ---
  const getQueryExtractionPrompt = (transcriptSegment, lastQuery) => {
    // Basic prompt, can be refined
    return `Analyze the following recent transcript segment. Identify if there's a clear, actionable query related to patient health data (metrics, conditions, document search).
Consider the previous query focus: "${lastQuery || 'None'}".

Transcript Segment:
---
${transcriptSegment}
---

Tasks:
1. Extract the main actionable query if present.
2. Determine if this query represents a significant change in topic from the previous focus ("${lastQuery || 'None'}").
3. Determine if answering this query likely requires searching through patient documents.

Return ONLY a JSON object with the following structure:
{
  "extractedQuery": "The extracted query text, or null if none found",
  "topicChanged": boolean (true if the query is new or different from the last query, false otherwise),
  "requiresDocumentSearch": boolean (true if document search is likely needed)
}`;
  };


  // --- Polling and Query Extraction Logic ---
  useEffect(() => {
    if (!genAI) {
        console.warn("InsightsBox: genAI instance not available.");
        return;
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); // Use specified model

    const processTranscript = async () => {
      if (isProcessingTranscript) return; // Don't run if already processing

      const currentSegment = transcriptionText.slice(-TRANSCRIPT_SEGMENT_CHARS);

      // Avoid processing if text hasn't changed significantly
      if (currentSegment === previousTranscriptRef.current || currentSegment.trim() === '') {
        return;
      }

      setIsProcessingTranscript(true);
      previousTranscriptRef.current = currentSegment; // Update ref immediately

      console.log("InsightsBox: Analyzing transcript segment...");
      try {
        const prompt = getQueryExtractionPrompt(currentSegment, previousExtractedQuery);
        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
        });
        const response = result.response;
        const analysis = JSON.parse(response.text());

        console.log("InsightsBox: Gemini Analysis Result:", analysis);

        if (analysis.extractedQuery && analysis.topicChanged) {
          console.log(`InsightsBox: New/changed query found: "${analysis.extractedQuery}". Triggering analysis.`);
          setPreviousExtractedQuery(analysis.extractedQuery); // Update the last query state
          // Call submitAnalysisQuery (passed as prop)
          submitAnalysisQuery({
            prompt: analysis.extractedQuery,
            includeHealthRecord: analysis.requiresDocumentSearch,
            origin: 'transcript' // Add origin flag
          });
          // Visibility is handled by the other useEffect watching analysisLoading/displayPlan
        } else {
            console.log("InsightsBox: No new/changed query detected in segment.");
        }

      } catch (error) {
        console.error("InsightsBox: Error during Gemini query extraction:", error);
        // Optionally show a temporary error in the box?
      } finally {
        setIsProcessingTranscript(false);
      }
    };

    const intervalId = setInterval(processTranscript, POLLING_INTERVAL_MS);

    return () => clearInterval(intervalId); // Cleanup interval

  }, [genAI, transcriptionText, submitAnalysisQuery, isProcessingTranscript, previousExtractedQuery]); // Dependencies

  // --- Visibility Logic based on Analysis State ---
  useEffect(() => {
    // Show box if loading starts OR if a new display plan arrives
    // TODO: Add origin tracking from useAnalysisQuery if implemented,
    // otherwise this box might show results from manual queries too.
    // For now, assume any loading/plan makes it visible.

    if (analysisLoading) {
      console.log("InsightsBox: Analysis loading, ensuring visibility.");
      setIsVisible(true);
      // Keep existing plan visible while loading new one
    } else if (displayPlan && displayPlan !== currentDisplayPlan) {
      // New plan arrived, and we are not loading anymore
      console.log("InsightsBox: New display plan received, ensuring visibility.", displayPlan);
      setCurrentDisplayPlan(displayPlan); // Store the new plan
      setIsVisible(true);

      // Clear any existing auto-hide timeout
      if (autoHideTimeoutRef.current) {
        clearTimeout(autoHideTimeoutRef.current);
      }

      // Set a new timeout to auto-hide after a delay (e.g., 30 seconds)
      const AUTO_HIDE_DELAY_MS = 30000; // 30 seconds
      console.log(`InsightsBox: Setting auto-hide timer for ${AUTO_HIDE_DELAY_MS}ms`);
      autoHideTimeoutRef.current = setTimeout(() => {
        console.log("InsightsBox: Auto-hiding due to inactivity.");
        setIsVisible(false);
        setCurrentDisplayPlan(null); // Clear plan when auto-hiding
        autoHideTimeoutRef.current = null;
      }, AUTO_HIDE_DELAY_MS);
    } else if (!analysisLoading && !displayPlan && currentDisplayPlan) {
      // Loading finished, no new plan, but we previously had one.
      // This might mean the query yielded no results. Keep showing the box
      // until timeout or manual close, or clear it? Let's clear for now.
      console.log("InsightsBox: Analysis finished with no results, clearing display.");
      setCurrentDisplayPlan(null);
      // Decide if the box should hide immediately or wait for timeout/close
      // setIsVisible(false);
    }

  }, [analysisLoading, displayPlan, currentDisplayPlan, isVisible]);


  // --- Hiding Logic (Placeholders) ---
  const handleClose = useCallback(() => {
    console.log("InsightsBox: Closing manually.");
    setIsVisible(false);
    setCurrentDisplayPlan(null); // Clear plan when closed manually
    // Clear the auto-hide timeout if the user closes manually
    if (autoHideTimeoutRef.current) {
      clearTimeout(autoHideTimeoutRef.current);
      autoHideTimeoutRef.current = null;
      console.log("InsightsBox: Cleared auto-hide timer on manual close.");
    }
  }, []);

  // Cleanup timeout on component unmount
  useEffect(() => {
    return () => {
      if (autoHideTimeoutRef.current) {
        clearTimeout(autoHideTimeoutRef.current);
      }
    };
  }, []);

  // --- Rendering ---
  if (!isVisible) {
    return null; // Don't render anything if not visible
  }

  return (
    <div
      className="fixed bottom-5 right-5 w-80 max-h-96 bg-white border border-gray-300 rounded-lg shadow-xl z-50 flex flex-col overflow-hidden"
      style={{ display: isVisible ? 'flex' : 'none' }} // Control visibility
    >
      {/* Header */}
      <div className="flex justify-between items-center p-2 bg-gray-100 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-700">Live Insights</h3>
        <button
          onClick={handleClose}
          className="text-gray-500 hover:text-gray-800 text-xl font-bold"
          aria-label="Close Insights Box"
        >
          &times; {/* Close button */}
        </button>
      </div>

      {/* Content Area */}
      <div className="p-3 overflow-y-auto space-y-2">
        {analysisLoading && (
          <div className="text-center text-sm text-gray-500 py-4">Loading insights...</div>
        )}
        {analysisError && !analysisLoading && (
          <div className="text-center text-sm text-red-600 bg-red-50 p-2 rounded">
            Error: {analysisError.message || 'Failed to get insights.'}
          </div>
        )}
        {!analysisLoading && currentDisplayPlan && currentDisplayPlan.length > 0 && (
          currentDisplayPlan.map((item, index) => {
            if (item.component === 'AnalysisChart') {
              // Use the actual AnalysisChartView with size="compact"
              // Need to pass the correct data props (dataSeries1, dataSeries2, etc.)
              // This requires fetching/preparing the data based on item.params
              // For now, just pass params, but this needs data fetching integration later
              // TODO: Integrate actual data fetching based on item.params before rendering
              return <AnalysisChartView key={index} {...item.params} size="compact" />;
            }
            if (item.component === 'DocumentSearchResults') {
              // Use the actual DocumentSearchResults with size="compact"
              // TODO: Need to pass the onOpenPreview prop if we want click functionality,
              // but compact view currently disables it. Decide if needed.
              return <DocumentSearchResults key={index} params={item.params} size="compact" />;
            }
            return null;
          })
        )}
         {!analysisLoading && currentDisplayPlan && currentDisplayPlan.length === 0 && (
             <div className="text-center text-sm text-gray-500 py-4">No specific insights found for the latest topic.</div>
         )}
      </div>
    </div>
  );
};

export default InsightsBox;