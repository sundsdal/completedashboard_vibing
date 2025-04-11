# Onboarding Forms Feature Plan

## 1. Goal

Replace the "Life-long learning" section in `src/components/ClinicView.jsx` with a new "Onboarding Forms" section. This section will allow clinicians to manage, create, edit, and simulate two types of questionnaires: Strict (rule-based with conditional logic) and AI Guided (prompt-based).

## 2. Data Structures

*   **`Questionnaire` (Base):**
    *   `id`: Unique identifier (e.g., UUID string)
    *   `title`: String (e.g., "Consultation (standard)")
    *   `type`: `'strict' | 'ai'`
    *   `creator`: String (e.g., "Livv")
    *   `createdAt`: Date/Timestamp
    *   `updatedAt`: Date/Timestamp
*   **`StrictQuestionnaire` (Extends `Questionnaire`):**
    *   `type`: `'strict'`
    *   `questions`: `Question[]` - An ordered list of questions.
*   **`AIQuestionnaire` (Extends `Questionnaire`):**
    *   `type`: `'ai'`
    *   `prompt`: String - The detailed prompt driving the questionnaire flow.
*   **`Question` (for Strict type):**
    *   `id`: Unique identifier (e.g., UUID string)
    *   `type`: `'short-text' | 'long-text' | 'multiple-choice' | 'single-choice' | 'range' | 'yes-no'`
    *   `text`: String - The question text presented to the patient.
    *   `options?`: `string[]` - Required for `multiple-choice` and `single-choice`.
    *   `min?`: `number` - Required for `range`.
    *   `max?`: `number` - Required for `range`.
    *   `conditionalQuestions?`: `{ condition: 'yes' | 'no', questions: Question[] }[]` - Nested questions triggered by a 'yes' or 'no' answer to a `yes-no` type question.
*   **`PatientProfile`:**
    *   `id`: Unique identifier (e.g., UUID string)
    *   `name`: String (e.g., "Average Patient", "Sleep Issues Profile")
    *   `description`: String - Detailed description used by Gemini for simulation.
*   **`SimulationResult` (Conceptual):**
    *   For Strict: A list of answered questions, showing the path taken.
    *   For AI: A transcript of the simulated conversation.

## 3. Core Components

*   **`ClinicView.jsx`:** Main page component. Holds state for questionnaires and profiles. Renders `OnboardingFormsSection`.
*   **`OnboardingFormsSection.jsx`:** Displays the list and create controls.
*   **`QuestionnaireList.jsx`:** Renders the list with items showing title, type (icon/text), creator, actions (Edit, Simulate, Delete).
*   **`QuestionnaireEditorModal.jsx`:** Modal/view for create/edit. Conditionally renders the correct editor.
    *   **`StrictQuestionnaireEditor.jsx`:** Notion-like UI for questions (types, params, conditionals, drag-drop). Includes `QuestionnaireSimulator`. Real-time saving.
    *   **`AiQuestionnaireEditor.jsx`:** Notion-like UI. Text area for prompt. Debounced simulated evaluation. Includes `QuestionnaireSimulator`. Real-time saving.
*   **`QuestionnaireSimulator.jsx`:** Contains `PatientProfileSelector`, "Simulate" button. Triggers simulation. Renders `SimulationDisplay`.
*   **`PatientProfileSelector.jsx`:** Select/add/edit/delete profiles.
*   **`SimulationDisplay.jsx`:** Shows simulation results.

## 4. State Management

*   **Initial Data:** Defined in `ClinicView.jsx` state (`useState`).
*   **In-Memory Storage:** Changes update state in `ClinicView` via prop functions.
*   **Editor State:** Managed locally within editors, syncing up to `ClinicView`.

## 5. Workflow & Logic

*   **Viewing:** `ClinicView` loads state -> renders `OnboardingFormsSection` -> `QuestionnaireList`.
*   **Creating:** Click "Create" -> `QuestionnaireEditorModal` opens -> new questionnaire added to state.
*   **Editing:** Click "Edit" -> `QuestionnaireEditorModal` opens with data -> changes update state.
*   **Strict Editor:** Add/edit/reorder questions, configure types/conditionals. State updates.
*   **AI Editor:** Edit prompt. Debounced evaluation simulation. State updates.
*   **Simulation:** Select profile -> Click "Simulate" -> Simulated Gemini call -> `SimulationDisplay` shows result.
*   **Profile Management:** Add/edit/delete profiles via `PatientProfileSelector` -> updates state.

## 6. Visual Concept (Mermaid Diagram)

```mermaid
graph TD
    subgraph ClinicView Component
        CV_State[("State: questionnaires[], patientProfiles[]")]
        OFS[OnboardingFormsSection]
        QL[QuestionnaireList]
        QEM[QuestionnaireEditorModal]
    end

    subgraph QuestionnaireEditorModal
        direction LR
        EditorType{Strict or AI?}
        SQE[StrictQuestionnaireEditor]
        AQE[AiQuestionnaireEditor]
        QS[QuestionnaireSimulator]

        EditorType -- Strict --> SQE
        EditorType -- AI --> AQE
        SQE --> QS
        AQE --> QS
    end

    subgraph QuestionnaireSimulator
        direction LR
        PPS[PatientProfileSelector]
        SimButton[Simulate Button]
        SimDisplay[SimulationDisplay]
        SimLogic(Simulated Gemini Call)

        PPS --> SimButton
        SimButton --> SimLogic
        SimLogic --> SimDisplay
    end

    CV_State --> OFS
    OFS --> QL
    QL -- Create/Edit --> QEM
    QEM -- Updates --> CV_State
    QS -- Uses/Updates Profiles --> CV_State
    PPS -- Manages --> CV_State

    %% Styling (Optional)
    classDef state fill:#f9f,stroke:#333,stroke-width:2px;
    class CV_State state;
```

## 7. Implementation Steps (Conceptual)

1.  Modify `ClinicView.jsx`: Remove old section, add state, render `OnboardingFormsSection`.
2.  Create `OnboardingFormsSection` & `QuestionnaireList`.
3.  Create `QuestionnaireEditorModal` structure.
4.  Implement `StrictQuestionnaireEditor` (basic).
5.  Implement `AiQuestionnaireEditor`.
6.  Implement `QuestionnaireSimulator` structure & `PatientProfileSelector`.
7.  Add basic simulation logic.
8.  Refine Strict Editor (conditionals, drag-drop).
9.  Refine AI Editor (evaluation feedback).
10. Refine Simulator (profile management, display).
11. Add icons & polish UI.

## 8. Future Considerations

*   Persistence (Backend/API)
*   Real Gemini Integration
*   Error Handling
*   UI/UX Refinements
*   Permissions/Roles