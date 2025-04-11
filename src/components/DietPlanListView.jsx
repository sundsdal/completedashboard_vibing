import React from 'react';
import { Link } from 'react-router-dom';
import { useDietPlanData } from '../hooks/useDietPlanData';
import { Button, buttonVariants } from './ui/button'; // Import variants
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card';
import { cn } from '../lib/utils'; // Import cn

// TODO: Decide on the actual routes later when updating App.jsx
const NEW_PLAN_ROUTE = '/diet-plans/new'; // Placeholder
const PLAN_DETAIL_ROUTE_BASE = '/diet-plans/'; // Placeholder (e.g., /diet-plans/:planId)

const DietPlanListView = () => {
  const { plans, loading, error, deletePlan } = useDietPlanData();

  const handleDelete = (planId, planName) => {
    // Optional: Add confirmation dialog
    if (window.confirm(`Are you sure you want to delete the plan "${planName}"?`)) {
      deletePlan(planId);
      // TODO: Add user feedback (e.g., toast notification)
    }
  };

  return (
    <div className="p-4 md:p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Diet Plans</h1>
        <Link
          to={NEW_PLAN_ROUTE}
          className={cn(buttonVariants({ variant: 'default' }))}
        >
          Create New Plan
        </Link>
      </div>

      {loading && <p>Loading plans...</p>}
      {error && <p className="text-red-500">Error loading plans: {error}</p>}

      {!loading && !error && (
        <>
          {plans.length === 0 ? (
            <p className="text-muted-foreground">No diet plans created yet.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {plans.map((plan) => (
                <Card key={plan.id}>
                  <CardHeader>
                    <CardTitle>{plan.name || 'Untitled Plan'}</CardTitle>
                    <CardDescription>
                      {/* Display client name if available, or ID */}
                      Client: {plan.clientId || 'N/A'} | Meals: {plan.meals?.length || 0}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {/* Optionally display start/end dates or other info */}
                    <p className="text-sm text-muted-foreground">
                      {plan.startDate && `Starts: ${plan.startDate}`}
                      {plan.endDate && ` | Ends: ${plan.endDate}`}
                    </p>
                  </CardContent>
                  <CardFooter className="flex justify-end space-x-2">
                     <Link
                       to={`${PLAN_DETAIL_ROUTE_BASE}${plan.id}`} // Link to detail/edit view
                       className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                     >
                       View/Edit
                     </Link>
                     <Button
                       variant="destructive"
                       size="sm"
                       onClick={() => handleDelete(plan.id, plan.name)}
                     >
                       Delete
                     </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DietPlanListView;