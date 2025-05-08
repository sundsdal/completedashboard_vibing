import React from 'react';
import { Link } from 'react-router-dom';
import RecipeListView from './RecipeListView';
import DietPlanListView from './DietPlanListView';
import { useRecipeData } from '../hooks/useRecipeData';
import { useDietPlanData } from '../hooks/useDietPlanData';
import { Button } from './ui/button';
import { PlusCircleIcon } from '@heroicons/react/24/outline';

const DietView = () => {
  const { recipes, loading, error } = useRecipeData();
  const { plans, loading: dietPlansLoading, error: dietPlansError, deletePlan } = useDietPlanData();

  return (
    <div className="p-4 md:p-6">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Recipe Library</h2>
          <Link to="/diet/new" className="inline-flex">
            <Button>
              <PlusCircleIcon className="h-5 w-5 mr-1" />
              Add Recipe
            </Button>
          </Link>
        </div>
        {loading && <p>Loading recipes...</p>}
        {error && <p className="text-red-500">Error loading recipes: {error.message}</p>}
        {!loading && !error && <RecipeListView recipes={recipes} />}
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Diet Plans</h2>
        {dietPlansLoading && <p>Loading diet plans...</p>}
        {dietPlansError && <p className="text-red-500">Error loading diet plans: {dietPlansError.message}</p>}
        {!dietPlansLoading && !dietPlansError && <DietPlanListView plans={plans} deletePlan={deletePlan} />}
      </div>
    </div>
  );
};

export default DietView;