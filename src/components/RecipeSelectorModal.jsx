import React, { useState } from 'react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose, // Import DialogClose
} from './ui/dialog';
import RecipeListView from './RecipeListView'; // Reuse the existing list view
import { useRecipeData } from '../hooks/useRecipeData'; // To get the recipes

// Props expected: isOpen (boolean), onClose (function), onSelectRecipes (function)
const RecipeSelectorModal = ({ isOpen, onClose, onSelectRecipes }) => {
  const { recipes, loading, error } = useRecipeData(); // Fetch all recipes
  const [selectedRecipeIds, setSelectedRecipeIds] = useState([]);

  // --- Selection Handling ---
  // This is a placeholder. RecipeListView/RecipeCard needs modification
  // to support selection. For example, RecipeCard could get an `onSelect` prop.
  const handleToggleRecipeSelection = (recipeId) => {
    setSelectedRecipeIds(prevSelected =>
      prevSelected.includes(recipeId)
        ? prevSelected.filter(id => id !== recipeId)
        : [...prevSelected, recipeId]
    );
  };

  const handleConfirmSelection = () => {
    onSelectRecipes(selectedRecipeIds);
    setSelectedRecipeIds([]); // Reset selection after confirming
    onClose(); // Close the modal
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[80%] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Select Recipes</DialogTitle>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto p-1"> {/* Make content scrollable */}
          {loading && <p>Loading recipes...</p>}
          {error && <p className="text-red-500">Error loading recipes: {error}</p>}
          {!loading && !error && (
            <RecipeListView
              recipes={recipes}
              // --- Prop needed for selection ---
              // This is hypothetical, RecipeListView needs modification
              selectionMode={true}
              selectedRecipeIds={selectedRecipeIds}
              onToggleSelection={handleToggleRecipeSelection}
            />
          )}
        </div>
        <DialogFooter>
          <DialogClose asChild>
             <Button type="button" variant="outline">Cancel</Button>
          </DialogClose>
          <Button
            type="button"
            onClick={handleConfirmSelection}
            disabled={selectedRecipeIds.length === 0}
          >
            Add Selected ({selectedRecipeIds.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RecipeSelectorModal;