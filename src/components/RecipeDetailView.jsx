import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useRecipeData } from '../hooks/useRecipeData';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { ClockIcon, TrashIcon, PencilSquareIcon } from '@heroicons/react/24/outline';

const RecipeDetailView = () => {
  const { recipeId } = useParams();
  const navigate = useNavigate();
  const { getRecipeById, deleteRecipe, loading, error: dataError } = useRecipeData();
  const recipe = getRecipeById(recipeId);

  const handleDelete = () => {
    // TODO: Add confirmation dialog before deleting
    if (window.confirm(`Are you sure you want to delete the recipe "${recipe?.name || 'this recipe'}"?`)) {
      const success = deleteRecipe(recipeId);
      if (success) {
        navigate('/diet'); // Navigate back to the list after deletion
      } else {
        // Handle deletion error (e.g., show a notification)
        alert("Failed to delete recipe.");
      }
    }
  };

  if (loading) return <div className="p-4">Loading recipe details...</div>;
  if (dataError) return <div className="p-4 text-red-500">Error loading recipe: {dataError}</div>;
  if (!recipe) return <div className="p-4">Recipe not found.</div>;

  // Basic fallback for missing data
  const name = recipe.name || 'Unnamed Recipe';
  const description = recipe.description || 'No description available.';
  const prepTimeValue = recipe.prepTime?.value;
  const prepTimeUnit = recipe.prepTime?.unit || 'minutes';
  const portions = recipe.portions || '-';
  const allergies = recipe.allergies || [];
  const tags = recipe.tags || [];
  const ingredients = recipe.ingredients || [];
  const steps = recipe.steps || [];
  const nutritionalInfo = recipe.nutritionalInfo || {};

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          {/* Image */}
          {recipe.imageUrl && (
            <div className="mb-4 h-64 w-full bg-gray-100 rounded-md overflow-hidden">
              <img src={recipe.imageUrl} alt={name} className="h-full w-full object-cover" />
            </div>
          )}
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-3xl font-bold mb-2">{name}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </div>
            <div className="flex space-x-2 flex-shrink-0">
              <Button variant="outline" size="icon" asChild>
                <Link to={`/diet/${recipeId}/edit`} title="Edit Recipe">
                  <PencilSquareIcon className="h-5 w-5" />
                </Link>
              </Button>
              <Button variant="destructive" size="icon" onClick={handleDelete} title="Delete Recipe">
                <TrashIcon className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Meta Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-sm text-gray-600">
            {prepTimeValue && (
              <div className="flex items-center">
                <ClockIcon className="h-5 w-5 mr-2 text-gray-400" />
                <span>Prep: {prepTimeValue} {prepTimeUnit}</span>
              </div>
            )}
            <div><span className="font-medium">Portions:</span> {portions}</div>
            <div><span className="font-medium">Allergies:</span> {allergies.length > 0 ? allergies.join(', ') : 'None'}</div>
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag, index) => (
                  <Badge key={index} variant="secondary">{tag}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Ingredients */}
          {ingredients.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2">Ingredients</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm">
                {ingredients.map((ing) => (
                  <li key={ing.id}>{ing.quantity} {ing.unit} {ing.name}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Steps */}
          {steps.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2">Steps</h3>
              <ol className="list-decimal pl-5 space-y-2 text-sm">
                {steps.map((step) => (
                  <li key={step.id}>{step.text}</li>
                ))}
              </ol>
            </div>
          )}

          {/* Nutritional Info */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2">Nutritional Information (per portion)</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nutrient</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(nutritionalInfo).map(([key, value]) => (
                  <TableRow key={key}>
                    <TableCell className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</TableCell>
                    <TableCell className="text-right">{value ?? '-'}</TableCell>
                  </TableRow>
                ))}
                {Object.keys(nutritionalInfo).length === 0 && (
                   <TableRow><TableCell colSpan={2} className="text-center text-gray-500">No nutritional information provided.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Back Button */}
          <div className="mt-6">
             <Button variant="outline" asChild>
                <Link to="/diet">Back to Library</Link>
             </Button>
          </div>

        </CardContent>
      </Card>
    </div>
  );
};

export default RecipeDetailView;