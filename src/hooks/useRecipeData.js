import { useState, useEffect, useCallback } from 'react';

const RECIPES_STORAGE_KEY = 'clinicianAppRecipes';

// --- Example Recipes ---
const exampleRecipes = [
  {
    id: 'example-1',
    name: 'Simple Grilled Chicken Salad',
    description: 'A healthy and quick salad perfect for lunch or a light dinner.',
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80', // Example image URL
    prepTime: { value: 15, unit: 'minutes' },
    allergies: [],
    portions: 2,
    tags: ['Lunch', 'Dinner', 'Healthy', 'Quick'],
    nutritionalInfo: {
      calories: 450, protein: 40, carbs: 15, sugar: 5,
      fat: 25, saturatedFat: 5, fiber: 8, salt: 0.5
    },
    ingredients: [
      { id: crypto.randomUUID(), quantity: '2', unit: 'pcs', name: 'Chicken breasts (approx 150g each)' },
      { id: crypto.randomUUID(), quantity: '1', unit: 'head', name: 'Romaine lettuce, chopped' },
      { id: crypto.randomUUID(), quantity: '1/2', unit: 'cup', name: 'Cherry tomatoes, halved' },
      { id: crypto.randomUUID(), quantity: '1/4', unit: 'cup', name: 'Cucumber, sliced' },
      { id: crypto.randomUUID(), quantity: '2', unit: 'tbsp', name: 'Olive oil' },
      { id: crypto.randomUUID(), quantity: '1', unit: 'tbsp', name: 'Lemon juice' },
      { id: crypto.randomUUID(), quantity: '1', unit: 'pinch', name: 'Salt and Pepper' },
    ],
    steps: [
      { id: crypto.randomUUID(), text: 'Season chicken breasts with salt and pepper.' },
      { id: crypto.randomUUID(), text: 'Grill chicken on medium-high heat for 6-8 minutes per side, or until cooked through. Let rest and slice.' },
      { id: crypto.randomUUID(), text: 'In a large bowl, combine lettuce, tomatoes, and cucumber.' },
      { id: crypto.randomUUID(), text: 'Whisk together olive oil and lemon juice for the dressing. Season to taste.' },
      { id: crypto.randomUUID(), text: 'Add sliced chicken to the salad bowl. Drizzle with dressing and toss gently.' },
    ],
    createdAt: new Date('2024-01-01T10:00:00Z').toISOString(),
    updatedAt: new Date('2024-01-01T10:00:00Z').toISOString(),
  },
  {
    id: 'example-2',
    name: 'Overnight Oats with Berries',
    description: 'Easy and nutritious breakfast prepared the night before.',
    imageUrl: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=749&q=80', // Example image URL
    prepTime: { value: 5, unit: 'minutes' },
    allergies: ['Gluten (if using non-GF oats)'],
    portions: 1,
    tags: ['Breakfast', 'Vegetarian', 'Healthy', 'Make Ahead'],
    nutritionalInfo: {
      calories: 350, protein: 15, carbs: 50, sugar: 15,
      fat: 10, saturatedFat: 2, fiber: 10, salt: 0.1
    },
    ingredients: [
      { id: crypto.randomUUID(), quantity: '1/2', unit: 'cup', name: 'Rolled oats (use certified GF if needed)' },
      { id: crypto.randomUUID(), quantity: '1/2', unit: 'cup', name: 'Milk (dairy or plant-based)' },
      { id: crypto.randomUUID(), quantity: '1/4', unit: 'cup', name: 'Greek yogurt (optional)' },
      { id: crypto.randomUUID(), quantity: '1', unit: 'tbsp', name: 'Chia seeds' },
      { id: crypto.randomUUID(), quantity: '1/2', unit: 'cup', name: 'Mixed berries (fresh or frozen)' },
      { id: crypto.randomUUID(), quantity: '1', unit: 'tsp', name: 'Honey or maple syrup (optional)' },
    ],
    steps: [
      { id: crypto.randomUUID(), text: 'Combine oats, milk, yogurt (if using), and chia seeds in a jar or container.' },
      { id: crypto.randomUUID(), text: 'Stir well to combine.' },
      { id: crypto.randomUUID(), text: 'Stir in berries and sweetener (if using).' },
      { id: crypto.randomUUID(), text: 'Cover and refrigerate overnight (at least 4 hours).' },
      { id: crypto.randomUUID(), text: 'Enjoy cold!' },
    ],
    createdAt: new Date('2024-01-02T11:00:00Z').toISOString(),
    updatedAt: new Date('2024-01-02T11:00:00Z').toISOString(),
  }
];

export const useRecipeData = () => {
  const [loading, setLoading] = useState(false); // Basic loading state
  const [error, setError] = useState(null);     // Basic error state

  const getRecipesFromStorageInternal = useCallback(() => {
    try {
      setError(null); // Clear previous errors
      const storedRecipes = localStorage.getItem(RECIPES_STORAGE_KEY);
      if (storedRecipes) {
        const parsedRecipes = JSON.parse(storedRecipes);
        if (Array.isArray(parsedRecipes)) {
          return parsedRecipes;
        }
        // If parsing results in non-array, it's an invalid state
        console.warn("Stored recipes are not an array, initializing with empty array.");
        setError(new Error("Stored recipes data is corrupted. Initializing with empty array."));
        localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify([])); // Initialize with empty
        return []; // Fallback
      }
      // No stored recipes, initialize with empty array
      // console.log("No recipes found in localStorage, initializing with empty array.");
      localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify([]));
      return [];
    } catch (err) {
      console.error("Error reading recipes from localStorage:", err);
      setError(err); // Set error state for the hook
      return []; // Fallback to empty array on error
    }
  }, []); // setError is stable, no direct deps needed for it here

  const [recipes, setRecipes] = useState(getRecipesFromStorageInternal);


  // Save recipes to localStorage whenever they change
  useEffect(() => {
    try {
      setError(null);
      localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify(recipes));
    } catch (err) {
      console.error("Error saving recipes to localStorage:", err);
      setError(err); // Use the hook's error state
    }
  }, [recipes]);

  // Effect to update state if localStorage changes elsewhere (e.g., another tab)
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === RECIPES_STORAGE_KEY) {
        // console.log("Recipe data changed in another tab. Reloading.");
        setRecipes(getRecipesFromStorageInternal());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [getRecipesFromStorageInternal]);


  // --- CRUD Operations ---

  const addRecipe = useCallback((newRecipeData) => {
    setLoading(true);
    setError(null);
    try {
      const recipeWithMeta = {
        ...newRecipeData,
        id: crypto.randomUUID(), // Generate unique ID
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        // Ensure ingredients and steps have IDs if they don't
        ingredients: (newRecipeData.ingredients || []).map(ing => ({ ...ing, id: ing.id || crypto.randomUUID() })),
        steps: (newRecipeData.steps || []).map(step => ({ ...step, id: step.id || crypto.randomUUID() })),
      };
      setRecipes(prevRecipes => [...prevRecipes, recipeWithMeta]);
      setLoading(false);
      return recipeWithMeta; // Return the created recipe with ID
    } catch (err) {
      console.error("Error adding recipe:", err);
      setError("Failed to add recipe.");
      setLoading(false);
      return null;
    }
  }, []);

  const getRecipeById = useCallback((id) => {
    return recipes.find(recipe => recipe.id === id);
  }, [recipes]);

  const updateRecipe = useCallback((id, updatedRecipeData) => {
    setLoading(true);
    setError(null);
    try {
      let found = false;
      const updatedRecipes = recipes.map(recipe => {
        if (recipe.id === id) {
          found = true;
          return {
            ...recipe,
            ...updatedRecipeData,
            updatedAt: new Date().toISOString(),
             // Ensure ingredients and steps have IDs if they don't
            ingredients: (updatedRecipeData.ingredients || recipe.ingredients || []).map(ing => ({ ...ing, id: ing.id || crypto.randomUUID() })),
            steps: (updatedRecipeData.steps || recipe.steps || []).map(step => ({ ...step, id: step.id || crypto.randomUUID() })),
          };
        }
        return recipe;
      });

      if (!found) {
        throw new Error(`Recipe with ID ${id} not found.`);
      }

      setRecipes(updatedRecipes);
      setLoading(false);
      return updatedRecipes.find(r => r.id === id); // Return the updated recipe
    } catch (err) {
      console.error("Error updating recipe:", err);
      setError("Failed to update recipe.");
      setLoading(false);
      return null;
    }
  }, [recipes]);

  const deleteRecipe = useCallback((id) => {
    setLoading(true);
    setError(null);
    try {
      const initialLength = recipes.length;
      const filteredRecipes = recipes.filter(recipe => recipe.id !== id);
      if (filteredRecipes.length === initialLength) {
         throw new Error(`Recipe with ID ${id} not found for deletion.`);
      }
      setRecipes(filteredRecipes);
      setLoading(false);
      return true; // Indicate success
    } catch (err) {
      console.error("Error deleting recipe:", err);
      setError("Failed to delete recipe.");
      setLoading(false);
      return false; // Indicate failure
    }
  }, [recipes]);

  return {
    recipes,
    loading,
    error,
    addRecipe,
    getRecipeById,
    updateRecipe,
    deleteRecipe,
  };
};