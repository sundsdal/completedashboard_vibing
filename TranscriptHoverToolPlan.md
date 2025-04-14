# Real-time Transcript Monitoring Tool ("Hover Tool") - Architectural Plan (Revised)

This document outlines the revised architecture for the Real-time Transcript Monitoring Tool. This version integrates with the existing `useAnalysisQuery` hook for data processing and display, using Gemini for intelligent query extraction from the live transcript.

## 1. Component Creation & Placement

*   **New Component:** Create `src/components/TranscriptHoverTool.jsx`.
*   **Integration:** Integrate this component into `src/components/MainLayout.jsx`.
*   **Props/Context:** `MainLayout` (or a shared context) must provide `TranscriptHoverTool` with:
    *   The live `transcriptionText` state (from `App.jsx`).
    *   Access to the `submitAnalysisQuery` function from the `useAnalysisQuery` hook instance.
    *   Access to the `displayPlan`, `analysisLoading`, and `analysisError` state variables from the same `useAnalysisQuery` hook instance.

## 2. UI

*   **Appearance:** Renders a small, persistent UI element (`position: fixed`).
*   **Content:** Primarily displays results based on the `displayPlan` received from `useAnalysisQuery`, adapting existing components for compact rendering.

## 3. Polling & Overlap

*   **Mechanism:** Use `useEffect` and `setInterval` (e.g., 10-15 seconds) within `TranscriptHoverTool.jsx`. Clear the interval on unmount.
*   **Segment:** Inside the interval, retrieve the *last N seconds or characters* of the `transcriptionText` prop (e.g., last 30 seconds of text or last 500 characters) to provide context and overlap.

## 4. Query Extraction using Gemini

*   **Model:** Use `gemini-1.5-flash`.
*   **Prompt:** Define a specific prompt instructing the model to:
    *   Analyze the provided transcript segment.
    *   Identify any clear, actionable query/topic related to patient data (metrics, conditions, document contents).
    *   Extract the query concisely.
    *   Determine if this represents a *change in topic* compared to the previous segment's focus.
    *   Indicate if the query likely requires searching document content.
    *   Output: JSON, e.g., `{ "extractedQuery": "query text or null", "topicChanged": true/false, "requiresDocumentSearch": true/false }`.
*   **State:** Maintain internal state in `TranscriptHoverTool` for `previousExtractedQuery`.
*   **Execution:** Call the Gemini model within the interval function using the latest transcript segment and potentially the `previousExtractedQuery` for context.

## 5. Triggering `useAnalysisQuery`

*   **Condition:** After receiving the Gemini response, check if `extractedQuery` is not null AND `topicChanged` is true (or if it's the first valid query).
*   **Action:** If conditions met, call the `submitAnalysisQuery` function (obtained via props/context) with a payload like:
    ```javascript
    submitAnalysisQuery({
        prompt: result.extractedQuery,
        includeHealthRecord: result.requiresDocumentSearch
        // files: [] // Typically no user files needed here
    });
    ```

## 6. Displaying Results via Existing Components

*   **Monitoring:** `TranscriptHoverTool` monitors `displayPlan`, `analysisLoading`, `analysisError` from `useAnalysisQuery` (via props/context).
*   **Loading/Error:** Display loading indicators or error messages within the Hover Tool based on `analysisLoading` and `analysisError`.
*   **Results:** When `displayPlan` updates:
    *   Iterate through the `displayPlan` array.
    *   Render the corresponding component (`AnalysisChart` or `DocumentSearchResults`).
    *   **Adaptation Required:** Modify or wrap `AnalysisChart` and `DocumentSearchResults` to render compactly within the Hover Tool UI (e.g., via a `size="compact"` prop or wrapper components like `CompactAnalysisChart`).

## 7. Styling

*   Add CSS for the fixed positioning and base layout of `TranscriptHoverTool`.
*   Add specific CSS to ensure `AnalysisChart` and `DocumentSearchResults` render compactly within the tool.

## 8. Mermaid Diagram: Revised Data Flow

```mermaid
graph TD
    subgraph AppContextOrParent [App Context or Higher Component]
        AQ[useAnalysisQuery Instance]
        AQ -- submitAnalysisQuery --> AQ_Logic(Hook Logic)
        AQ_Logic -- Updates --> DP(displayPlan State)
        AQ_Logic -- Updates --> AL(analysisLoading State)
        AQ_Logic -- Updates --> AE(analysisError State)
    end

    subgraph App.jsx
        T[useSpeechmaticsTranscription] --> TT(transcriptionText State)
        TT --> ML[MainLayout]
    end

    subgraph MainLayout.jsx
        ML -- transcriptionText --> HT[TranscriptHoverTool]
        ML -- submitAnalysisQuery (from AQ) --> HT
        ML -- displayPlan (from DP) --> HT
        ML -- analysisLoading (from AL) --> HT
        ML -- analysisError (from AE) --> HT
    end

    subgraph TranscriptHoverTool.jsx
        HT -->|Every 10-15s| Poll(Polling Logic)
        Poll -->|Last N chars| Segment(Get Transcript Segment)
        Segment -->|Analyze Segment| GeminiQE(Call Gemini for Query Extraction)
        GeminiQE -->|{extractedQuery, topicChanged, requiresDocSearch}| QE_Result(Query Extraction Result)

        QE_Result -- If new/changed query --> TriggerAQ{Call submitAnalysisQuery}
        TriggerAQ -- prompt, includeHealthRecord --> AQ[useAnalysisQuery Instance]

        HT -- Monitors --> AL
        HT -- Monitors --> AE
        HT -- Monitors --> DP

        AL -- If true --> UI_Loading(Show Loading in Hover UI)
        AE -- If exists --> UI_Error(Show Error in Hover UI)
        DP -- If updated --> RenderResults{Render Compact Components}
        RenderResults --> CompA(Compact AnalysisChart)
        RenderResults --> CompB(Compact DocumentSearchResults)
        CompA --> UI(Update Hover Tool UI)
        CompB --> UI(Update Hover Tool UI)
    end

    style HT fill:#f9f,stroke:#333,stroke-width:2px
    style GeminiQE fill:#ccf,stroke:#333,stroke-width:1px
    style AQ fill:#fdc,stroke:#333,stroke-width:1px
    style CompA fill:#cfc,stroke:#333,stroke-width:1px
    style CompB fill:#cfc,stroke:#333,stroke-width:1px