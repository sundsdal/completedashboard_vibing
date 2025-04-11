import React, { useState, useEffect, useCallback } from 'react';
import { debounce } from 'lodash';
import { evaluateQuestionnairePrompt } from '../utils/aiGeneration'; // Import the new utility

// AI Guided Questionnaire Editor Component
const AiQuestionnaireEditor = ({ prompt, onChange, genAI }) => { // Add genAI prop
  const [currentPrompt, setCurrentPrompt] = useState(prompt || '');
  const [evaluationStatus, setEvaluationStatus] = useState('idle'); // idle, evaluating, success, error
  const [evaluationFeedback, setEvaluationFeedback] = useState('');

  // Update local state if the prop changes (e.g., when switching questionnaires)
  useEffect(() => {
    setCurrentPrompt(prompt || '');
  }, [prompt]);

  // Debounced function to call the parent onChange
  const debouncedOnChange = useCallback(
    debounce((newPrompt) => {
      onChange(newPrompt);
      // Trigger real evaluation after saving
      triggerEvaluation(newPrompt);
    }, 500),
    [onChange, genAI] // Add genAI to dependencies
  );

  const handlePromptChange = (event) => {
    const newPrompt = event.target.value;
    setCurrentPrompt(newPrompt);
    debouncedOnChange(newPrompt);
  };

  // Trigger actual Gemini evaluation
  const triggerEvaluation = useCallback(async (textToEvaluate) => {
    if (!genAI) {
      setEvaluationStatus('error');
      setEvaluationFeedback('AI Service not available. Cannot evaluate prompt.');
      console.warn("Attempted evaluation without genAI instance.");
      return;
    }
    if (!textToEvaluate || !textToEvaluate.trim()) {
       setEvaluationStatus('idle'); // Reset if prompt is cleared
       setEvaluationFeedback('');
       return;
    }

    setEvaluationStatus('evaluating');
    setEvaluationFeedback('');
    console.log("Triggering AI evaluation for prompt:", textToEvaluate);

    try {
      const result = await evaluateQuestionnairePrompt(genAI, textToEvaluate);
      setEvaluationStatus(result.status); // Use status directly ('success', 'warning', 'error')
      setEvaluationFeedback(result.feedback);
      console.log("AI Evaluation Result:", result);
    } catch (error) {
      // Error is already caught and formatted within evaluateQuestionnairePrompt
      // but we can set a generic message here if needed, though the utility should provide one.
      console.error("Error during triggerEvaluation:", error);
      setEvaluationStatus('error');
      setEvaluationFeedback(error.message || 'An unexpected error occurred during evaluation.');
    }
  }, [genAI]); // Depend on genAI instance

  // Trigger initial evaluation if there's an existing prompt and genAI is available
  useEffect(() => {
    if (prompt && genAI) {
      triggerEvaluation(prompt);
    } else if (prompt && !genAI) {
       setEvaluationStatus('error');
       setEvaluationFeedback('AI Service not available. Cannot perform initial evaluation.');
    }
    // Intentionally only run on mount or when genAI becomes available
    // We don't re-trigger evaluation if only the 'prompt' prop changes here,
    // as the debounced handler covers subsequent changes.
    // If re-evaluation on external prompt change is desired, add 'prompt' to deps.
  }, [genAI]); // Re-evaluate if genAI instance changes (e.g., becomes available)

  return (
    <div className="border border-dashed border-purple-400 p-4 rounded bg-purple-50 space-y-3">
      <h4 className="font-semibold text-purple-700">AI Guided Questionnaire Editor</h4>
      <div>
        <label htmlFor="ai-prompt" className="block text-sm font-medium text-gray-700 mb-1">
          Prompt for Questionnaire Flow
        </label>
        <textarea
          id="ai-prompt"
          rows={10}
          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          placeholder="Describe the goal and flow of the AI-driven conversation here..."
          value={currentPrompt}
          onChange={handlePromptChange}
        />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-700">Evaluation Status:</p>
        <div className={`mt-1 text-sm p-2 rounded ${
          evaluationStatus === 'evaluating' ? 'bg-yellow-100 text-yellow-800' :
          evaluationStatus === 'success' ? 'bg-green-100 text-green-800' :
          evaluationStatus === 'error' ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-600'
        }`}>
          {evaluationStatus === 'evaluating' && 'Evaluating prompt...'}
          {evaluationStatus === 'success' && `Success: ${evaluationFeedback}`}
          {evaluationStatus === 'error' && `Error: ${evaluationFeedback}`}
          {evaluationStatus === 'warning' && `Warning/Suggestion: ${evaluationFeedback}`}
          {evaluationStatus === 'idle' && 'Enter a prompt to begin...'}
        </div>
      </div>
    </div>
  );
};

export default AiQuestionnaireEditor;