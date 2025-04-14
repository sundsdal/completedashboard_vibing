# InsightsBox - Architectural Plan

This document outlines the architecture for the InsightsBox feature. This component monitors live transcriptions, uses Gemini to extract relevant queries, triggers the existing analysis pipeline, and displays results in a conditionally visible box in the lower-right corner.

## 1. Component Creation & Placement

*   **New Component:** Create `src/components/InsightsBox.jsx`.
*   **Integration:** Integrate this component into `src/components/MainLayout.jsx`.
*   **Props/Context:** `MainLayout` (or a shared context) must provide `InsightsBox` with:
    *   The live `transcriptionText` state (from `App.jsx`).
    *   Access to the `submitAnalysisQuery` function from the `useAnalysisQuery` hook instance.
    *   Access to the `displayPlan`, `analysisLoading`, and `analysisError` state variables from the same `useAnalysisQuery` hook instance.

## 2. UI & Conditional Visibility

*   **Appearance:** Renders a container (`div`) with fixed positioning (e.g., bottom: 20px; right: 20px;).
*   **Visibility State:** `InsightsBox` manages an internal `isVisible = useState(false)`.
*   **CSS Control:** The container's visibility is controlled via CSS based on the `isVisible` state (e.g., `display: none`/`block`, `opacity`).
*   **Show Trigger:** `isVisible` becomes `true` when `submitAnalysisQuery` is called due to a relevant transcript query OR when `analysisLoading` becomes true (if triggered by transcript) OR when `displayPlan` receives valid data originating from a transcript-triggered query. (Requires tracking query origin).
*   **Hide Trigger:** `isVisible` becomes `false` when:
    *   The user clicks an explicit close button (X) within the box.
    *   A timeout period (e.g., 30-60s) expires after results are shown without further relevant updates.
    *   (Optional) If the transcript progresses significantly without relevant queries.

## 3. Polling & Overlap

*   **Mechanism:** Use `useEffect` and `setInterval` (e.g., 10-15 seconds) within `InsightsBox.jsx`. Clear interval on unmount.
*   **Segment:** Retrieve the *last N seconds or characters* of `transcriptionText` (e.g., last 30s/500 chars) for context.

## 4. Query Extraction using Gemini

*   **Model:** Use `gemini-2.0-flash`.
*   **Prompt:** Define a specific prompt instructing the model to:
    *   Analyze the provided transcript segment.
    *   Identify any clear, actionable query/topic related to patient data.
    *   Extract the query concisely.
    *   Determine if this represents a *change in topic* from the previous focus.
    *   Indicate if the query likely requires document searching.
    *   Output: JSON, e.g., `{ "extractedQuery": "query text or null", "topicChanged": true/false, "requiresDocumentSearch": true/false }`.
*   **State:** Maintain internal state for `previousExtractedQuery`.
*   **Execution:** Call Gemini model within the interval.

## 5. Triggering `useAnalysisQuery`

*   **Condition:** New/changed relevant `extractedQuery` found by Gemini.
*   **Action:** Call `submitAnalysisQuery` (from props/context), potentially adding an `origin: 'transcript'` flag to differentiate calls if needed.
    ```javascript
    submitAnalysisQuery({
        prompt: result.extractedQuery,
        includeHealthRecord: result.requiresDocumentSearch,
        origin: 'transcript' // Optional flag
    });
    ```
*   **Visibility:** Set `isVisible = true` when this action occurs.

## 6. Displaying Results

*   **Monitoring:** `InsightsBox` monitors `analysisLoading`, `analysisError`, `displayPlan` (from props/context).
*   **Loading/Error:** Render loading indicators or error messages within the (visible) box.
*   **Results:** When `displayPlan` updates (and originated from transcript):
    *   Render adapted compact versions of `AnalysisChart` / `DocumentSearchResults`.
    *   **Adaptation Required:** Modify or wrap these components for compact display (e.g., `size="compact"` prop, wrapper components).

## 7. Hiding Logic Implementation

*   Implement the close button functionality.
*   Implement the results display timeout mechanism (using `setTimeout`/`clearTimeout`).

## 8. Styling

*   CSS for fixed positioning (bottom-right).
*   CSS for conditional visibility transitions.
*   CSS for compact rendering of display components.

## 9. Mermaid Diagram: InsightsBox Flow

```mermaid
graph TD
    subgraph AppContextOrParent [App Context or Higher Component]
        AQ[useAnalysisQuery Instance]
        AQ -- submitAnalysisQuery --> AQ_Logic(Hook Logic)
        AQ_Logic -- Updates --> DP(displayPlan State)
        AQ_Logic -- Updates --> AL(analysisLoading State)
        AQ_Logic -- Updates --> AE(analysisError State)
    end

    subgraph MainLayout.jsx
        ML --> IB[InsightsBox]
        ML -- Props/Context --> IB
    end

    subgraph InsightsBox.jsx
        IB -- Manages --> VisState{isVisible State}

        IB -->|Every 10-15s| Poll(Polling Logic)
        Poll -->|Last N chars| Segment(Get Transcript Segment)
        Segment -->|Analyze Segment| GeminiQE(Call Gemini 2.0 Flash)
        GeminiQE -->|{extractedQuery, topicChanged...}| QE_Result

        QE_Result -- If new/changed query --> TriggerAQ{Call submitAnalysisQuery}
        TriggerAQ -- payload --> AQ
        TriggerAQ -->|Sets true| VisState

        IB -- Monitors --> AL
        IB -- Monitors --> AE
        IB -- Monitors --> DP

        AL -- If true & origin=transcript --> SetVisibleTrue[Sets isVisible=true]
        DP -- If updated & origin=transcript --> SetVisibleTrue

        SetVisibleTrue --> RenderBox(Render Visible Box)
        RenderBox -- Contains --> LoadingErrorDisplay
        RenderBox -- Contains --> CompactResults(Compact AnalysisChart/DocSearch)

        UserClose[User Clicks Close] --> SetVisibleFalse[Sets isVisible=false]
        Timeout[Results Timeout] --> SetVisibleFalse

        VisState -- Controls --> BoxVisibility(Box CSS Display/Opacity)
    end

    style IB fill:#f9f,stroke:#333,stroke-width:2px
    style GeminiQE fill:#ccf,stroke:#333,stroke-width:1px
    style AQ fill:#fdc,stroke:#333,stroke-width:1px
    style VisState fill:#cff,stroke:#333,stroke-width:1px