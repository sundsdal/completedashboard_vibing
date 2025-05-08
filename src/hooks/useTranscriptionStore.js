import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid'; // For generating unique IDs

const TRANSCRIPTIONS_KEY = 'transcriptions';

export function useTranscriptionStore() {
  const [error, setError] = useState(null);

  const getStoredTranscriptionsInternal = useCallback(() => {
    try {
      setError(null);
      const stored = localStorage.getItem(TRANSCRIPTIONS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (err) {
      console.error("Error reading transcriptions from localStorage:", err);
      setError(err);
      return []; // Return empty array on error
    }
  }, []);

  const saveStoredTranscriptionsInternal = useCallback((transcriptionsToSave) => {
    try {
      setError(null);
      localStorage.setItem(TRANSCRIPTIONS_KEY, JSON.stringify(transcriptionsToSave));
    } catch (err) {
      console.error("Error saving transcriptions to localStorage:", err);
      setError(err);
    }
  }, []);

  const [transcriptions, setTranscriptions] = useState(() => getStoredTranscriptionsInternal());

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === TRANSCRIPTIONS_KEY) {
        setTranscriptions(getStoredTranscriptionsInternal());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [getStoredTranscriptionsInternal]);

  const addTranscription = useCallback((text) => {
    setError(null);
    if (!text || typeof text !== 'string' || text.trim() === '') {
      const err = new Error("Invalid transcription text: cannot be empty.");
      console.warn("Attempted to add an empty or invalid transcription.", err);
      setError(err);
      return null;
    }
    const newTranscription = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      text: text.trim(),
    };
    setTranscriptions(prevTranscriptions => {
      const updatedTranscriptions = [...prevTranscriptions, newTranscription];
      saveStoredTranscriptionsInternal(updatedTranscriptions);
      return updatedTranscriptions;
    });
    // console.log("Transcription added:", newTranscription.id);
    return newTranscription;
  }, [saveStoredTranscriptionsInternal]);

  const getTranscriptionById = useCallback((id) => {
    return transcriptions.find(t => t.id === id);
  }, [transcriptions]);

  const deleteTranscription = useCallback((id) => {
    setError(null);
    setTranscriptions(prevTranscriptions => {
      const transcriptionExists = prevTranscriptions.some(t => t.id === id);
      if (!transcriptionExists) {
        const err = new Error(`Transcription with id ${id} not found for deletion.`);
        console.warn(err.message);
        setError(err);
        return prevTranscriptions;
      }
      const updatedTranscriptions = prevTranscriptions.filter(t => t.id !== id);
      saveStoredTranscriptionsInternal(updatedTranscriptions);
      // console.log("Transcription deleted:", id);
      return updatedTranscriptions;
    });
  }, [saveStoredTranscriptionsInternal]);

  const getTranscriptions = useCallback(() => {
    return [...transcriptions].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [transcriptions]);

  const updateTranscription = useCallback((id, updatedData) => {
    setError(null);
    if (!id || !updatedData || typeof updatedData.text !== 'string' || updatedData.text.trim() === '') {
        const err = new Error("Invalid update data: id and non-empty text are required.");
        console.warn("Attempted to update transcription with invalid data:", id, updatedData, err);
        setError(err);
        return null; // Indicate failure
    }
    let transcriptionUpdated = false;
    setTranscriptions(prevTranscriptions => {
      const transcriptionExists = prevTranscriptions.some(t => t.id === id);
      if (!transcriptionExists) {
        const err = new Error(`Transcription with id ${id} not found for update.`);
        console.warn(err.message);
        setError(err);
        return prevTranscriptions;
      }
      const updatedTranscriptions = prevTranscriptions.map(t => {
        if (t.id === id) {
          transcriptionUpdated = true;
          return { ...t, ...updatedData, text: updatedData.text.trim(), timestamp: t.timestamp }; // Keep original timestamp
        }
        return t;
      });
      if (transcriptionUpdated) {
        saveStoredTranscriptionsInternal(updatedTranscriptions);
        // console.log("Transcription updated:", id);
      }
      return updatedTranscriptions;
    });
    // To return the updated transcription, we'd need to find it again or handle state update differently.
    // For now, returning a boolean or relying on the error state might be simpler.
    // If the hook consumer needs the updated object, they can call getTranscriptionById or re-fetch.
    return transcriptionUpdated ? transcriptions.find(t => t.id === id) : null;
  }, [saveStoredTranscriptionsInternal, transcriptions]);

  return {
    getTranscriptions,
    addTranscription,
    getTranscriptionById,
    deleteTranscription,
    updateTranscription,
    error, // Expose error state
    // transcriptions,
  };
}