# Plan: Diet & Recipe Library Feature

This plan outlines the steps to add a new "Diet" section to the application, allowing clinicians to manage a library of recipes.

**User Requirements:**

*   A new top-level "Diet" link should appear in the main sidebar.
*   Clinicians will manually enter recipe details (name, description, ingredients, steps, nutritional info, tags, etc.) using a form.
*   Only clinicians should have access to view and manage recipes.

**Implementation Steps:**

1.  **Modify Sidebar (`src/components/Sidebar.jsx`):**
    *   Add a `NavLink` for `/diet` with an appropriate icon (e.g., `BookOpenIcon`) and title "Diet".
    *   Ensure styling matches existing links.

2.  **Update Routing (`src/App.jsx`):**
    *   Define new routes within the main `<Routes>`:
        *   `/diet`: Maps to `DietView`.
        *   `/diet/new`: Maps to `RecipeForm` (create mode).
        *   `/diet/:recipeId`: Maps to `RecipeDetailView`.
        *   `/diet/:recipeId/edit`: Maps to `RecipeForm` (edit mode).
    *   Import the required components.

3.  **Define Data Structure (`Recipe`):**
    *   Establish a consistent JavaScript object structure for recipes, including fields like `id`, `name`, `description`, `imageUrl`, `prepTime`, `allergies`, `portions`, `tags`, `nutritionalInfo` (object with specific fields), `ingredients` (array of objects), `steps` (array of objects), `createdAt`, `updatedAt`.

4.  **Create UI Components (`src/components/`):**
    *   **`DietView.jsx`:** Main view for `/diet`, displays title, "Add New Recipe" button, and renders `RecipeListView`. Fetches all recipes.
    *   **`RecipeListView.jsx`:** Renders `RecipeCard` components in a grid based on the `recipes` prop.
    *   **`RecipeCard.jsx`:** Displays recipe summary (image, name, time) and links to the detail view (`/diet/:recipeId`).
    *   **`RecipeDetailView.jsx`:** Displays full recipe details fetched by `recipeId`. Includes "Edit" and "Delete" buttons.
    *   **`RecipeForm.jsx`:** Handles recipe creation and editing. Uses UI components, manages form state, handles dynamic lists for ingredients/steps, validates, saves data, and navigates.

5.  **State Management & Data Persistence:**
    *   Implement utility functions or a hook (`useRecipeData.js`) for CRUD operations.
    *   Use `localStorage` for initial data persistence (`loadRecipes`, `saveRecipes`).
    *   Generate unique IDs for recipes and their sub-items (ingredients, steps).

**Visual Plan (Mermaid Diagram):**

```mermaid
graph TD
    subgraph User Flow
        A[User Clicks "Diet" in Sidebar] --> B(Router Navigates to /diet);
        B --> C[DietView Renders];
        C --> E[RecipeListView Renders];
        E -- Displays --> F[RecipeCard];

        subgraph Recipe Creation
            C -- User clicks "Add Recipe" --> G[Router Navigates to /diet/new];
            G --> H[RecipeForm (Create Mode) Renders];
            H -- User Saves --> I[Save Recipe Data];
            I --> B;
        end

        subgraph Recipe Viewing & Editing
            F -- User clicks Card --> J[Router Navigates to /diet/:recipeId];
            J --> K[RecipeDetailView Renders];
            K -- User clicks "Edit" --> L[Router Navigates to /diet/:recipeId/edit];
            L --> M[RecipeForm (Edit Mode) Renders];
            M -- User Saves --> N[Update Recipe Data];
            N --> J;
            K -- User clicks "Delete" --> O[Delete Recipe Data];
            O --> B;
        end
    end

    subgraph Data Handling
        P[Recipe Data (localStorage)]
        C --> P;
        K --> P;
        M --> P;
        I --> P;
        N --> P;
        O --> P;
    end

    subgraph Components
        C --- E;
        E --- F;
        H --- Q[UI Components e.g., Input, Button];
        K --- Q;
        M --- Q;
    end

    style P fill:#f9f,stroke:#333,stroke-width:2px