import { useState } from 'react';
import { GoogleGenerativeAI } from "@google/generative-ai";

// Define available metrics and prompt outside the hook
const AVAILABLE_METRICS = {
    hemoglobin: { name: 'Hemoglobin', unit: 'g/dL', type: 'bloodTest' },
    hba1c: { name: 'HbA1c', unit: '%', type: 'bloodTest' },
    vitamin_b12: { name: 'Vitamin B12', unit: 'pg/mL', type: 'bloodTest' },
    vitamin_d3: { name: 'Vitamin D3', unit: 'ng/mL', type: 'bloodTest' },
    wbc: { name: 'WBC', unit: 'x10^9/L', type: 'bloodTest' },
    ferritin: { name: 'Ferritin', unit: 'ng/mL', type: 'bloodTest' },
    heart_rate: { name: 'Heart Rate', unit: 'bpm', type: 'wearable' },
    blood_pressure_systolic: { name: 'BP Systolic', unit: 'mmHg', type: 'wearable' },
    blood_pressure_diastolic: { name: 'BP Diastolic', unit: 'mmHg', type: 'wearable' },
    sleep_hours: { name: 'Sleep Hours', unit: 'hrs', type: 'wearable' },
    hrv: { name: 'HRV', unit: 'ms', type: 'wearable' },
    step_count: { name: 'Step Count', unit: 'steps', type: 'wearable' },
};
const METRIC_LIST_STRING = Object.entries(AVAILABLE_METRICS)
    .map(([key, { name, type }]) => `- ${key} (${name}, type: ${type})`)
    .join('\n');

const DISPLAY_PLAN_PROMPT = `Analyze the user's query to determine the tasks they want to perform. The query might involve comparing metrics, searching documents, or both. Document content (PDFs) will be provided as inline data alongside this prompt.

Available comparison metrics:
${METRIC_LIST_STRING}

Input Documents Provided:
{PROVIDED_FILENAMES_LIST}

Identify the distinct tasks requested based on the User Query and the content of the Input Documents Provided (sent as inline data). For each task, determine the component needed and its parameters.

Return the result ONLY as a JSON object with a single key "displayPlan", which is an array of task objects.
Each task object should have:
- "component": A string, either "AnalysisChart" or "DocumentSearchResults".
- "params": An object containing the necessary parameters for that component.
    - For "AnalysisChart": { "metric1": "metric_key", "metric2": "metric_key", "timeRange": "range_string" } (Use keys from the metric list, default timeRange to "full_history" if unspecified).
    - For "DocumentSearchResults": { "query": "original_search_phrase", "findings": [ { "title": "...", "summary": "...", "source": "filename.pdf", "pageNumber": <page_number> } ] }
        - IMPORTANT: When generating findings for "DocumentSearchResults", analyze the provided inline document data.
        - Extract the core search phrase for the "query" field.
        - For each finding, provide a concise "summary", the accurate "pageNumber", and the "source" filename.
        - CRITICAL: For **each individual finding**, determine which specific document from the 'Input Documents Provided' list the finding's text originates from. The "source" filename in the finding **must** exactly match the name of that specific input document. Do **not** assign all findings to the same source unless they truly all come from that single document. Do **not** use filenames found within the document text itself for the 'source' field.

Example 1: "compare hrv and hemoglobin over the last year"
Output:
{
  "displayPlan": [
    {
      "component": "AnalysisChart",
      "params": { "metric1": "hrv", "metric2": "hemoglobin", "timeRange": "last_1_year" }
    }
  ]
}

Example 2: "any mention of injuries?"
Output:
{
  "displayPlan": [
    {
      "component": "DocumentSearchResults",
      "params": {
        "query": "mention of injuries",
        "findings": [
          {
            "title": "Headache Report",
            "summary": "Patient reports occasional tension headaches...",
            "source": "journal.pdf",
            "pageNumber": 2
          }
        ]
      }
    }
  ]
}

Example 3: "show me ferritin vs wbc and look for notes about diet"
Output:
{
  "displayPlan": [
    {
      "component": "AnalysisChart",
      "params": { "metric1": "ferritin", "metric2": "wbc", "timeRange": "full_history" }
    },
    {
      "component": "DocumentSearchResults",
      "params": {
         "query": "notes about diet",
         "findings": [ /* ... findings array ... */ ]
       }
    }
  ]
}

User Query: "{USER_QUERY}"

`;


// Placeholder function - replace with actual implementation
// Should return Promise<Array<{name: string, mimeType: string, data: string}>>
// Consider using the centralized `readFileAsBase64` from `src/lib/utils.js` if applicable for future implementation.
const fetchPatientHealthRecordFiles = async () => {
    console.warn("fetchPatientHealthRecordFiles is a placeholder and needs implementation.");
    // Example: Fetch from an API or another store
    // Simulating fetching two PDF files already loaded in the project
    // In a real app, this would involve actual file fetching/reading
    try {
        // This is NOT a robust way to get file data - just for demonstration
        const journalResponse = await fetch('/journal.pdf');
        const labResponse = await fetch('/lab.pdf');
        if (!journalResponse.ok || !labResponse.ok) throw new Error("Failed to fetch mock PDFs");

        const journalBlob = await journalResponse.blob();
        const labBlob = await labResponse.blob();

        // This internal readFile is similar to the centralized `readFileAsBase64` in `src/lib/utils.js`.
        // If this function were to be fully implemented, it should prefer using the centralized utility.
        const readFile = (fileBlob, fileName) => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve({
                    name: fileName,
                    mimeType: fileBlob.type,
                    data: reader.result.split(',')[1] // Base64 data
                });
                reader.onerror = reject;
                reader.readAsDataURL(fileBlob);
            });
        };

        const journalData = await readFile(journalBlob, 'journal.pdf');
        const labData = await readFile(labBlob, 'lab.pdf');

        return [journalData, labData];
    } catch (error) {
        console.error("Error in placeholder fetchPatientHealthRecordFiles:", error);
        return [];
    }
};


export const useAnalysisQuery = (genAI) => {
  const [analysisQuery, setAnalysisQuery] = useState(''); // Stores the text part of the query
  const [displayPlan, setDisplayPlan] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState(null);
  const [processingStatus, setProcessingStatus] = useState(null);

  // Modified to accept the payload object
  const submitAnalysisQuery = async (payload) => {
    const { prompt, files: userFiles = [], includeHealthRecord = false } = payload;
    // console.log('[useAnalysisQuery] submitAnalysisQuery called with payload:', payload); // <-- ADDED LOG

    if (!genAI) {
      console.error('[useAnalysisQuery] AI Service not available.'); // <-- ADDED LOG
      setAnalysisError("AI Service not available for query analysis.");
      setAnalysisLoading(false);
      setDisplayPlan([]);
      return [];
    }

    setAnalysisLoading(true);
    setAnalysisError(null);
    setAnalysisQuery(prompt); // Store the text prompt
    setDisplayPlan(null);
    setProcessingStatus('Starting analysis...');
    let planData = null;
    let allFilesToProcess = [...userFiles]; // Start with user-provided files

    // --- Step 0: Fetch Health Record Files (if requested) ---
    if (includeHealthRecord) {
        setProcessingStatus('Fetching health records...');
        try {
            const healthRecordFiles = await fetchPatientHealthRecordFiles();
            // Add health record files, avoiding duplicates based on name
            const userFileNames = new Set(userFiles.map(f => f.name));
            const uniqueHealthRecordFiles = healthRecordFiles.filter(hrf => !userFileNames.has(hrf.name));
            allFilesToProcess.push(...uniqueHealthRecordFiles);
            // console.log(`Added ${uniqueHealthRecordFiles.length} unique health record files.`);
        } catch (error) {
            console.error("Failed to fetch health record files:", error);
            setAnalysisError("Failed to fetch health record files. Proceeding without them.");
            // Continue without health record files
        }
    }
    // console.log("Total files to process:", allFilesToProcess.map(f => f.name));

    // --- Step 1: Initial Planning Call (Identify Tasks) ---
    let initialPlanData = null;
    try {
      setProcessingStatus('Planning analysis steps...');
      // console.log(`Getting initial plan for prompt: "${prompt}"`);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Using 1.5 flash

      // Construct list of filenames being provided
      const providedFilenames = allFilesToProcess.length > 0
          ? allFilesToProcess.map(f => `- ${f.name} (${f.mimeType})`).join('\n')
          : 'None';

      // Updated planning prompt to include filenames and use the user's text prompt
      const planningPrompt = `Analyze the user's prompt to determine the tasks they want to perform (comparing metrics, searching documents, or both).

Available comparison metrics:
${METRIC_LIST_STRING}

Input Documents Provided:
${providedFilenames}

Identify the distinct tasks requested based *only* on the User Prompt below. Do not analyze document content at this stage. For each task, determine the component needed and its parameters.

Return the result ONLY as a JSON object with a single key "displayPlan", which is an array of task objects.
Each task object should have:
- "component": A string, either "AnalysisChart" or "DocumentSearchResults".
- "params": An object containing the necessary parameters for that component.
    - For "AnalysisChart": { "metric1": "metric_key", "metric2": "metric_key", "timeRange": "range_string" } (Use keys from the metric list, default timeRange to "full_history" if unspecified).
    - For "DocumentSearchResults": { "query": "original_search_phrase" } // Only need the search phrase at this stage.

User Prompt: "${prompt}"
`;

      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: planningPrompt }] }], // Send only planning prompt
        generationConfig: { responseMimeType: "application/json" },
      });
      const response = result.response;
      initialPlanData = JSON.parse(response.text());
      // console.log("[useAnalysisQuery] Received Initial Planning structure:", initialPlanData); // <-- MODIFIED LOG

    } catch (e) {
      console.error("Error getting initial planning:", e);
      setAnalysisError(`Failed to analyze query structure: ${e.message}`);
      setProcessingStatus(null); // Clear status on error
      setDisplayPlan([]);
      setAnalysisLoading(false);
      return [];
    }

    // --- Step 2: Execute Per-Document Search (if needed) ---
    let finalPlanData = initialPlanData;
    const searchTaskIndex = finalPlanData?.displayPlan?.findIndex(task => task.component === 'DocumentSearchResults');

    if (searchTaskIndex !== -1 && allFilesToProcess.length > 0) {
      const searchParams = finalPlanData.displayPlan[searchTaskIndex].params;
      const searchQuery = searchParams?.query;

      if (searchQuery) {
        // console.log(`Executing per-document search for query: "${searchQuery}"`);
        const allFindings = [];
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Re-use or get model again

        // Define the simplified search prompt
        const singleDocSearchPromptTemplate = `Analyze the provided document content (sent as inline data) to find mentions relevant to the following query: "{SEARCH_QUERY}"

Return the result ONLY as a JSON object with a single key "findings", which is an array of finding objects.
Each finding object should have:
- "summary": A concise summary or quote of the relevant text found.
- "pageNumber": The page number within the document where the finding occurred.

If no relevant mentions are found, return an empty "findings" array.

Search Query: "{SEARCH_QUERY}"
`;
setProcessingStatus('Analyzing documents...'); // Set initial status
for (const file of allFilesToProcess) { // Use the combined list of files
  const fileName = file.name || 'unknown_file';
  setProcessingStatus(`Searching in file: ${fileName}...`); // Update status per file
  // console.log(`Searching in file: ${fileName}`); // Replaced console.log with status update
  try {
            const searchPrompt = singleDocSearchPromptTemplate.replaceAll('{SEARCH_QUERY}', searchQuery);
            const searchParts = [
              { text: searchPrompt },
              { inlineData: { mimeType: file.mimeType, data: file.data } }
            ];

            const searchResult = await model.generateContent({
              contents: [{ role: "user", parts: searchParts }],
              generationConfig: { responseMimeType: "application/json" },
            });
            const searchResponse = searchResult.response;
            const searchData = JSON.parse(searchResponse.text());

            if (searchData && Array.isArray(searchData.findings)) {
              // Add the source filename to each finding from this document
              const findingsWithSource = searchData.findings.map(finding => ({
                ...finding,
                source: fileName // Add the correct source
              }));
              allFindings.push(...findingsWithSource);
              // console.log(`Found ${findingsWithSource.length} findings in ${fileName}`);
            }
          } catch (e) {
            console.error(`Error searching in file ${fileName}:`, e);
            // Optionally add an error indicator or skip this file's results
          }
        }
        setProcessingStatus(null); // Clear status after loop completes
        // Update the display plan with aggregated findings
        finalPlanData.displayPlan[searchTaskIndex].params.findings = allFindings;
        // console.log("[useAnalysisQuery] Aggregated all findings:", allFindings); // <-- MODIFIED LOG
      } else {
        // console.log("[useAnalysisQuery] Document search needed but no search query found in initial plan."); // <-- ADDED LOG
      }
    } else {
       // console.log("[useAnalysisQuery] Document search not required or no files to search."); // <-- ADDED LOG
    }

    // --- Step 3: Process Final Plan (Add Metric Info, etc.) ---
    try {
        if (finalPlanData && Array.isArray(finalPlanData.displayPlan)) {
            finalPlanData.displayPlan = finalPlanData.displayPlan
                .map(item => {
                    if (item.component === 'AnalysisChart' && item.params) {
                        const metric1Key = item.params.metric1;
                        const metric2Key = item.params.metric2;

                        if (!metric1Key || !metric2Key) {
                            console.error("Gemini plan missing metric keys for AnalysisChart:", item.params);
                            return null;
                        }
                        const metric1Info = AVAILABLE_METRICS[metric1Key];
                        const metric2Info = AVAILABLE_METRICS[metric2Key];

                        if (!metric1Info) { // Only metric1 is strictly required now
                            console.warn(`Invalid primary metric key received from AI for AnalysisChart: '${metric1Key}'. Discarding chart.`, item.params);
                            return null;
                        }
                        // Check if keys are the same OR metric2 is invalid/missing
                        if (metric1Key === metric2Key || !metric2Info) {
                             // Single metric case: return only metric1Info, set metric2Info to null
                            return { ...item, params: { ...item.params, metric1Info, metric2Info: null } };
                        } else {
                            // Dual metric case: return both
                            return { ...item, params: { ...item.params, metric1Info, metric2Info } };
                        }
                    }
                    return item; // Keep other items (like DocumentSearchResults with aggregated findings)
                })
                .filter(item => item !== null);
        }
    } catch (e) {
        console.error("Error processing final plan:", e);
        setAnalysisError(`Failed to process analysis results: ${e.message}`);
        setProcessingStatus(null); // Clear status on error
        // Don't clear plan here, might still have partial results
    } finally {
        setProcessingStatus(null); // Ensure status is cleared even if processing fails
        setAnalysisLoading(false);
    }

    // --- Step 4: Set Final State ---
    if (!finalPlanData || !Array.isArray(finalPlanData.displayPlan) || finalPlanData.displayPlan.length === 0) {
        // console.log("[useAnalysisQuery] No valid display plan generated after all steps. Setting empty array."); // <-- MODIFIED LOG
        setDisplayPlan([]);
        return [];
    } else {
        // console.log("[useAnalysisQuery] Setting final displayPlan:", finalPlanData.displayPlan); // <-- ADDED LOG
        setDisplayPlan(finalPlanData.displayPlan);
        return finalPlanData.displayPlan;
    }
  };

  // Function to clear results, error, and status
  const clearAnalysisResults = () => {
    setDisplayPlan(null);
    setAnalysisError(null);
    setProcessingStatus(null);
    // Optionally clear the analysisQuery (text prompt) as well, or keep it
    // setAnalysisQuery('');
  };

  return {
    analysisQuery, // The text part of the last submitted query
    displayPlan,   // The array of components/params to render
    analysisLoading,
    analysisError,
    processingStatus,
    submitAnalysisQuery, // The function to trigger the analysis
    clearAnalysisResults, // Function to clear the state
  };
};
