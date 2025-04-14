import React, { useState, useEffect, useCallback } from 'react';
import DynamicDisplayView from './DynamicDisplayView';
// Removed internal useAnalysisQuery import
import { useOutletContext } from 'react-router-dom'; // Import useOutletContext
import { usePromptStore } from '../hooks/usePromptStore'; // Import prompt store hook
// import { useTranscriptionStore } from '../hooks/useTranscriptionStore'; // Transcription not needed here
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox'; // Import Checkbox
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from './ui/dialog';
import { TrashIcon, PencilIcon, PlayIcon, PlusIcon, PaperClipIcon, XCircleIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import ReactMarkdown from 'react-markdown';
import { v4 as uuidv4 } from 'uuid';

// --- PromptForm ---
// This form is used for saving/editing prompt names.
const PromptForm = ({ prompt, onSave, onCancel }) => {
  const [name, setName] = useState(prompt?.name || '');
  // Text is not edited here, only the name when saving
  const promptText = prompt?.promptText || ''; // Keep original text
  const isEditing = !!prompt?.id; // Check if it's an existing prompt being potentially renamed

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name) {
      alert('Please fill in Prompt Name.');
      return;
    }
    // Pass back the original ID (if editing) and text, along with the new/updated name
    onSave({ id: prompt?.id, name, author: "System", promptText });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="prompt-name">Prompt Name</Label>
        <Input id="prompt-name" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      {/* Display the prompt text for context, but don't allow editing it here */}
      {promptText && (
        <div>
          <Label>Prompt Text (read-only)</Label>
          <Textarea value={promptText} readOnly rows={4} className="bg-gray-100 cursor-not-allowed" />
        </div>
      )}
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        </DialogClose>
        <Button type="submit">{isEditing ? 'Update Name' : 'Save Prompt'}</Button>
      </DialogFooter>
    </form>
  );
};
// --- End PromptForm ---


const QueryView = () => {
  // --- Hooks ---
  // Get analysis state and handlers from MainLayout context
  const {
    displayPlan: results, // Rename to match existing usage
    analysisLoading: isLoading, // Rename to match existing usage
    analysisError: error, // Rename to match existing usage
    processingStatus,
    clearAnalysisResults,
    submitAnalysisQuery, // Get submit function from context
    // genAI, // Get genAI from context if needed locally (not currently used directly here)
    dashboardData // Get dashboardData from context
  } = useOutletContext();

  const { getPrompts, addPrompt, updatePrompt, deletePrompt } = usePromptStore();
  // const { selectedTranscription } = useTranscriptionStore(); // Not needed here

  // --- State ---
  const [prompts, setPrompts] = useState([]); // Saved prompts for this view
  const [freeFormPrompt, setFreeFormPrompt] = useState('');
  const [freeFormFiles, setFreeFormFiles] = useState([]); // State for user-attached files
  const [includeHealthRecord, setIncludeHealthRecord] = useState(false); // State for health record checkbox
  // Removed generatedOutput state, use 'results' directly for DynamicDisplayView
  const [isFormOpen, setIsFormOpen] = useState(false); // For the save/edit name dialog
  const [editingPrompt, setEditingPrompt] = useState(null); // Prompt being saved/edited name
  const [currentPromptName, setCurrentPromptName] = useState(''); // To display the name when editing

  // --- Effects ---
  useEffect(() => {
    setPrompts(getPrompts());
  }, [getPrompts]);

  // --- File Handling Logic ---
  const readFileAsBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({
        name: file.name,
        mimeType: file.type,
        data: reader.result.split(',')[1],
        id: uuidv4()
      });
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleFreeFormFileChange = async (event) => {
    const selectedFiles = Array.from(event.target.files);
    const processedFiles = await Promise.all(selectedFiles.map(readFileAsBase64));
    setFreeFormFiles(prevFiles => [...prevFiles, ...processedFiles]);
    event.target.value = null;
  };

  const removeFreeFormFile = (fileIdToRemove) => {
    setFreeFormFiles(prevFiles => prevFiles.filter(file => file.id !== fileIdToRemove));
  };

  // --- Prompt Management Logic ---
  const handleSavePrompt = (promptData) => {
    // promptData contains { id?, name, author, promptText }
    if (promptData.id) { // Updating name of existing prompt
      updatePrompt(promptData.id, promptData);
    } else { // Saving new prompt
      addPrompt({ ...promptData, id: uuidv4() });
    }
    setPrompts(getPrompts());
    setIsFormOpen(false);
    setEditingPrompt(null);
    // Set current name to reflect the saved name
    setCurrentPromptName(promptData.name);
  };

  const handleDeletePrompt = (id) => {
    if (window.confirm('Are you sure you want to delete this prompt?')) {
      deletePrompt(id);
      setPrompts(getPrompts());
      // If the deleted prompt was loaded, clear the form
      if (editingPrompt?.id === id) {
          setFreeFormPrompt('');
          setCurrentPromptName('');
          setEditingPrompt(null);
          setFreeFormFiles([]);
          setIncludeHealthRecord(false);
          clearAnalysisResults();
      }
    }
  };

  // Load prompt into the free-form area
  const loadSavedPrompt = (prompt) => {
    setEditingPrompt(prompt); // Keep track of the original prompt for saving/updating name
    setFreeFormPrompt(prompt.promptText);
    setCurrentPromptName(prompt.name);
    setFreeFormFiles([]); // Clear files when loading a saved prompt
    setIncludeHealthRecord(false); // Reset checkbox
    clearAnalysisResults(); // Clear previous results
    console.log(`Loaded saved prompt: "${prompt.name}"`);
  };

  // Open the save dialog, pre-filled with current free-form content
  const openSaveDialog = () => {
    if (!freeFormPrompt.trim()) {
        alert("Please enter some prompt text before saving.");
        return;
    }
    // Prepare data for PromptForm: use existing prompt if loaded, otherwise create new structure
    const promptDataForDialog = editingPrompt
        ? { ...editingPrompt, promptText: freeFormPrompt } // Pass existing ID, name, and current text
        : { name: '', promptText: freeFormPrompt }; // Pass empty name and current text for new prompt
    setEditingPrompt(promptDataForDialog); // Set this as the context for the dialog
    setIsFormOpen(true);
  };

  // --- Query Execution ---
  const handleRunQuery = useCallback(async () => {
    if (!freeFormPrompt.trim() && freeFormFiles.length === 0 && !includeHealthRecord) {
      alert("Please enter a prompt, attach files, or select 'Include Health Record'.");
      return;
    }

    clearAnalysisResults(); // Clear previous results

    const queryPayload = {
      prompt: freeFormPrompt,
      files: freeFormFiles, // Pass user-attached files directly
      includeHealthRecord: includeHealthRecord,
    };

    // Call the hook's submission function
    console.log("QueryView: Submitting analysis query via context with payload:", queryPayload);
    submitAnalysisQuery(queryPayload); // Call the submit function from context

  }, [freeFormPrompt, freeFormFiles, includeHealthRecord, submitAnalysisQuery, clearAnalysisResults]);


  return (
    // Removed outer padding and title, adjusted flex direction for single column
    <div className="flex flex-col h-full bg-gray-50">
      {/* Removed h1 title */}

      {/* Main Content Area - Now just the output */}
      <div className="flex-grow flex flex-col overflow-hidden p-4"> {/* Added padding here */}
        {/* Left Side: Prompt Input & Controls - REMOVED */}

        {/* Right Side: Now only the Output */}
        {/* Removed outer div and Saved Prompts Card */}

            {/* Output Display Area */}
            {/* Output Display Card - Make it take full width and height */}
            <Card className="flex-grow flex flex-col overflow-hidden w-full h-full">
                <CardHeader>
                    <CardTitle>Analysis Output</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow overflow-y-auto bg-gray-100 p-3 rounded">
                    {isLoading && (
                        <div>
                            <p className="text-sm text-gray-600">Generating analysis...</p>
                            {processingStatus && <p className="text-sm text-blue-600 mt-1">{processingStatus}</p>}
                        </div>
                    )}
                    {error && <p className="text-sm text-red-600">Error: {error}</p>}
                    {/* Render DynamicDisplayView if 'results' (displayPlan) exists and is valid */}
                    {!isLoading && !error && (!results || results.length === 0) && <p className="text-sm text-gray-500">Output will appear here after running a query.</p>}
                    {/* Render DynamicDisplayView using context state */}
                    {results && Array.isArray(results) && results.length > 0 && (
                         <DynamicDisplayView
                            displayPlan={results}
                            // query={freeFormPrompt} // Pass query if needed by DynamicDisplayView
                            onClose={clearAnalysisResults} // Use onClose prop as defined in MainLayout
                            isLoading={isLoading} // Pass loading state
                            error={error} // Pass error state
                            status={processingStatus} // Pass status
                            // Pass the actual data needed by DynamicDisplayView
                            analysisResult={dashboardData?.analysisResult} // <-- ADDED
                            acceptedFiles={dashboardData?.files} // <-- ADDED
                         />
                    )}
                    {/* Handle cases where results might not be a valid displayPlan array */}
                     {!isLoading && results && (!Array.isArray(results) || results.length === 0) && (
                        <div className="prose prose-sm max-w-none">
                            <p className="text-sm text-orange-600">Received unexpected analysis result format:</p>
                            <ReactMarkdown>{JSON.stringify(results, null, 2)}</ReactMarkdown>
                        </div>
                     )}
                </CardContent>
            </Card>
        {/* Removed closing div for right side */}
      </div>

      {/* Removed Prompt Saving Dialog */}
    </div>
  );
};

export default QueryView;