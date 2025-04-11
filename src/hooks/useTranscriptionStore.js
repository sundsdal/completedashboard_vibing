import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid'; // For generating unique IDs

const TRANSCRIPTIONS_KEY = 'transcriptions';

// Helper function to get transcriptions from localStorage
const getStoredTranscriptions = () => {
  try {
    const stored = localStorage.getItem(TRANSCRIPTIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Error reading transcriptions from localStorage:", error);
    return [];
  }
};

// Helper function to save transcriptions to localStorage
const saveStoredTranscriptions = (transcriptions) => {
  try {
    localStorage.setItem(TRANSCRIPTIONS_KEY, JSON.stringify(transcriptions));
  } catch (error) {
    console.error("Error saving transcriptions to localStorage:", error);
  }
};

export function useTranscriptionStore() {
  // Initialize state directly from localStorage
  const [transcriptions, setTranscriptions] = useState(() => getStoredTranscriptions());

  // Effect to update state if localStorage changes elsewhere (e.g., another tab)
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === TRANSCRIPTIONS_KEY) {
        setTranscriptions(getStoredTranscriptions());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const addTranscription = useCallback((text) => {
    if (!text || typeof text !== 'string' || text.trim() === '') {
        console.warn("Attempted to add an empty or invalid transcription.");
        return null; // Or throw an error
    }
    const newTranscription = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      text: text.trim(),
    };
    setTranscriptions(prevTranscriptions => {
        const updatedTranscriptions = [...prevTranscriptions, newTranscription];
        saveStoredTranscriptions(updatedTranscriptions);
        return updatedTranscriptions;
    });
    console.log("Transcription added:", newTranscription.id);
    return newTranscription; // Return the added transcription object
  }, []);

  const getTranscriptionById = useCallback((id) => {
    // Read directly from state, which is synced with localStorage
    return transcriptions.find(t => t.id === id);
  }, [transcriptions]); // Dependency on state

  const deleteTranscription = useCallback((id) => {
    setTranscriptions(prevTranscriptions => {
        const updatedTranscriptions = prevTranscriptions.filter(t => t.id !== id);
        saveStoredTranscriptions(updatedTranscriptions);
        console.log("Transcription deleted:", id);
        return updatedTranscriptions;
    });
  }, []);

  // Function to get all transcriptions (sorted newest first)
  const getTranscriptions = useCallback(() => {
    // Return state sorted by timestamp descending
    return [...transcriptions].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [transcriptions]); // Dependency on state

  const updateTranscription = useCallback((id, updatedData) => {
    setTranscriptions(prevTranscriptions => {
      const updatedTranscriptions = prevTranscriptions.map(t =>
        t.id === id ? { ...t, ...updatedData, timestamp: t.timestamp } : t // Keep original timestamp
      );
      saveStoredTranscriptions(updatedTranscriptions);
      console.log("Transcription updated:", id);
      return updatedTranscriptions;
    });
  }, []);

  return {
    getTranscriptions,
    addTranscription,
    getTranscriptionById,
    deleteTranscription,
    updateTranscription, // Expose the new function
    // Optionally expose the raw state if needed, though functions are preferred
    // transcriptions,
  };
}