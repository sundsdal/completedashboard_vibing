import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'dietPlans';

// Helper function to load plans from localStorage
const loadPlansFromStorage = () => {
  try {
    const storedPlans = localStorage.getItem(STORAGE_KEY);
    return storedPlans ? JSON.parse(storedPlans) : [];
  } catch (error) {
    console.error("Error loading diet plans from localStorage:", error);
    return [];
  }
};

// Helper function to save plans to localStorage
const savePlansToStorage = (plans) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
  } catch (error) {
    console.error("Error saving diet plans to localStorage:", error);
  }
};

export const useDietPlanData = () => {
  const [plans, setPlans] = useState(() => loadPlansFromStorage());
  const [loading, setLoading] = useState(false); // Optional: Add loading state if async operations are added later
  const [error, setError] = useState(null);     // Optional: Add error state

  // Effect to update state if localStorage changes elsewhere (e.g., another tab)
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === STORAGE_KEY) {
        setPlans(loadPlansFromStorage());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Get all plans
  const getPlans = useCallback(() => {
    return plans;
  }, [plans]);

  // Get a single plan by ID
  const getPlanById = useCallback((planId) => {
    return plans.find(plan => plan.id === planId);
  }, [plans]);

  // Save a new plan
  const savePlan = useCallback((newPlan) => {
    setError(null);
    try {
      // Basic validation (can be expanded)
      if (!newPlan || !newPlan.id || !newPlan.name) {
        throw new Error("New plan data is incomplete.");
      }
      if (plans.some(p => p.id === newPlan.id)) {
         throw new Error(`Plan with ID ${newPlan.id} already exists.`);
      }
      const updatedPlans = [...plans, newPlan];
      setPlans(updatedPlans);
      savePlansToStorage(updatedPlans);
      return newPlan; // Return the saved plan
    } catch (err) {
      console.error("Error saving plan:", err);
      setError(err.message);
      return null; // Indicate failure
    }
  }, [plans]);

  // Update an existing plan
  const updatePlan = useCallback((updatedPlan) => {
     setError(null);
     try {
        // Basic validation
        if (!updatedPlan || !updatedPlan.id) {
          throw new Error("Updated plan data must include an ID.");
        }
        const planIndex = plans.findIndex(p => p.id === updatedPlan.id);
        if (planIndex === -1) {
          throw new Error(`Plan with ID ${updatedPlan.id} not found for update.`);
        }
        const updatedPlans = [...plans];
        updatedPlans[planIndex] = updatedPlan;
        setPlans(updatedPlans);
        savePlansToStorage(updatedPlans);
        return updatedPlan; // Return the updated plan
     } catch (err) {
       console.error("Error updating plan:", err);
       setError(err.message);
       return null; // Indicate failure
     }
  }, [plans]);

  // Delete a plan by ID
  const deletePlan = useCallback((planId) => {
    setError(null);
    try {
      const planExists = plans.some(p => p.id === planId);
       if (!planExists) {
         throw new Error(`Plan with ID ${planId} not found for deletion.`);
       }
      const updatedPlans = plans.filter(plan => plan.id !== planId);
      setPlans(updatedPlans);
      savePlansToStorage(updatedPlans);
      return true; // Indicate success
    } catch (err) {
       console.error("Error deleting plan:", err);
       setError(err.message);
       return false; // Indicate failure
    }
  }, [plans]);

  return {
    plans, // The list of all plans
    loading, // Basic loading state (can be enhanced)
    error,   // Error state
    getPlans,
    getPlanById,
    savePlan,
    updatePlan,
    deletePlan,
  };
};