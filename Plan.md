# Plan: Implement Document Search via Gemini PDF Processing

This plan outlines the steps to enable searching within uploaded PDF documents using Gemini's built-in PDF processing capabilities.

## Core Problem

The current implementation sends only filenames to the AI for document search queries, resulting in no findings as the AI lacks the document content.

## Revised Approach

Leverage Gemini's ability to process raw PDF data directly (provided as base64 inline data) to perform searches and return findings with page numbers. This eliminates the need for client-side PDF parsing.

## Implementation Steps

1.  **Pass Base64 Data to `useAnalysisQuery.js`:**
    *   The `fileDataForApi` (array of `{ mimeType: 'application/pdf', data: '<base64_string>' }`) is already created in `useConsultationFlow.js` and passed to `App.jsx`.
    *   Modify `App.jsx` to store this `fileDataForApi` in state (e.g., `rawFilesData`).
    *   Pass this `rawFilesData` down through the context provider managed by `MainLayout.jsx`.

2.  **Update AI Interaction in `useAnalysisQuery.js`:**
    *   Modify the `useAnalysisQuery` hook (`src/hooks/useAnalysisQuery.js`) to access the `rawFilesData` from the context.
    *   Update the `DISPLAY_PLAN_PROMPT` constant:
        *   Remove any references to pre-parsed text context.
        *   Ensure the prompt clearly instructs Gemini that the PDF documents are being provided as inline data alongside the prompt.
        *   Refine the instructions for the `DocumentSearchResults` task, explicitly telling Gemini to analyze the provided inline PDF documents and to ensure the `findings` array in its response includes the correct `source` filename and the accurate `pageNumber` where each finding occurred within the original PDF structure.
    *   Modify the `submitAnalysisQuery` function:
        *   When building the request for Gemini, include the `rawFilesData` as `inlineData` parts alongside the text prompt. Structure: `[{ text: prompt }, ...rawFilesData.map(f => ({ inlineData: f }))]`.

3.  **Display Analysis Results in `MainLayout.jsx`:**
    *   Modify `src/components/MainLayout.jsx`.
    *   Add component state to hold the `displayPlan` received from the `useAnalysisQuery` hook.
    *   Update `handleAnalysisQuerySubmitInternal` to set this state.
    *   Conditionally render `<DynamicDisplayView>` with the `displayPlan` and an `onBack` prop to clear the state and return to the previous view.

4.  **Enable Click-to-Navigate in `PdfPreviewModal.jsx`:**
    *   Modify `src/components/PdfPreviewModal.jsx`.
    *   Update its props to accept an `initialPage` number (which now comes directly from Gemini's response).
    *   Use `@react-pdf-viewer/core` capabilities (likely via `defaultLayoutPluginInstance` or viewer ref) to jump to the `initialPage`.

## Data Flow Diagram

```mermaid
graph TD
    subgraph Initialization
        A[User Uploads PDFs] --> B(useConsultationFlow: Read Files as Base64 -> RawFilesData);
        B --> C(App.jsx: Receives RawFilesData);
        C --> D(App.jsx: Store RawFilesData in State);
        D --> E(MainLayout: Provide RawFilesData via Context);
    end

    subgraph Query & Analysis
        F[User Submits Query via AnalysisPromptBar] --> G(MainLayout: Calls submitAnalysisQuery);
        G --> H(useAnalysisQuery: Reads RawFilesData from Context);
        H --> I(useAnalysisQuery: Builds Prompt & Attaches RawFilesData as inlineData);
        I --> J(useAnalysisQuery: Sends Prompt + inlineData to Gemini);
        J --> K(Gemini: Internally Parses PDFs, Searches -> Returns DisplayPlan with Findings & PageNumbers);
        K --> L(useAnalysisQuery: Receives DisplayPlan);
        L --> M(MainLayout: Stores DisplayPlan in State);
    end

    subgraph Result Display & Interaction
        M --> N(MainLayout: Renders DynamicDisplayView with DisplayPlan);
        N --> O(DynamicDisplayView: Renders DocumentSearchResults with Findings);
        O --> P(User Clicks Finding);
        P --> Q(DocumentSearchResults: Calls onOpenPreview(source, pageNum));
        Q --> R(DynamicDisplayView: Opens PdfPreviewModal with source & pageNum);
        R --> S(PdfPreviewModal: Receives initialPage prop);
        S --> T(PdfPreviewModal: Uses @react-pdf-viewer API to jump to initialPage);
    end

    style I fill:#f9d,stroke:#333,stroke-width:2px;
    style K fill:#ccf,stroke:#333,stroke-width:2px;
    style M fill:#f9d,stroke:#333,stroke-width:2px;
    style S fill:#f9d,stroke:#333,stroke-width:2px;
    style T fill:#f9d,stroke:#333,stroke-width:2px;