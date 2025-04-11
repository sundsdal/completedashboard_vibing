import React from 'react';
import { Link } from 'react-router-dom';
import { useRecipeData } from '../hooks/useRecipeData';
import { buttonVariants } from './ui/button'; // Import variants
import { cn } from '../lib/utils'; // Import cn
import RecipeListView from './RecipeListView'; // Import the actual component

const DietView = () => {
  const { recipes, loading, error } = useRecipeData();

  return (
    <div className="p-4 md:p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Recipe Library</h1>
        {/* Style Link directly as a button */}
        <Link
          to="/clinic/diet/new"
          className={cn(buttonVariants({ variant: 'default' }))} // Apply button styles
        >
          Add New Recipe
        </Link>
      </div>

      {loading && <p>Loading recipes...</p>}
      {error && <p className="text-red-500">Error loading recipes: {error}</p>}

      {!loading && !error && <RecipeListView recipes={recipes} />}
    </div>
  );
};

export default DietView;