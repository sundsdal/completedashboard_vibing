import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Checkbox } from './ui/checkbox'; // Assuming Checkbox exists or will be added
import MealEditor from './MealEditor'; // Import the MealEditor component
import { useDietPlanData } from '../hooks/useDietPlanData'; // Import the hook
import { useRecipeData } from '../hooks/useRecipeData'; // Import recipe data hook

const DietPlanForm = () => {
  const { planId } = useParams(); // For editing existing plans
  const navigate = useNavigate();
  const { getPlanById, savePlan, updatePlan } = useDietPlanData();
  const { getRecipeById } = useRecipeData(); // Get recipe fetch function
  const isEditing = Boolean(planId);

  const [plan, setPlan] = useState({
    id: planId || Date.now().toString(), // Generate ID for new plans
    name: '',
    clientId: '', // Assuming client IDs are available, maybe fetched elsewhere
    messageToClient: '',
    language: 'Norsk', // Default based on screenshot
    startDate: new Date().toISOString().split('T')[0], // Default to today
    endDate: '',
    dailyKcalGoal: 0,
    dailyProteinGoal: 0,
    hideKcal: false,
    hideProtein: false,
    meals: [], // Array of Meal objects
    // Add tags if needed based on UI: tags: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEditing) {
      setLoading(true);
      // Fetch existing plan data using getPlanById(planId) from the hook
      const existingPlan = getPlanById(planId);
      if (existingPlan) {
        // Ensure meals array exists, default to empty array if not
        setPlan({ ...existingPlan, meals: existingPlan.meals || [] });
        setError(null);
      } else {
        setError(`Diet plan with ID ${planId} not found.`);
        // Optionally navigate back or show a persistent error
        // navigate('/diet-plans');
      }
      setLoading(false);
    }
  }, [planId, isEditing, getPlanById]); // Add getPlanById dependency

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPlan(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setPlan(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (name, checked) => {
     setPlan(prev => ({ ...prev, [name]: checked }));
  };

  // --- Meal Management Functions ---
  const addMeal = () => {
    const newMeal = {
      id: `meal_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`, // Unique ID
      name: '',
      recipeIds: [],
    };
    setPlan(prev => ({ ...prev, meals: [...prev.meals, newMeal] }));
  };

  const handleUpdateMeal = (index, updatedMealData) => {
    setPlan(prev => {
      const updatedMeals = [...prev.meals];
      updatedMeals[index] = updatedMealData;
      return { ...prev, meals: updatedMeals };
    });
  };

  const handleRemoveMeal = (index) => {
    setPlan(prev => ({
      ...prev,
      meals: prev.meals.filter((_, i) => i !== index),
    }));
  };
  // --- End Meal Management ---

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isEditing) {
        updatePlan(plan); // Use the hook function
        console.log("Updating plan:", plan);
      } else {
        savePlan(plan); // Use the hook function
        console.log("Saving new plan:", plan);
      }
      setLoading(false);
      // Navigate back to list or detail view after save/update
      navigate('/diet-plans'); // Navigate back after save/update
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  // Calculate total Kcal/Protein for the entire plan
  const planTotals = React.useMemo(() => {
    let totalKcal = 0;
    let totalProtein = 0;

    plan.meals.forEach(meal => {
      meal.recipeIds.forEach(recipeId => {
        const recipe = getRecipeById(recipeId);
        if (recipe) {
          totalKcal += Number(recipe.nutritionalInfo?.kcal || 0);
          totalProtein += Number(recipe.nutritionalInfo?.protein || 0);
        }
      });
    });

    return { kcal: totalKcal, protein: totalProtein };
  }, [plan.meals, getRecipeById]);

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-4 md:p-6">
      <h1 className="text-2xl font-bold mb-4">{isEditing ? 'Oppdater plan' : 'Opprett ny plan'}</h1>

      {/* General Information Section */}
      <Card>
        <CardHeader>
          <CardTitle>Generell informasjon</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Navn på kostholdsplan</Label>
              <Input id="name" name="name" value={plan.name} onChange={handleInputChange} required />
            </div>
            <div>
              <Label htmlFor="clientId">Velg Kunde</Label>
              {/* Replace with actual client selection logic */}
              <Select name="clientId" value={plan.clientId} onValueChange={(value) => handleSelectChange('clientId', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Velg kunde..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="client1">Entirebody</SelectItem> {/* Placeholder */}
                  <SelectItem value="client2">Test Client 2</SelectItem> {/* Placeholder */}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="messageToClient">Melding til kunde</Label>
            <Textarea id="messageToClient" name="messageToClient" value={plan.messageToClient} onChange={handleInputChange} />
          </div>
          <div>
            <Label htmlFor="language">Velg språk</Label>
             <Select name="language" value={plan.language} onValueChange={(value) => handleSelectChange('language', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Velg språk..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Norsk">Norsk</SelectItem>
                  <SelectItem value="English">English</SelectItem>
                </SelectContent>
              </Select>
          </div>
           {/* TODO: Add Tag input if needed */}
        </CardContent>
      </Card>

      {/* Goals Section */}
      <Card>
         <CardHeader>
           <CardTitle>Mål</CardTitle>
         </CardHeader>
         <CardContent className="space-y-4">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
               <Label htmlFor="dailyKcalGoal">Daglig kcal</Label>
               <Input id="dailyKcalGoal" name="dailyKcalGoal" type="number" value={plan.dailyKcalGoal} onChange={handleInputChange} />
               <div className="flex items-center space-x-2 mt-2">
                 <Checkbox id="hideKcal" name="hideKcal" checked={plan.hideKcal} onCheckedChange={(checked) => handleCheckboxChange('hideKcal', checked)} />
                 <Label htmlFor="hideKcal">Skjul kcal</Label>
               </div>
             </div>
             <div>
               <Label htmlFor="dailyProteinGoal">Daglig protein</Label>
               <Input id="dailyProteinGoal" name="dailyProteinGoal" type="number" value={plan.dailyProteinGoal} onChange={handleInputChange} />
                <div className="flex items-center space-x-2 mt-2">
                 <Checkbox id="hideProtein" name="hideProtein" checked={plan.hideProtein} onCheckedChange={(checked) => handleCheckboxChange('hideProtein', checked)} />
                 <Label htmlFor="hideProtein">Skjul protein</Label>
               </div>
             </div>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="startDate">Startdato</Label>
                <Input id="startDate" name="startDate" type="date" value={plan.startDate} onChange={handleInputChange} />
              </div>
              <div>
                <Label htmlFor="endDate">Sluttdato</Label>
                <Input id="endDate" name="endDate" type="date" value={plan.endDate} onChange={handleInputChange} />
              </div>
           </div>
           {/* TODO: Add "Andre alternativer" checkbox if needed */}
         </CardContent>
      </Card>

      {/* Meals Section - Placeholder */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Måltider</CardTitle>
          <Button type="button" onClick={addMeal} variant="outline">Legg til måltid</Button>
        </CardHeader>
        <CardContent>
          {plan.meals.length === 0 ? (
            <p className="text-muted-foreground">Ingen måltider lagt til ennå.</p>
          ) : (
            <div className="space-y-4">
              {plan.meals.map((meal, index) => (
                <MealEditor
                  key={meal.id} // Use meal's unique ID as key
                  meal={meal}
                  index={index}
                  onUpdateMeal={handleUpdateMeal} // Pass update function
                  onRemoveMeal={handleRemoveMeal} // Pass remove function
                />
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter className="text-sm text-muted-foreground border-t pt-3">
            Plan Totals - Kcal: {planTotals.kcal.toFixed(0)} | Protein: {planTotals.protein.toFixed(1)}g
        </CardFooter>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-2">
         <Button type="button" variant="outline" onClick={() => navigate(-1)}>Avbryt</Button>
         <Button type="submit" disabled={loading}>
           {loading ? 'Lagrer...' : (isEditing ? 'Lagre endringer' : 'Lagre plan')}
         </Button>
      </div>

      {error && <p className="text-red-500">Error: {error}</p>}
    </form>
  );
};

export default DietPlanForm;