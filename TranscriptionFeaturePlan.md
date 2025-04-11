# Transcription Feature Enhancement Plan

## 1. Overview

This plan outlines the steps to enhance the existing transcription functionality by adding:
*   A dedicated "Transcriptions" section in the sidebar.
*   Persistent storage of transcription sessions.
*   A view to display past transcriptions.
*   A "Prompt Manager" to create, manage, and run custom LLM prompts (using Gemini) against selected transcriptions.
*   Initial storage will use the browser's `localStorage`.

## 2. Data Storage (Local Storage)

*   **Mechanism:** Browser's `localStorage`.
*   **Transcriptions Key:** `transcriptions`
    *   **Structure:** Array of objects `[{ id, timestamp, text }, ...]`.
    *   `id`: Unique identifier (e.g., timestamp or UUID).
    *   `timestamp`: ISO string or number representing save time.
    *   `text`: Full transcribed text.
*   **Prompts Key:** `prompts`
    *   **Structure:** Array of objects `[{ id, name, author, promptText }, ...]`.
    *   `id`: Unique identifier.
    *   `name`: User-defined name (e.g., "Standard SOAP Note").
    *   `author`: User-defined author (e.g., "Livv Health", "Audun Finstad").
    *   `promptText`: The actual prompt template.
*   **Initial Data:** Logic will be added to seed `localStorage` with default prompts ("Standard SOAP Note" by Livv Health, "Lifestyle consultation summary" by Audun Finstad) if the `prompts` key is empty.

## 3. Core Logic Modifications

*   **Saving Transcriptions:** Modify the transcription stop logic (likely triggered via `handleStopTranscriptionSession`) to create a transcription object and add it to the `transcriptions` array in `localStorage`.
*   **Data Access Hooks (Recommended):**
    *   `useTranscriptionStore`: Encapsulates `localStorage` reads/writes for transcriptions (`getTranscriptions`, `addTranscription`, `getTranscriptionById`).
    *   `usePromptStore`: Encapsulates `localStorage` reads/writes for prompts (`getPrompts`, `addPrompt`, `updatePrompt`, `deletePrompt`).
*   **LLM Interaction:** Utilize the existing `genAI` instance. Create a helper function (e.g., in `src/utils/aiGeneration.js` or within `PromptManager`) to take transcription text and a prompt, call the Gemini API, and return the result.

## 4. UI Components & Routing

*   **Sidebar (`Sidebar.jsx`):**
    *   Add `NavLink` for "Transcriptions" linking to `/transcriptions`.
    *   Use `MicrophoneIcon` or `QueueListIcon` (TBD).
*   **Routing (`App.jsx`):**
    *   Add routes within `MainLayout`:
        *   `/transcriptions`: `TranscriptionListView`
        *   `/transcriptions/:transcriptionId`: `TranscriptionDetailView`
        *   (Potentially routes or modals for `PromptForm`).
*   **New Components:**
    *   **`TranscriptionListView.jsx`:** Fetches/displays list from `localStorage` via hook, links to detail view.
    *   **`TranscriptionDetailView.jsx`:** Fetches/displays specific transcription via hook, renders `PromptManager`.
    *   **`PromptManager.jsx`:** Fetches/displays prompts via hook. Handles CRUD UI for prompts (calling `PromptForm`). Includes free-form input. Handles "Run" logic (calling LLM interaction function). Displays LLM output.
    *   **`PromptForm.jsx`:** Form (modal or view) for creating/editing prompts (Name, Author, Prompt Text). Uses hook to save to `localStorage`.

## 5. Workflow Diagram

```mermaid
graph TD
    subgraph Recording & Saving
        A[User Clicks Stop Record] --> B(handleStopTranscriptionSession);
        B --> C{Generate ID & Timestamp};
        C --> D[Get Final Transcription Text];
        D --> E{Save {id, timestamp, text} to localStorage};
    end

    subgraph Viewing Transcriptions
        F[User Clicks 'Transcriptions' in Sidebar] --> G(Navigate to /transcriptions);
        G --> H[TranscriptionListView];
        H -- Reads transcriptions --> I([localStorage: transcriptions]);
        H --> J{Display List};
        J -- User Clicks Session --> K(Navigate to /transcriptions/:id);
        K --> L[TranscriptionDetailView];
        L -- Reads specific transcription --> I;
        L --> M{Display Transcription Text};
        L --> N[Render PromptManager];
    end

    subgraph Prompt Management
        N -- Reads prompts --> O([localStorage: prompts]);
        N --> P{Display Prompt List + Free-form Input};
        P -- CRUD Actions --> Q[PromptForm / Inline Edit];
        Q -- Saves/Updates --> O;
        P -- User Clicks 'Run' --> R{Get Transcription Text & Prompt};
        R --> S[Call Gemini API];
        S --> T{Display Generated Output};
    end

    style I fill:#f9f,stroke:#333,stroke-width:2px;
    style O fill:#f9f,stroke:#333,stroke-width:2px;
    style E fill:#ccf,stroke:#333,stroke-width:2px;
    style Q fill:#ccf,stroke:#333,stroke-width:2px;
    style S fill:#ccf,stroke:#333,stroke-width:2px;