
import React from 'react';
import { Link } from 'react-router-dom';
import RecipeCard from './RecipeCard'; // Import the actual RecipeCard component


const RecipeListView = ({
  recipes,
  selectionMode = false, // Default to false
  selectedRecipeIds = [], // Default to empty array
  onToggleSelection = () => {}, // Default to no-op function
}) => {
  if (!recipes || recipes.length === 0) {
    return <p className="text-gray-500 mt-4">No recipes found. Add one to get started!</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
      {recipes.map(recipe => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          selectionMode={selectionMode}
          isSelected={selectedRecipeIds.includes(recipe.id)}
          onToggleSelection={onToggleSelection}
        />
      ))}
    </div>
  );
};

export default RecipeListView;