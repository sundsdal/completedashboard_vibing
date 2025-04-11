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

// Helper function to get prompts from localStorage
const getStoredPrompts = () => {
  try {
    const stored = localStorage.getItem(PROMPTS_KEY);
    if (stored) {
      return JSON.parse(stored);
    } else {
      // If nothing is stored, initialize with default prompts
      console.log("Initializing default prompts in localStorage.");
      // Ensure default prompts have unique IDs and new fields
      const promptsWithIds = defaultPrompts.map(p => ({
        ...p,
        id: p.id || uuidv4(),
        associatedDocuments: p.associatedDocuments || [],
        includeHealthRecord: p.includeHealthRecord || false,
      }));
      localStorage.setItem(PROMPTS_KEY, JSON.stringify(promptsWithIds));
      return promptsWithIds;
    }
  } catch (error) {
    console.error("Error reading prompts from localStorage:", error);
    return []; // Return empty array on error
  }
};

// Helper function to save prompts to localStorage
const saveStoredPrompts = (prompts) => {
  try {
    localStorage.setItem(PROMPTS_KEY, JSON.stringify(prompts));
  } catch (error) {
    console.error("Error saving prompts to localStorage:", error);
  }
};

export function usePromptStore() {
  // Initialize state directly from localStorage (which includes default seeding)
  const [prompts, setPrompts] = useState(() => getStoredPrompts());

  // Effect to update state if localStorage changes elsewhere
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === PROMPTS_KEY) {
        setPrompts(getStoredPrompts()); // Re-read, potentially re-seeding if cleared
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const addPrompt = useCallback((promptData) => {
    // Basic validation
    if (!promptData || !promptData.name || !promptData.author || !promptData.promptText) {
        console.warn("Attempted to add an invalid prompt object:", promptData);
        return null;
    }
    const newPrompt = {
      ...promptData,
      id: uuidv4(), // Assign a new unique ID
      associatedDocuments: promptData.associatedDocuments || [], // Ensure field exists
      includeHealthRecord: promptData.includeHealthRecord || false, // Ensure field exists
    };
    setPrompts(prevPrompts => {
        const updatedPrompts = [...prevPrompts, newPrompt];
        saveStoredPrompts(updatedPrompts);
        return updatedPrompts;
    });
    console.log("Prompt added:", newPrompt.id);
    return newPrompt;
  }, []);

  const updatePrompt = useCallback((id, updatedData) => {
     // Basic validation
    if (!id || !updatedData || !updatedData.name || !updatedData.promptText) { // Author might not be editable
      console.warn("Attempted to update prompt with invalid data:", id, updatedData);
      return null;
    }
    let updatedPrompt = null;
    setPrompts(prevPrompts => {
        const updatedPrompts = prevPrompts.map(p => {
            if (p.id === id) {
              updatedPrompt = {
                ...p,
                ...updatedData,
                id // Ensure ID remains the same
              };
              return updatedPrompt;
            }
            return p;
        });
        if (updatedPrompt) {
            saveStoredPrompts(updatedPrompts);
            console.log("Prompt updated:", id);
        } else {
            console.warn("Prompt not found for update:", id);
        }
        return updatedPrompts;
    });
    return updatedPrompt; // Return the updated prompt or null
  }, []);


  const deletePrompt = useCallback((id) => {
    setPrompts(prevPrompts => {
        const promptExists = prevPrompts.some(p => p.id === id);
        if (!promptExists) {
            console.warn("Prompt not found for deletion:", id);
            return prevPrompts; // Return unchanged state
        }
        const updatedPrompts = prevPrompts.filter(p => p.id !== id);
        saveStoredPrompts(updatedPrompts);
        console.log("Prompt deleted:", id);
        return updatedPrompts;
    });
  }, []);

  const getPromptById = useCallback((id) => {
    return prompts.find(p => p.id === id);
  }, [prompts]);

  // Function to get all prompts (sorted by name)
  const getPrompts = useCallback(() => {
    return [...prompts].sort((a, b) => a.name.localeCompare(b.name));
  }, [prompts]);

  return {
    getPrompts,
    addPrompt,
    updatePrompt,
    deletePrompt,
    getPromptById,
    // prompts, // Optionally expose raw state
  };
}