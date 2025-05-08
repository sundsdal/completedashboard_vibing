import { useState, useCallback } from 'react';
import { GoogleGenerativeAI } from "@google/generative-ai";

// Helper function
const formatDate = (dateString) => {
  if (!dateString) return 'Date unknown';
  try {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return dateString;
  }
};

// --- Prompts ---
const ANALYSIS_PROMPT = `Analyze the provided file contents (sent as inline data). Extract the following information if present, and structure your response strictly as a JSON object with the specified keys. Use null or empty arrays/objects for missing information.
Keys:
- "bloodResults": Array of objects, each with "name", "type", "value", "unit", "referenceRange" (all strings or null).
- "keyFacts": Object with keys "age", "gender", "allergies" (array of strings), "vaccines" (array of strings), "previousSurgeries" (array of strings), "medications" (array of strings), "chronicConditions" (array of strings). All values should be strings or arrays of strings, or null.
- "medicalTimeline": Array of objects, each with "date" (string), "eventDescription" (string), and "eventType" (string, e.g., "Consultation", "Imaging", "Surgery", "Dental", "Medication Change", "Other").
...`; // Keep rest of prompt

const SELECTION_PROMPT = `Based on the consultation context (summary and main points) and the full lists provided below, select the most relevant items for a dashboard overview.
Consultation Context:
Summary: {singleLineSummary}
Main Points:
{mainPointsList}
Full Data Lists (with original indices):
Medical Timeline:
{medicalTimelineText}
Blood Results:
{bloodResultsText}
...`; // Keep rest of prompt
// --- End Prompts ---

// Hook now ONLY manages actions and loading states, receives data via arguments/props
export const useDashboardData = (genAI) => {
  // State related to the *actions* this hook performs
  const [analysisResult, setAnalysisResult] = useState(null); // Result of background analysis *action*
  const [analysisError, setAnalysisError] = useState(null);
  const [selectedEventIndices, setSelectedEventIndices] = useState([]); // Result of selection *action*
  const [selectedBiomarkerIndices, setSelectedBiomarkerIndices] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);

  // Function to perform background analysis of files
  const analyzeFilesInBackground = async (fileDataArray) => {
    if (!genAI || !fileDataArray || fileDataArray.length === 0) {
      // console.log("Background Analysis: Skipping (no AI or no files).");
      setIsAnalyzing(false);
      setAnalysisResult(null); // Ensure result is null if skipped
      return null; // Return null or indicate skip
    }

    // console.log("Background Analysis: Starting...");
    setIsAnalyzing(true); setAnalysisError(null); setAnalysisResult(null);
    let jsonResult = null;

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      // Map fileDataArray to the expected API structure
      const fileParts = fileDataArray.map(file => ({ inlineData: { mimeType: file.mimeType, data: file.data } }));
      const parts = [ { text: ANALYSIS_PROMPT }, ...fileParts ];
      const result = await model.generateContent({
          contents: [{ role: "user", parts }],
          generationConfig: { responseMimeType: "application/json" },
      });
      const response = result.response;
      jsonResult = JSON.parse(response.text());
      // console.log("Background Analysis: Success, result:", jsonResult);
      setAnalysisResult(jsonResult); // Store the result
    } catch (e) {
      console.error("Background Analysis: Error:", e);
      setAnalysisError(`Failed to analyze files: ${e.message}`);
      setAnalysisResult(null);
    } finally {
      // console.log("Background Analysis: Finished.");
      setIsAnalyzing(false);
    }
    return jsonResult; // Return the result (or null on error)
  };

  // Function to select relevant dashboard items
  const selectDashboardItems = async (summaryText, pointsList, timeline, results) => {
    if (!genAI || !summaryText) {
      // console.log("Selection: Skipping (no AI or context).");
      return { selectedEventIndices: [], selectedBiomarkerIndices: [] }; // Return empty selection
    }

    const safeTimeline = Array.isArray(timeline) ? timeline : [];
    const safeResults = Array.isArray(results) ? results : [];

    // console.log("Selection: Starting AI selection...");
    setIsSelecting(true);
    let currentSelection = { selectedEventIndices: [], selectedBiomarkerIndices: [] }; // Default

    const medicalTimelineText = safeTimeline.map((event, index) =>
      `${index}: ${event.eventDescription} (${event.eventType || 'N/A'}, ${formatDate(event.date)})`
    ).join('\n');
    const bloodResultsText = safeResults.map((result, index) =>
      `${index}: ${result.name} ${result.value || '-'} ${result.unit || ''} (Range: ${result.referenceRange || 'N/A'})`
    ).join('\n');

    let prompt = SELECTION_PROMPT
      .replace('{singleLineSummary}', summaryText)
      .replace('{mainPointsList}', pointsList.map(p => `- ${p}`).join('\n'))
      .replace('{medicalTimelineText}', medicalTimelineText || 'N/A')
      .replace('{bloodResultsText}', bloodResultsText || 'N/A');

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      });
      const response = result.response;
      const selectionJson = JSON.parse(response.text());
      // console.log("Selection: Success, result:", selectionJson);

      if (selectionJson && Array.isArray(selectionJson.selectedEventIndices) && Array.isArray(selectionJson.selectedBiomarkerIndices)) {
        currentSelection = selectionJson; // Store the valid selection
        setSelectedEventIndices(selectionJson.selectedEventIndices);
        setSelectedBiomarkerIndices(selectionJson.selectedBiomarkerIndices);
      } else {
        throw new Error("Invalid selection format received from AI.");
      }
    } catch (e) {
      console.error("Selection: Error selecting items:", e);
      // Fallback logic
      const fallbackEvents = safeTimeline.slice(0, 5).map((_, index) => index);
      const fallbackBiomarkers = safeResults.slice(0, 4).map((_, index) => index);
      setSelectedEventIndices(fallbackEvents);
      setSelectedBiomarkerIndices(fallbackBiomarkers);
      currentSelection = { selectedEventIndices: fallbackEvents, selectedBiomarkerIndices: fallbackBiomarkers };
      // Consider setting an error state specific to selection
    } finally {
      // console.log("Selection: Finished.");
      setIsSelecting(false);
    }
     return currentSelection; // Return the selection result
  };

  // Note: handleSummaryData is removed as App will now manage setting the summary text/points directly

  return {
    analysisResult, // Result of the analysis action
    analysisError,
    selectedEventIndices, // Result of the selection action
    selectedBiomarkerIndices,
    isAnalyzing, // Loading state for analysis action
    isSelecting, // Loading state for selection action
    analyzeFilesInBackground, // Expose action function
    selectDashboardItems,     // Expose action function
    // Removed state setters that are now managed by App
    // setAnalysisResult,
    // setSingleLineSummaryText,
    // setMainPointsList,
    // setSelectedEventIndices,
    // setSelectedBiomarkerIndices,
  };
};
