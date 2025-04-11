import React from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Trash2, PlusCircle } from 'lucide-react'; // Icons
import RecipeCard from './RecipeCard'; // Import RecipeCard
import RecipeSelectorModal from './RecipeSelectorModal'; // Import the modal
import { useRecipeData } from '../hooks/useRecipeData'; // Import recipe data hook

// Props expected: meal (object), index (number), onUpdateMeal (function), onRemoveMeal (function)
const MealEditor = ({ meal, index, onUpdateMeal, onRemoveMeal }) => {
  const { getRecipeById } = useRecipeData(); // Get function to fetch recipe details
  const [isRecipeSelectorOpen, setIsRecipeSelectorOpen] = React.useState(false);

  const handleNameChange = (e) => {
    onUpdateMeal(index, { ...meal, name: e.target.value });
  };

  const handleAddRecipes = (selectedRecipeIds) => {
    // Logic to add unique recipe IDs to the meal's recipeIds array
    const updatedRecipeIds = Array.from(new Set([...meal.recipeIds, ...selectedRecipeIds]));
    onUpdateMeal(index, { ...meal, recipeIds: updatedRecipeIds });
  };

  const handleRemoveRecipe = (recipeIdToRemove) => {
    const updatedRecipeIds = meal.recipeIds.filter(id => id !== recipeIdToRemove);
    onUpdateMeal(index, { ...meal, recipeIds: updatedRecipeIds });
  };

  // Fetch details for recipes in this meal
  const mealRecipes = React.useMemo(() => {
    return meal.recipeIds
      .map(id => getRecipeById(id))
      .filter(Boolean); // Filter out any recipes not found
  }, [meal.recipeIds, getRecipeById]);

  // Calculate meal totals
  const mealTotals = React.useMemo(() => {
    return mealRecipes.reduce((totals, recipe) => {
      const kcal = recipe.nutritionalInfo?.kcal || 0;
      const protein = recipe.nutritionalInfo?.protein || 0;
      totals.kcal += Number(kcal) || 0;
      totals.protein += Number(protein) || 0;
      return totals;
    }, { kcal: 0, protein: 0 });
  }, [mealRecipes]);

  return (
    <Card className="border border-muted">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <Input
          placeholder="Meal Name (e.g., Frokost)"
          value={meal.name}
          onChange={handleNameChange}
          className="text-lg font-semibold flex-grow mr-2"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemoveMeal(index)}
          aria-label="Remove Meal"
        >
          <Trash2 className="h-4 w-4 text-red-500" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <h4 className="text-sm font-medium mb-2">Oppskrifter</h4>
          {meal.recipeIds && meal.recipeIds.length > 0 ? (
            <div className="space-y-2">
              {/* Render RecipeCard for each recipe in the meal */}
              {mealRecipes.map(recipe => (
                 <div key={recipe.id} className="relative group border rounded p-1">
                    {/* Simplified display for within the meal editor */}
                    <div className="flex items-center space-x-2">
                        <img src={recipe.imageUrl || '/placeholder.png'} alt={recipe.name} className="h-10 w-10 object-cover rounded-sm" />
                        <div className="flex-grow">
                            <p className="text-sm font-medium truncate">{recipe.name}</p>
                            <p className="text-xs text-muted-foreground">
                                Kcal: {recipe.nutritionalInfo?.kcal || 'N/A'} | Prot: {recipe.nutritionalInfo?.protein || 'N/A'}g
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleRemoveRecipe(recipe.id)}
                            aria-label={`Remove ${recipe.name}`}
                        >
                            <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                    </div>
                 </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Ingen oppskrifter lagt til.</p>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => setIsRecipeSelectorOpen(true)} // Open modal
          >
            <PlusCircle className="mr-2 h-4 w-4" /> Legg til oppskrift
          </Button>
        </div>
        {/* TODO: Display calculated Kcal/Protein for this meal */}
        <div className="text-sm text-muted-foreground mt-2 pt-2 border-t">
          <span>Meal Totals - Kcal: {mealTotals.kcal.toFixed(0)}</span> | <span>Protein: {mealTotals.protein.toFixed(1)}g</span>
        </div>

        {/* Placeholder for Modal - to be implemented */}
        {isRecipeSelectorOpen && (
          <RecipeSelectorModal
            isOpen={isRecipeSelectorOpen}
            onClose={() => setIsRecipeSelectorOpen(false)}
            onSelectRecipes={handleAddRecipes}
            // Pass existing recipe IDs if needed to prevent re-selection?
            // existingRecipeIds={meal.recipeIds} // Optional prop for modal
          />
        )}
      </CardContent>
    </Card>
  );
};

export default MealEditor;