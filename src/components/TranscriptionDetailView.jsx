import React, { useState, useEffect, useCallback } from 'react'; // Added useCallback
import { useParams, Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useTranscriptionStore } from '../hooks/useTranscriptionStore';
import { usePromptStore } from '../hooks/usePromptStore'; // Keep for saved prompts
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card'; // Keep CardFooter
import { Button } from './ui/button';
import { Textarea } from './ui/textarea'; // Keep
import { Input } from './ui/input'; // Keep for PromptForm name input
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox'; // Added for Health Record
// Dialog components removed as PromptForm is removed
import { ArrowLeftIcon, TrashIcon, PencilIcon, PlayIcon, PlusIcon } from '@heroicons/react/24/outline'; // Removed ArrowDownTrayIcon
import ReactMarkdown from 'react-markdown'; // Keep for displaying output
import { v4 as uuidv4 } from 'uuid'; // Keep for prompt IDs
// Ensure other complex imports like Badge, Checkbox, PaperClipIcon, XCircleIcon, DynamicDisplayView are removed if present

// --- PromptForm component removed ---


const TranscriptionDetailView = () => {
  const { transcriptionId } = useParams();
  const { getTranscriptionById } = useTranscriptionStore();
  const [transcription, setTranscription] = useState(null);
  const [isLoadingTranscription, setIsLoadingTranscription] = useState(true); // Renamed for clarity
  const [transcriptionError, setTranscriptionError] = useState(null); // Renamed for clarity
  const navigate = useNavigate();
  const { genAI } = useOutletContext(); // Get genAI instance for direct calls

  // --- Hooks for Prompts ---
  const { getPrompts, addPrompt, updatePrompt, deletePrompt } = usePromptStore();

  // --- State for Prompt Library & Editor ---
  const [prompts, setPrompts] = useState([]); // Saved prompts list (from store)
  // const [freeFormPrompt, setFreeFormPrompt] = useState(''); // Removed, replaced by editor state
  const [simpleGenAIOutput, setSimpleGenAIOutput] = useState(''); // State for direct Gemini output (keep for now)
  const [isSimpleLoading, setIsSimpleLoading] = useState(false); // Loading state for direct Gemini call (keep for now)
  const [simpleError, setSimpleError] = useState(null); // Error state for direct Gemini call (keep for now)
  // const [isFormOpen, setIsFormOpen] = useState(false); // Dialog replaced by inline editor
  // const [editingPrompt, setEditingPrompt] = useState(null); // Replaced by editor state
  // const [currentPromptName, setCurrentPromptName] = useState(''); // Replaced by editor state

  // Editor State
  const [editorPromptId, setEditorPromptId] = useState(null); // ID of prompt being edited, null for new
  const [editorPromptName, setEditorPromptName] = useState('');
  const [editorPromptText, setEditorPromptText] = useState('');
  const [editorAuthor, setEditorAuthor] = useState(''); // Store author when editing
  const [editorDocuments, setEditorDocuments] = useState([]); // Placeholder for associated docs
  const [editorIncludeRecord, setEditorIncludeRecord] = useState(false);
  const [isEditingMode, setIsEditingMode] = useState(false); // Tracks if editor is for new or existing prompt

  // --- Effects ---
  // Effect to load transcription
  useEffect(() => {
    setIsLoadingTranscription(true);
    setTranscriptionError(null);
    try {
      const foundTranscription = getTranscriptionById(transcriptionId);
      if (foundTranscription) {
        setTranscription(foundTranscription);
      } else {
        setTranscriptionError('Transcription not found.');
      }
    } catch (e) {
      console.error("Error fetching transcription:", e);
      setTranscriptionError('Failed to load transcription.');
    } finally {
      setIsLoadingTranscription(false);
    }
  }, [transcriptionId, getTranscriptionById]);

  // Effect to load saved prompts - Keep
  useEffect(() => {
    setPrompts(getPrompts());
  }, [getPrompts]);

  // Removed effect related to analysisResults
  // Removed File Handling Logic

  // --- Prompt Management Logic (Keep) ---
  // handleSavePrompt removed (was for dialog form)

  const handleDeletePrompt = (id) => {
    if (window.confirm('Are you sure you want to delete this prompt?')) {
      deletePrompt(id);
      setPrompts(getPrompts());
    }
  };

  // --- Editor Actions ---

  const handleNewPrompt = () => {
    setEditorPromptId(null);
    setEditorPromptName('');
    setEditorPromptText('');
    setEditorAuthor('Current User'); // TODO: Get actual user
    setEditorDocuments([]);
    setEditorIncludeRecord(false);
    setIsEditingMode(true); // Enter editing mode for the new prompt
    setSimpleGenAIOutput(''); // Clear output
    setSimpleError(null);
    console.log("Editor cleared for new prompt.");
  };

  const handleEditPrompt = (prompt) => {
    setEditorPromptId(prompt.id);
    setEditorPromptName(prompt.name);
    setEditorPromptText(prompt.promptText);
    setEditorAuthor(prompt.author); // Load author
    // Ensure associatedDocuments is always an array, even if null/undefined in storage
    setEditorDocuments(Array.isArray(prompt.associatedDocuments) ? prompt.associatedDocuments : []); // Load documents
    setEditorIncludeRecord(prompt.includeHealthRecord || false); // Load health record flag
    setIsEditingMode(true); // Enter editing mode
    setSimpleGenAIOutput(''); // Clear output
    setSimpleError(null);
    console.log(`Editor loaded for prompt: "${prompt.name}"`);
  };

  const handleCancelEdit = () => {
    setEditorPromptId(null);
    setEditorPromptName('');
    setEditorPromptText('');
    setEditorAuthor('');
    setEditorDocuments([]); // Clear associated documents
    setEditorIncludeRecord(false);
    setIsEditingMode(false); // Exit editing mode
    setSimpleGenAIOutput(''); // Clear output
    setSimpleError(null);
    console.log("Editor changes cancelled.");
  };
  const handleSave = () => {
    // Basic validation
    if (!editorPromptName.trim() || !editorPromptText.trim()) {
      alert('Prompt Name and Prompt Text cannot be empty.');
      return;
    }

    const promptData = {
      name: editorPromptName,
      promptText: editorPromptText,
      author: editorAuthor || 'Current User', // Use stored author or default
      associatedDocuments: editorDocuments,
      includeHealthRecord: editorIncludeRecord,
    };

    if (editorPromptId) {
      // Update existing prompt
      console.log("Updating prompt:", editorPromptId, promptData);
      updatePrompt(editorPromptId, promptData);
    } else {
      // Add new prompt (ID will be generated by addPrompt)
      console.log("Adding new prompt:", promptData);
      addPrompt(promptData);
    }

    // Refresh list and reset editor
    setPrompts(getPrompts());
    handleCancelEdit(); // Clears editor and sets isEditingMode to false
  };



  const handleSaveAsNew = () => {
    // Basic validation
    if (!editorPromptName.trim() || !editorPromptText.trim()) {
      alert('Prompt Name and Prompt Text cannot be empty to save as new.');
      return;
    }

    const promptData = {
      name: editorPromptName, // Consider adding " (Copy)" or prompting for a new name? For now, use current name.
      promptText: editorPromptText,
      author: 'Current User', // Always set current user as author for a new copy
      associatedDocuments: editorDocuments,
      includeHealthRecord: editorIncludeRecord,
    };

    console.log("Adding new prompt (Save As New):", promptData);
    addPrompt(promptData); // Always add, never update

    // Refresh list and reset editor
    setPrompts(getPrompts());
    handleCancelEdit(); // Clears editor and sets isEditingMode to false
  };

  const handleRunEditorPrompt = useCallback(async () => {
    const promptText = editorPromptText; // Use state variable

    if (!promptText.trim()) {
      alert("Please enter some prompt text.");
      return;
    }
    if (!promptText.includes('{transcription}')) {
      alert("The prompt text must include the {transcription} tag.");
      return;
    }
    if (!transcription?.text) {
      alert("Transcription text is not available.");
      return;
    }
    if (!genAI) {
      setSimpleError("AI Service not available.");
      return;
    }

    setIsSimpleLoading(true);
    setSimpleError(null);
    setSimpleGenAIOutput('');

    // --- Construct the final prompt ---
    let documentContents = '';
    if (editorDocuments.length > 0) {
      try {
        // Filter out any potential entries without a file object before mapping
        const validDocs = editorDocuments.filter(doc => doc.file);
        const results = await Promise.all(validDocs.map(doc => readFileContent(doc.file)));
        documentContents = results.map((content, index) =>
          `--- Document: ${validDocs[index].name} ---\n${content}\n--- End Document: ${validDocs[index].name} ---`
        ).join('\n\n');
        console.log(`Read content for ${results.length} documents.`);
      } catch (err) {
        console.error("Error reading attached files:", err);
        setSimpleError(`Failed to read attached files: ${err.message || 'Unknown error'}`);
        setIsSimpleLoading(false);
        return; // Stop execution if file reading fails
      }
    }

    // Fetch and prepend health record content if editorIncludeRecord is true
    let healthRecordContent = '';
    if (editorIncludeRecord) {
      // TODO: Implement logic to fetch health record files/content based on context (e.g., transcriptionId or patientId)
      // This likely requires a new function/hook to get associated pre-consultation files.
      // For now, add a placeholder message.
      console.log("Fetching health record content (placeholder)...");
      healthRecordContent = "--- Full Health Record Placeholder ---\n[Content of pre-consultation files would be inserted here]\n--- End Health Record ---";
    }

    // Assemble the final prompt
    // Start with the main prompt text, removing the {transcription} tag as it's handled separately
    let mainInstructions = promptText.replace('{transcription}', '').trim();

    let finalPromptSections = [
      `Based on the following transcription:\n\n---\n${transcription.text}\n---`,
    ];

    if (documentContents) {
      finalPromptSections.push(`\nAnd the following attached document(s):\n\n${documentContents}`);
    }
    if (healthRecordContent) {
      finalPromptSections.push(`\nAnd the following health record summary:\n\n${healthRecordContent}`);
    }

    // Add the main instructions at the end
    finalPromptSections.push(`\nPlease follow these instructions:\n\n${mainInstructions}`);

    const combinedPrompt = finalPromptSections.join('\n');
    console.log("Running prompt from editor:", { name: editorPromptName, textLength: combinedPrompt.length, docs: editorDocuments.length, healthRecord: editorIncludeRecord });

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      const result = await model.generateContent(combinedPrompt);
      const response = await result.response;
      const text = response.text();
      setSimpleGenAIOutput(text);
    } catch (err) {
      console.error("Error running editor prompt with Gemini:", err);
      setSimpleError(`Failed to generate output: ${err.message || 'Unknown error'}`);
      setSimpleGenAIOutput('');
    } finally {
      setIsSimpleLoading(false);
    }
  }, [editorPromptText, editorDocuments, editorIncludeRecord, transcription, genAI]); // Dependencies

  const handleRunSavedPrompt = useCallback(async (promptToRun) => {
    if (!promptToRun?.promptText) {
      alert("Saved prompt text is missing.");
      return;
    }
    if (!promptToRun.promptText.includes('{transcription}')) {
      alert("The saved prompt text must include the {transcription} tag.");
      return;
    }
    if (!transcription?.text) {
      alert("Transcription text is not available.");
      return;
    }
    if (!genAI) {
      setSimpleError("AI Service not available.");
      return;
    }

    setIsSimpleLoading(true);
    setSimpleError(null);
    setSimpleGenAIOutput('');

    // --- Construct the final prompt ---
    let combinedPrompt = promptToRun.promptText.replace('{transcription}', transcription.text);

    // TODO: Prepend document content based on promptToRun.associatedDocuments (Needs implementation similar to editor run)

    // Fetch and prepend health record content if promptToRun.includeHealthRecord is true
    let healthRecordContent = '';
    if (promptToRun.includeHealthRecord) {
      // TODO: Implement logic to fetch health record files/content based on context
      console.log("Fetching health record content for saved prompt (placeholder)...");
      healthRecordContent = "--- Full Health Record Placeholder ---\n[Content of pre-consultation files would be inserted here]\n--- End Health Record ---";
    }

    // Assemble the final prompt for saved run (similar structure to editor run)
    let finalPromptSections = [
      `Based on the following transcription:\n\n---\n${transcription.text}\n---`,
    ];
    // TODO: Add document content section here if/when saved prompts store file references
    if (healthRecordContent) {
      finalPromptSections.push(`\nAnd the following health record summary:\n\n${healthRecordContent}`);
    }
    finalPromptSections.push(`\nPlease follow these instructions:\n\n${promptToRun.promptText.replace('{transcription}', '').trim()}`);

    combinedPrompt = finalPromptSections.join('\n'); // Reassign combinedPrompt with full context

    console.log("Running saved prompt:", { name: promptToRun.name, textLength: combinedPrompt.length, docs: promptToRun.associatedDocuments?.length || 0, healthRecord: promptToRun.includeHealthRecord });

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(combinedPrompt);
      const response = await result.response;
      const text = response.text();
      setSimpleGenAIOutput(text);
    } catch (err) {
      console.error("Error running saved prompt with Gemini:", err);
      setSimpleError(`Failed to generate output: ${err.message || 'Unknown error'}`);
      setSimpleGenAIOutput('');
    } finally {
      setIsSimpleLoading(false);
    }
  }, [transcription, genAI]); // Dependencies for handleRunSavedPrompt

  // --- Document Handling ---
  const handleFileSelect = (event) => {
    const files = event.target.files;
    if (!files) return;

    const newDocs = Array.from(files).map(file => ({
      id: uuidv4(), // Give each file instance a unique ID for list key and removal
      name: file.name,
      file: file // Store the actual File object
    }));

    setEditorDocuments(prevDocs => [...prevDocs, ...newDocs]);

    // Clear the input value to allow selecting the same file again
    event.target.value = null;
  };

  const handleRemoveDocument = (docIdToRemove) => {
    setEditorDocuments(prevDocs => prevDocs.filter(doc => doc.id !== docIdToRemove));
  };
  // --- End Document Handling ---

  // Helper to read file content as text
  const readFileContent = (file) => {
    return new Promise((resolve, reject) => {
      if (!file) {
        return reject(new Error("File object is missing."));
      }
      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target.result);
      reader.onerror = (error) => reject(error);
      reader.readAsText(file);
    });
  };


  // --- Old Save Dialog Logic (Removed) ---

  // --- Simple Query Execution (Removed - replaced by handleRunEditorPrompt/handleRunSavedPrompt) ---
  // const handleRunSimpleQuery = useCallback(async () => { ... });

  // --- Load Saved Prompt Text ---
  // const loadSavedPrompt = (prompt) => { ... }; // Replaced by handleEditPrompt

  const formatTimestamp = (isoString) => {
    if (!isoString) return 'N/A';
    try {
      return new Date(isoString).toLocaleString();
    } catch (e) {
      return 'Invalid Date';
    }
  };

  // --- Render Logic ---
  if (isLoadingTranscription) {
    return <div className="p-6 text-center">Loading transcription...</div>;
  }

  if (transcriptionError) {
    return (
      <div className="p-6 text-center text-red-600">
        <p>{transcriptionError}</p>
        <Button onClick={() => navigate('/transcriptions')} className="mt-4">
          <ArrowLeftIcon className="h-4 w-4 mr-2" /> Back to List
        </Button>
      </div>
    );
  }

  if (!transcription) { // Should not happen if error handling is correct, but keep as safeguard
    return <div className="p-6 text-center">Transcription data is unavailable.</div>;
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
       <Button onClick={() => navigate('/transcriptions')} variant="outline" size="sm">
         <ArrowLeftIcon className="h-4 w-4 mr-2" /> Back to List
       </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            Transcription from {formatTimestamp(transcription.timestamp)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="whitespace-pre-wrap text-sm font-mono bg-gray-50 p-4 rounded border">
            {transcription.text}
          </pre>
        </CardContent>
      </Card>
      {/* --- Redesigned Prompt Interface --- */}
      <div className="flex flex-col md:flex-row gap-4 mt-6">

        {/* Left Side: Prompt Library & Editor */}
        <div className="w-full md:w-1/2 flex flex-col gap-4">

          {/* Prompt Library */}
          <Card className="flex-shrink-0">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Prompt Library</CardTitle>
              <Button size="sm" variant="outline" onClick={handleNewPrompt}>
                <PlusIcon className="h-4 w-4 mr-1" /> New Prompt
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input placeholder="Search prompts..." />
              <div className="max-h-60 overflow-y-auto border rounded p-2"> {/* Increased height */}
                {prompts.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">No saved prompts yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {prompts.map((prompt) => (
                      <li key={prompt.id} className="flex items-center justify-between p-2 border rounded bg-white hover:bg-gray-50">
                        <div className="flex-1 overflow-hidden mr-2">
                          <span className="font-medium truncate block" title={prompt.name}>{prompt.name}</span>
                          <span className="text-xs text-gray-500 truncate block" title={prompt.author}>By: {prompt.author}</span>
                        </div>
                        <div className="flex items-center space-x-1 flex-shrink-0">
                          <Button variant="ghost" size="icon" onClick={() => handleRunSavedPrompt(prompt)} title="Run Prompt" disabled={isSimpleLoading}>
                            <PlayIcon className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleEditPrompt(prompt)} title="Edit Prompt">
                            <PencilIcon className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeletePrompt(prompt.id)} title="Delete Prompt" className="text-red-600 hover:text-red-700">
                            <TrashIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {/* TODO: Add Pagination Controls if prompts.length > limit */}
              <div className="text-center text-xs text-gray-400">Pagination Placeholder</div>
            </CardContent>
          </Card>

          {/* Prompt Editor (Only show if isEditingMode is true) */}
          {isEditingMode && (
            <Card className="flex-grow flex flex-col">
              <CardHeader>
                <CardTitle>{editorPromptId ? `Editing: ${editorPromptName}` : 'Create New Prompt'}</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col space-y-4">
              <div>
                <Label htmlFor="prompt-editor-name">Prompt Name</Label>
                <Input
                  id="prompt-editor-name"
                  placeholder="Enter a name for this prompt"
                  value={editorPromptName}
                  onChange={(e) => setEditorPromptName(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="prompt-editor-text">Prompt Text</Label>
                <Textarea
                  id="prompt-editor-text"
                  placeholder="Enter your prompt here. Use {transcription} where the transcription should be inserted."
                  value={editorPromptText}
                  onChange={(e) => setEditorPromptText(e.target.value)}
                  className="flex-grow resize-none"
                  rows={8} // Increased rows
                  required
                />
                {!editorPromptText.includes('{transcription}') && editorPromptText.trim() && (
                  <p className="text-xs text-red-600 mt-1">Warning: Prompt text must include the {'{transcription}'} tag to run.</p>
                )}
              </div>
              <div>
                <Label>Context Options</Label>
                <div className="space-y-3 border p-3 rounded">
                  {/* Document Upload Section */}
                  <div className="space-y-2">
                    <Label htmlFor="doc-upload" className="text-sm font-medium">Attach Documents</Label>
                    <Input id="doc-upload" type="file" multiple onChange={handleFileSelect} className="text-sm h-9" />
                    {editorDocuments.length > 0 && (
                      <div className="max-h-24 overflow-y-auto border rounded p-2 bg-gray-50 space-y-1">
                        <p className="text-xs font-medium text-gray-600 mb-1">Attached:</p>
                        <ul className="text-sm list-none space-y-1">
                          {editorDocuments.map((doc) => (
                            <li key={doc.id} className="flex justify-between items-center text-xs bg-white p-1 rounded border">
                              <span className="truncate pr-2" title={doc.name}>{doc.name}</span>
                              <Button
                                variant="ghost"
                                size="xs" // Use a small size if available, otherwise adjust padding/height
                                className="p-0 h-4 w-4 text-red-500 hover:text-red-700 flex-shrink-0"
                                onClick={() => handleRemoveDocument(doc.id)}
                                title="Remove document"
                              >
                                <TrashIcon className="h-3 w-3" /> {/* Use TrashIcon */}
                              </Button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  {/* End Document Upload Section */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="include-health-record"
                      checked={editorIncludeRecord}
                      onCheckedChange={setEditorIncludeRecord}
                    />
                    <Label htmlFor="include-health-record" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Include Full Health Record <span className="text-xs text-gray-400">(TODO)</span>
                    </Label>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex-shrink-0 justify-between items-center">
              {/* TODO: Update disabled logic based on editor state & {transcription} validation */}
              <Button
                onClick={handleRunEditorPrompt}
                disabled={isSimpleLoading || !editorPromptText.trim() || !editorPromptText.includes('{transcription}')}
              >
                {isSimpleLoading ? 'Running...' : 'Run Prompt'}
              </Button>
              <div className="flex space-x-2">
                <Button variant="outline" onClick={handleCancelEdit}>Cancel</Button>
                {/* TODO: Implement Save As New logic */}
                <Button variant="outline" onClick={handleSaveAsNew} disabled={!editorPromptName.trim() || !editorPromptText.trim()}>Save As New</Button>
                <Button onClick={handleSave} disabled={!editorPromptName.trim() || !editorPromptText.trim() /* TODO: Add more validation */}>
                  {editorPromptId ? 'Save Changes' : 'Save New Prompt'}
                </Button>
              </div>
            </CardFooter>
            </Card>
          )}
        </div>

        {/* Right Side: Output Display Area */}
        <Card className="w-full md:w-1/2 flex flex-col">
            <CardHeader>
                <CardTitle>AI Output</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow overflow-y-auto bg-gray-100 p-3 rounded">
                {isSimpleLoading && (
                    <p className="text-sm text-gray-600">Generating response...</p>
                )}
                {simpleError && <p className="text-sm text-red-600">Error: {simpleError}</p>}
                {!isSimpleLoading && !simpleError && !simpleGenAIOutput && <p className="text-sm text-gray-500">Output will appear here after running a prompt.</p>}
                {simpleGenAIOutput && (
                    <div className="prose prose-sm max-w-none">
                       <ReactMarkdown>{simpleGenAIOutput}</ReactMarkdown>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>

      {/* Dialog logic removed */}

    </div>
  );
};

export default TranscriptionDetailView;