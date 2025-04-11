# Plan: Diet Plan Creator Feature

**Goal:**

Implement a new feature allowing clinicians to create, view, edit, and manage multi-day Diet Plans for patients. A Diet Plan will consist of general information, nutritional goals (Kcal, Protein), defined Meals for each day, and Recipes assigned to those meals from the existing Recipe Library.

**Proposed Implementation Steps:**

1.  **Data Structures:**
    *   Define a `DietPlan` object structure:
        *   `id`: Unique identifier.
        *   `name`: Plan name (e.g., "Weight Loss Plan - John Doe").
        *   `clientId`: ID of the associated client/patient.
        *   `messageToClient`: Optional message.
        *   `language`: Selected language (e.g., 'Norsk', 'English').
        *   `startDate`, `endDate`: Plan duration.
        *   `dailyKcalGoal`, `dailyProteinGoal`: Target nutritional values.
        *   `hideKcal`, `hideProtein`: Booleans to control visibility for the client.
        *   `meals`: An array of `Meal` objects.
    *   Define a `Meal` object structure:
        *   `id`: Unique identifier for the meal instance within the plan.
        *   `name`: Meal name (e.g., "Frokost", "Lunsj", "Middag").
        *   `recipeIds`: An array containing the IDs of recipes assigned to this meal.

2.  **UI Components (`src/components/`):**
    *   **`DietPlanListView.jsx`**: Displays a list of existing diet plans (needs a place in the UI, maybe linked from a patient's profile or a new top-level "Diet Plans" section). Includes a "Create New Plan" button.
    *   **`DietPlanForm.jsx`**: The main component for creating and editing a Diet Plan, matching the layout in your screenshots. It will manage the overall state of the plan being edited.
        *   **General Information Section**: Inputs for Name, Client (dropdown), Message, Language (dropdown), Start/End Dates, Tags.
        *   **Goals Section**: Inputs for Daily Kcal/Protein, checkboxes to hide these values.
        *   **Meals Section**:
            *   Displays a list of `MealEditor` components.
            *   "Legg til måltid" (Add Meal) button.
            *   Displays calculated total Kcal/Protein for the plan based on added meals/recipes.
    *   **`MealEditor.jsx`**: A sub-component within `DietPlanForm` for managing a single meal.
        *   Input for Meal Name.
        *   "Legg til oppskrift" (Add Recipe) button, which triggers the `RecipeSelectorModal`.
        *   Displays a list of recipes added to this meal (using `RecipeCard` or similar), with a button to remove each recipe.
        *   Displays calculated Kcal/Protein for this specific meal.
        *   Delete Meal button.
    *   **`RecipeSelectorModal.jsx`**: A modal dialog that allows searching/browsing the existing `RecipeListView` and selecting one or more recipes to add to the current `MealEditor`.
    *   **`DietPlanDetailView.jsx`**: A read-only view displaying the full details of a saved Diet Plan, including all meals and their assigned recipes.

3.  **Routing (`src/App.jsx`):**
    *   Decide on the URL structure. Examples:
        *   Patient-centric: `/patients/:patientId/diet-plans`, `/patients/:patientId/diet-plans/new`, `/patients/:patientId/diet-plans/:planId/edit`
        *   Feature-centric: `/diet-plans`, `/diet-plans/new`, `/diet-plans/:planId`, `/diet-plans/:planId/edit`
    *   Add the necessary `<Route>` definitions.

4.  **State Management & Data Persistence:**
    *   Create a new hook `useDietPlanData.js` for CRUD (Create, Read, Update, Delete) operations on `DietPlan` objects.
    *   This hook will need to interact with `useRecipeData.js` to fetch details (like nutritional info) for recipes included in a plan.
    *   Persist `DietPlan` data, likely using `localStorage` initially, similar to how recipes are handled.

5.  **Calculations:**
    *   Implement logic within `MealEditor` and `DietPlanForm` to calculate and display the sum of Kcal/Protein based on the nutritional information fetched for the added recipes.

**Visual Flow (Mermaid Diagram):**

```mermaid
graph TD
    subgraph User Flow - Diet Plan Management
        A[User navigates to Diet Plans List (e.g., via Patient Profile)] --> B(DietPlanListView Renders);
        B -- User clicks "Create New Plan" --> C[Router Navigates to Create Form];
        C --> D[DietPlanForm (Create Mode) Renders];
        D -- User fills General Info & Goals --> E{Manages Meals};
        E -- User clicks "Add Meal" --> F[MealEditor component added];
        F -- User names meal & clicks "Add Recipe" --> G[RecipeSelectorModal Opens];
        G -- User selects Recipes & Confirms --> H[Recipes added to MealEditor];
        H --> F; % Back to editing the meal
        F -- Meal configured --> E; % Back to managing meals
        E -- User Saves Plan --> I[Save Diet Plan Data via useDietPlanData];
        I --> B; % Redirect back to list

        B -- User clicks existing Plan --> J[Router Navigates to Detail/Edit View];
        J --> K[DietPlanForm (Edit Mode) Renders / DietPlanDetailView Renders]; % Combined Edit/View or separate
        K -- User Edits & Saves --> L[Update Diet Plan Data via useDietPlanData];
        L --> B; % Redirect back to list
        K -- User clicks "Delete" --> M[Delete Diet Plan Data via useDietPlanData];
        M --> B; % Redirect back to list
    end

    subgraph Data Handling
        P[Diet Plan Data (localStorage)]
        Q[Recipe Data (localStorage - via useRecipeData)]
        B --> P;
        K --> P;
        I --> P;
        L --> P;
        M --> P;
        G --> Q; % Recipe Selector needs recipe list
        H --> Q; % Meal Editor needs recipe details for display/calculation
        K --> Q; % Detail/Edit view needs recipe details
    end

    subgraph Key Components
        D --- F; % Form contains Meal Editors
        F --- G; % Meal Editor triggers Recipe Selector
        K --- F; % Edit form also contains Meal Editors
    end

    style P fill:#ccf,stroke:#333,stroke-width:2px
    style Q fill:#f9f,stroke:#333,stroke-width:2px