import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useRecipeData } from '../hooks/useRecipeData';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'; // For units etc.
import { TrashIcon, PlusCircleIcon } from '@heroicons/react/24/outline';

// Initial empty state for a new recipe
const initialRecipeState = {
  name: '',
  description: '',
  imageUrl: '',
  prepTime: { value: '', unit: 'minutes' },
  allergies: [], // Store as array of strings
  portions: '',
  tags: [], // Store as array of strings
  nutritionalInfo: {
    calories: '', protein: '', carbs: '', sugar: '',
    fat: '', saturatedFat: '', fiber: '', salt: ''
  },
  ingredients: [{ id: crypto.randomUUID(), quantity: '', unit: '', name: '' }],
  steps: [{ id: crypto.randomUUID(), text: '' }],
};

const RecipeForm = ({ mode = 'create' }) => {
  const { recipeId } = useParams();
  const navigate = useNavigate();
  const { addRecipe, getRecipeById, updateRecipe, loading, error } = useRecipeData();
  const [recipeData, setRecipeData] = useState(initialRecipeState);
  const [formError, setFormError] = useState(null);
  const [tagInput, setTagInput] = useState(''); // For adding tags
  const [allergyInput, setAllergyInput] = useState(''); // For adding allergies

  const isEditMode = mode === 'edit';

  // Fetch recipe data if in edit mode
  useEffect(() => {
    if (isEditMode && recipeId) {
      const existingRecipe = getRecipeById(recipeId);
      if (existingRecipe) {
        // Ensure all fields exist, merging with initial state for safety
        const mergedData = {
          ...initialRecipeState,
          ...existingRecipe,
          prepTime: { ...initialRecipeState.prepTime, ...existingRecipe.prepTime },
          nutritionalInfo: { ...initialRecipeState.nutritionalInfo, ...existingRecipe.nutritionalInfo },
          // Ensure ingredients/steps are arrays and have IDs
          ingredients: (existingRecipe.ingredients || []).map(ing => ({ ...ing, id: ing.id || crypto.randomUUID() })),
          steps: (existingRecipe.steps || []).map(step => ({ ...step, id: step.id || crypto.randomUUID() })),
          allergies: existingRecipe.allergies || [],
          tags: existingRecipe.tags || [],
        };
        setRecipeData(mergedData);
      } else {
        setFormError(`Recipe with ID ${recipeId} not found.`);
        // Optionally navigate back or show a persistent error
      }
    } else {
      // Reset form for create mode
      setRecipeData(initialRecipeState);
    }
  }, [mode, recipeId, getRecipeById, isEditMode]);

  // --- Handlers ---

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setRecipeData(prev => ({ ...prev, [name]: value }));
  };

  const handleNestedInputChange = (section, name, value) => {
    setRecipeData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [name]: value
      }
    }));
  };

  const handleListChange = (listName, index, field, value) => {
    setRecipeData(prev => {
      const newList = [...prev[listName]];
      newList[index] = { ...newList[index], [field]: value };
      return { ...prev, [listName]: newList };
    });
  };

  const addListItem = (listName) => {
    const newItem = listName === 'ingredients'
      ? { id: crypto.randomUUID(), quantity: '', unit: '', name: '' }
      : { id: crypto.randomUUID(), text: '' };
    setRecipeData(prev => ({
      ...prev,
      [listName]: [...prev[listName], newItem]
    }));
  };

  const removeListItem = (listName, index) => {
    setRecipeData(prev => ({
      ...prev,
      [listName]: prev[listName].filter((_, i) => i !== index)
    }));
  };

  // Tag/Allergy Handling
  const handleAddItemToList = (listName, inputState, setInputState) => {
    const item = inputState.trim();
    if (item && !recipeData[listName].includes(item)) {
      setRecipeData(prev => ({
        ...prev,
        [listName]: [...prev[listName], item]
      }));
      setInputState(''); // Clear input
    }
  };

  const handleRemoveItemFromList = (listName, itemToRemove) => {
     setRecipeData(prev => ({
        ...prev,
        [listName]: prev[listName].filter(item => item !== itemToRemove)
      }));
  };

  // --- Submission ---

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null); // Clear previous errors

    // Basic Validation (Example)
    if (!recipeData.name.trim()) {
      setFormError("Recipe name is required.");
      return;
    }

    // Convert numeric fields (optional, depends on desired strictness)
    const dataToSave = {
        ...recipeData,
        portions: recipeData.portions ? parseInt(recipeData.portions, 10) : null,
        prepTime: {
            ...recipeData.prepTime,
            value: recipeData.prepTime.value ? parseInt(recipeData.prepTime.value, 10) : null,
        },
        nutritionalInfo: Object.fromEntries(
            Object.entries(recipeData.nutritionalInfo).map(([key, value]) => [
                key, value ? parseFloat(value) : null
            ])
        ),
        // Filter out empty ingredients/steps before saving
        ingredients: recipeData.ingredients.filter(ing => ing.name.trim() !== ''),
        steps: recipeData.steps.filter(step => step.text.trim() !== ''),
    };


    let savedRecipe = null;
    if (isEditMode) {
      savedRecipe = updateRecipe(recipeId, dataToSave);
    } else {
      savedRecipe = addRecipe(dataToSave);
    }

    if (savedRecipe) {
      navigate(`/diet/${savedRecipe.id}`); // Navigate to detail view on success
    } else {
      setFormError(error || "Failed to save recipe. Please try again.");
    }
  };


  return (
    <form onSubmit={handleSubmit} className="p-4 md:p-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>{isEditMode ? 'Edit Recipe' : 'Create New Recipe'}</CardTitle>
          <CardDescription>
            {isEditMode ? `Editing "${recipeData.name || 'recipe'}"` : 'Fill in the details for the new recipe.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* General Information */}
          <fieldset className="space-y-4 border p-4 rounded-md">
            <legend className="text-lg font-semibold px-1">General Information</legend>
            <div>
              <Label htmlFor="name">Recipe Name</Label>
              <Input id="name" name="name" value={recipeData.name} onChange={handleInputChange} required />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" value={recipeData.description} onChange={handleInputChange} />
            </div>
            <div>
              <Label htmlFor="imageUrl">Image URL (Optional)</Label>
              <Input id="imageUrl" name="imageUrl" value={recipeData.imageUrl} onChange={handleInputChange} placeholder="https://example.com/image.jpg" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="prepTimeValue">Prep Time</Label>
                <Input
                  id="prepTimeValue"
                  name="value"
                  type="number"
                  min="0"
                  value={recipeData.prepTime.value}
                  onChange={(e) => handleNestedInputChange('prepTime', 'value', e.target.value)}
                  placeholder="e.g., 30"
                />
              </div>
              <div>
                <Label htmlFor="prepTimeUnit">Unit</Label>
                 <Select
                    value={recipeData.prepTime.unit}
                    onValueChange={(value) => handleNestedInputChange('prepTime', 'unit', value)}
                  >
                    <SelectTrigger id="prepTimeUnit">
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minutes">Minutes</SelectItem>
                      <SelectItem value="hours">Hours</SelectItem>
                    </SelectContent>
                  </Select>
              </div>
               <div>
                <Label htmlFor="portions">Portions / Servings</Label>
                <Input id="portions" name="portions" type="number" min="1" value={recipeData.portions} onChange={handleInputChange} placeholder="e.g., 4" />
              </div>
            </div>
             {/* Allergies */}
            <div>
                <Label htmlFor="allergyInput">Allergies (Optional)</Label>
                <div className="flex items-center gap-2">
                    <Input
                        id="allergyInput"
                        value={allergyInput}
                        onChange={(e) => setAllergyInput(e.target.value)}
                        placeholder="e.g., Nuts"
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddItemToList('allergies', allergyInput, setAllergyInput); } }}
                    />
                    <Button type="button" variant="outline" onClick={() => handleAddItemToList('allergies', allergyInput, setAllergyInput)}>Add</Button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                    {recipeData.allergies.map((allergy, index) => (
                        <span key={index} className="flex items-center bg-gray-100 text-gray-700 text-sm font-medium px-2.5 py-0.5 rounded">
                            {allergy}
                            <button type="button" onClick={() => handleRemoveItemFromList('allergies', allergy)} className="ml-1.5 text-gray-400 hover:text-gray-600">
                                &times;
                            </button>
                        </span>
                    ))}
                </div>
            </div>
          </fieldset>

          {/* Ingredients */}
          <fieldset className="space-y-4 border p-4 rounded-md">
            <legend className="text-lg font-semibold px-1">Ingredients</legend>
            {recipeData.ingredients.map((ing, index) => (
              <div key={ing.id} className="flex items-end gap-2">
                <div className="flex-1">
                  <Label htmlFor={`ing-name-${index}`} className="sr-only">Name</Label>
                  <Input id={`ing-name-${index}`} value={ing.name} onChange={(e) => handleListChange('ingredients', index, 'name', e.target.value)} placeholder="Ingredient Name" />
                </div>
                <div className="w-20">
                  <Label htmlFor={`ing-qty-${index}`} className="sr-only">Qty</Label>
                  <Input id={`ing-qty-${index}`} value={ing.quantity} onChange={(e) => handleListChange('ingredients', index, 'quantity', e.target.value)} placeholder="Qty" />
                </div>
                <div className="w-24">
                  <Label htmlFor={`ing-unit-${index}`} className="sr-only">Unit</Label>
                  <Input id={`ing-unit-${index}`} value={ing.unit} onChange={(e) => handleListChange('ingredients', index, 'unit', e.target.value)} placeholder="Unit (g, ml, pcs)" />
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => removeListItem('ingredients', index)} disabled={recipeData.ingredients.length <= 1}>
                  <TrashIcon className="h-5 w-5 text-red-500" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => addListItem('ingredients')}>
              <PlusCircleIcon className="h-4 w-4 mr-1" /> Add Ingredient
            </Button>
          </fieldset>

          {/* Steps */}
          <fieldset className="space-y-4 border p-4 rounded-md">
            <legend className="text-lg font-semibold px-1">Steps</legend>
            {recipeData.steps.map((step, index) => (
              <div key={step.id} className="flex items-start gap-2">
                <span className="pt-2 font-medium">{index + 1}.</span>
                <div className="flex-1">
                  <Label htmlFor={`step-text-${index}`} className="sr-only">Step Description</Label>
                  <Textarea id={`step-text-${index}`} value={step.text} onChange={(e) => handleListChange('steps', index, 'text', e.target.value)} placeholder="Describe this step..." />
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => removeListItem('steps', index)} disabled={recipeData.steps.length <= 1} className="mt-1">
                  <TrashIcon className="h-5 w-5 text-red-500" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => addListItem('steps')}>
              <PlusCircleIcon className="h-4 w-4 mr-1" /> Add Step
            </Button>
          </fieldset>

          {/* Nutritional Information */}
          <fieldset className="space-y-4 border p-4 rounded-md">
            <legend className="text-lg font-semibold px-1">Nutritional Information (per portion, optional)</legend>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.keys(initialRecipeState.nutritionalInfo).map(key => (
                <div key={key}>
                  <Label htmlFor={`nutri-${key}`} className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</Label>
                  <Input
                    id={`nutri-${key}`}
                    name={key}
                    type="number"
                    step="0.1"
                    min="0"
                    value={recipeData.nutritionalInfo[key]}
                    onChange={(e) => handleNestedInputChange('nutritionalInfo', key, e.target.value)}
                    placeholder="e.g., 10.5"
                  />
                </div>
              ))}
            </div>
          </fieldset>

           {/* Tags */}
            <fieldset className="space-y-4 border p-4 rounded-md">
                <legend className="text-lg font-semibold px-1">Tags (Optional)</legend>
                <div>
                    <Label htmlFor="tagInput">Add Tags</Label>
                    <div className="flex items-center gap-2">
                        <Input
                            id="tagInput"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            placeholder="e.g., Snack, Vegan"
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddItemToList('tags', tagInput, setTagInput); } }}
                        />
                        <Button type="button" variant="outline" onClick={() => handleAddItemToList('tags', tagInput, setTagInput)}>Add Tag</Button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                        {recipeData.tags.map((tag, index) => (
                            <span key={index} className="flex items-center bg-purple-100 text-purple-700 text-sm font-medium px-2.5 py-0.5 rounded">
                                {tag}
                                <button type="button" onClick={() => handleRemoveItemFromList('tags', tag)} className="ml-1.5 text-purple-400 hover:text-purple-600">
                                    &times;
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            </fieldset>

        </CardContent>
        <CardFooter className="flex justify-between items-center">
           <div>
             {formError && <p className="text-red-500 text-sm">{formError}</p>}
             {error && <p className="text-red-500 text-sm">Data saving error: {error}</p>}
           </div>
           <div className="flex gap-2">
            <Button type="button" variant="outline" asChild>
              <Link to={isEditMode ? `/diet/${recipeId}` : '/diet'}>Cancel</Link>
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : (isEditMode ? 'Update Recipe' : 'Create Recipe')}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </form>
  );
};

export default RecipeForm;