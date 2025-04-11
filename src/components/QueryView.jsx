import React, { useState, useEffect, useCallback } from 'react';
import DynamicDisplayView from './DynamicDisplayView';
import { useAnalysisQuery } from '../hooks/useAnalysisQuery';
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
  const {
    submitAnalysisQuery,
    analysisLoading: isLoading,
    displayPlan: results, // This is the structured display plan
    analysisError: error,
    processingStatus,
    clearAnalysisResults,
  } = useAnalysisQuery(); // Note: genAI instance should be passed if needed, assuming it's handled globally or via context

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
    console.log("QueryView: Submitting analysis query with payload:", queryPayload);
    submitAnalysisQuery(queryPayload); // useAnalysisQuery handles adding health records if needed

  }, [freeFormPrompt, freeFormFiles, includeHealthRecord, submitAnalysisQuery, clearAnalysisResults]);


  return (
    <div className="flex flex-col h-full p-4 space-y-4 bg-gray-50">
      <h1 className="text-xl font-semibold text-gray-800">AI Analysis Query</h1>

      {/* Main Content Area (Input + Output) */}
      <div className="flex-grow flex flex-col md:flex-row gap-4 overflow-hidden">

        {/* Left Side: Prompt Input & Controls */}
        <Card className="w-full md:w-1/2 flex flex-col">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>{currentPromptName ? `Editing: ${currentPromptName}` : 'Compose Query'}</CardTitle>
              {/* Save Button */}
              <Button variant="outline" size="sm" onClick={openSaveDialog} disabled={!freeFormPrompt.trim()}>
                  <ArrowDownTrayIcon className="h-4 w-4 mr-1" /> Save Prompt
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col space-y-4 overflow-y-auto">
            {/* Free-form Prompt Textarea */}
            <div className="flex-grow flex flex-col">
              <Label htmlFor="freeform-prompt" className="mb-1">Prompt Text</Label>
              <Textarea
                id="freeform-prompt"
                placeholder="Enter your analysis prompt here (e.g., 'compare hrv and steps', 'search documents for mentions of fatigue')..."
                value={freeFormPrompt}
                onChange={(e) => {
                    setFreeFormPrompt(e.target.value);
                    // If user modifies text of a loaded prompt, clear the name/editing context
                    if (editingPrompt && e.target.value !== editingPrompt.promptText) {
                        setCurrentPromptName('');
                        setEditingPrompt(null); // No longer editing the loaded prompt's name/text association
                    }
                }}
                className="flex-grow resize-none"
              />
            </div>

            {/* File Input and Display Area */}
            <div>
              <Label htmlFor="freeform-file-input" className="flex items-center cursor-pointer text-sm text-blue-600 hover:text-blue-800 mb-1">
                <PaperClipIcon className="h-4 w-4 mr-1" /> Attach Files (PDF, Image, Text, etc.)
              </Label>
              <Input
                id="freeform-file-input"
                type="file"
                multiple
                className="hidden"
                onChange={handleFreeFormFileChange}
                accept=".pdf,image/*,.txt,.md,.csv,.json,.xml,.html,.css,.js,audio/*,video/*"
              />
              {freeFormFiles.length > 0 && (
                <div className="mt-1 space-x-1 space-y-1">
                  {freeFormFiles.map((file) => (
                    <Badge key={file.id} variant="secondary" className="relative group pr-6">
                      {file.name}
                      <button
                        onClick={() => removeFreeFormFile(file.id)}
                        className="absolute top-0 right-0 p-0.5 text-gray-500 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove file"
                      >
                        <XCircleIcon className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Include Health Record Checkbox */}
            <div className="flex items-center space-x-2 pt-2">
              <Checkbox
                id="include-health-record"
                checked={includeHealthRecord}
                onCheckedChange={setIncludeHealthRecord}
              />
              <Label htmlFor="include-health-record" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Include Full Patient Health Record (All PDFs)
              </Label>
            </div>
          </CardContent>
          <CardFooter className="flex-shrink-0">
             {/* Run Query Button */}
             <Button onClick={handleRunQuery} disabled={isLoading || (!freeFormPrompt.trim() && freeFormFiles.length === 0 && !includeHealthRecord)}>
              {isLoading ? 'Running...' : 'Run Query'}
            </Button>
          </CardFooter>
        </Card>

        {/* Right Side: Saved Prompts & Output */}
        <div className="w-full md:w-1/2 flex flex-col gap-4 overflow-hidden">
            {/* Saved Prompts List */}
            <Card className="flex-shrink-0">
                <CardHeader>
                    <CardTitle>Saved Prompts</CardTitle>
                </CardHeader>
                <CardContent className="max-h-48 overflow-y-auto">
                    {prompts.length === 0 ? (
                        <p className="text-sm text-gray-500">No saved prompts yet. Use the 'Save Prompt' button above.</p>
                    ) : (
                        <ul className="space-y-2">
                        {prompts.map((prompt) => (
                            <li key={prompt.id} className="flex items-center justify-between p-2 border rounded bg-white hover:bg-gray-50">
                            <div className="flex-1 overflow-hidden mr-2">
                                <span className="font-medium truncate block" title={prompt.name}>{prompt.name}</span>
                            </div>
                            <div className="flex items-center space-x-1 flex-shrink-0">
                                {/* Load button */}
                                <Button variant="ghost" size="sm" onClick={() => loadSavedPrompt(prompt)} title="Load Prompt">
                                    <PencilIcon className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleDeletePrompt(prompt.id)} title="Delete Prompt" className="text-red-600 hover:text-red-700">
                                <TrashIcon className="h-4 w-4" />
                                </Button>
                            </div>
                            </li>
                        ))}
                        </ul>
                    )}
                </CardContent>
            </Card>

            {/* Output Display Area */}
            <Card className="flex-grow flex flex-col overflow-hidden">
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
                    {results && Array.isArray(results) && results.length > 0 && (
                         <DynamicDisplayView displayPlan={results} query={freeFormPrompt} onBack={clearAnalysisResults} />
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
        </div>
      </div>

      {/* Single Dialog for Saving Prompts (Create/Edit Name) */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
             {/* Title changes based on whether we are editing or creating */}
             <DialogTitle>{editingPrompt?.id ? 'Update Prompt Name' : 'Save New Prompt'}</DialogTitle>
          </DialogHeader>
          {/* Render PromptForm only when the dialog is open */}
          {isFormOpen && (
            <PromptForm
              key={editingPrompt?.id || 'new-save'} // Force re-mount on context change
              prompt={editingPrompt} // Pass the prompt data (including text) for context
              onSave={handleSavePrompt} // Saves name and potentially updates existing prompt
              onCancel={() => { setIsFormOpen(false); setEditingPrompt(null); }} // Clear context on cancel
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QueryView;