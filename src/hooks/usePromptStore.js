import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid'; // For generating unique IDs

const PROMPTS_KEY = 'prompts';

// Define default prompts
const defaultPrompts = [
  {
    id: 'default-soap', // Use a predictable ID for defaults if needed, or uuidv4()
    name: 'Standard SOAP Note',
    author: 'Livv Health',
    promptText: `Generate a standard SOAP note based on the following transcription:\n\n---\n{transcription}\n---\n\nFormat the output clearly under Subjective, Objective, Actions, and Plan headings.`,
    associatedDocuments: [], // New field
    includeHealthRecord: false // New field
  },
  {
    id: 'default-lifestyle', // Use a predictable ID for defaults if needed, or uuidv4()
    name: 'Lifestyle Consultation Summary',
    author: 'Audun Finstad',
    promptText: `Summarize the key lifestyle recommendations and patient commitments discussed in the following consultation transcription:\n\n---\n{transcription}\n---\n\nFocus on actionable advice regarding diet, exercise, sleep, and stress management. Present as a bulleted list.`,
    associatedDocuments: [], // New field
    includeHealthRecord: false // New field
  }
];

export function usePromptStore() {
  const [error, setError] = useState(null);

  const getStoredPromptsInternal = useCallback(() => {
    try {
      setError(null);
      const stored = localStorage.getItem(PROMPTS_KEY);
      if (stored) {
        return JSON.parse(stored);
      } else {
        // console.log("Initializing with empty prompts array in localStorage.");
        const emptyPrompts = [];
        localStorage.setItem(PROMPTS_KEY, JSON.stringify(emptyPrompts));
        return emptyPrompts;
      }
    } catch (err) {
      console.error("Error reading prompts from localStorage:", err);
      setError(err);
      return []; // Fallback to empty array on error
    }
  }, []); // No direct dependency on setError from parent scope

  const saveStoredPromptsInternal = useCallback((promptsToSave) => {
    try {
      setError(null);
      localStorage.setItem(PROMPTS_KEY, JSON.stringify(promptsToSave));
    } catch (err) {
      console.error("Error saving prompts to localStorage:", err);
      setError(err);
      // Optionally re-throw or handle more gracefully
    }
  }, []); // No direct dependency on setError from parent scope

  const [prompts, setPrompts] = useState(() => getStoredPromptsInternal());

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === PROMPTS_KEY) {
        setPrompts(getStoredPromptsInternal());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [getStoredPromptsInternal]);

  const addPrompt = useCallback((promptData) => {
    setError(null);
    if (!promptData || !promptData.name || !promptData.author || !promptData.promptText) {
      const err = new Error("Invalid prompt data: name, author, and promptText are required.");
      console.warn("Attempted to add an invalid prompt object:", promptData, err);
      setError(err);
      return null;
    }
    const newPrompt = {
      ...promptData,
      id: uuidv4(),
      associatedDocuments: promptData.associatedDocuments || [],
      includeHealthRecord: promptData.includeHealthRecord || false,
    };
    setPrompts(prevPrompts => {
      const updatedPrompts = [...prevPrompts, newPrompt];
      saveStoredPromptsInternal(updatedPrompts);
      return updatedPrompts;
    });
    // console.log("Prompt added:", newPrompt.id);
    return newPrompt;
  }, [saveStoredPromptsInternal]);

  const updatePrompt = useCallback((id, updatedData) => {
    setError(null);
    if (!id || !updatedData || !updatedData.name || !updatedData.promptText) {
      const err = new Error("Invalid update data: id, name, and promptText are required.");
      console.warn("Attempted to update prompt with invalid data:", id, updatedData, err);
      setError(err);
      return null;
    }
    let updatedPrompt = null;
    setPrompts(prevPrompts => {
      const promptExists = prevPrompts.some(p => p.id === id);
      if (!promptExists) {
        const err = new Error(`Prompt with id ${id} not found for update.`);
        console.warn(err.message);
        setError(err);
        return prevPrompts; // Return current prompts if not found
      }
      const updatedPrompts = prevPrompts.map(p => {
        if (p.id === id) {
          updatedPrompt = {
            ...p,
            ...updatedData,
            id
          };
          return updatedPrompt;
        }
        return p;
      });
      saveStoredPromptsInternal(updatedPrompts);
      // console.log("Prompt updated:", id);
      return updatedPrompts;
    });
    return updatedPrompt;
  }, [saveStoredPromptsInternal]);

  const deletePrompt = useCallback((id) => {
    setError(null);
    setPrompts(prevPrompts => {
      const promptExists = prevPrompts.some(p => p.id === id);
      if (!promptExists) {
        const err = new Error(`Prompt with id ${id} not found for deletion.`);
        console.warn(err.message);
        setError(err);
        return prevPrompts;
      }
      const updatedPrompts = prevPrompts.filter(p => p.id !== id);
      saveStoredPromptsInternal(updatedPrompts);
      // console.log("Prompt deleted:", id);
      return updatedPrompts;
    });
  }, [saveStoredPromptsInternal]);

  const getPromptById = useCallback((id) => {
    return prompts.find(p => p.id === id);
  }, [prompts]);

  const getPrompts = useCallback(() => {
    return [...prompts].sort((a, b) => a.name.localeCompare(b.name));
  }, [prompts]);

  return {
    getPrompts,
    addPrompt,
    updatePrompt,
    deletePrompt,
    getPromptById,
    error, // Expose error state
    // prompts, // Optionally expose raw state
  };
}