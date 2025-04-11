import React, { useState, useEffect } from 'react'; // Add useEffect if needed later, keep useState
import PatientProfileSelector from './PatientProfileSelector'; // Assuming it's in the same directory
import { PlayCircleIcon } from '@heroicons/react/24/outline';
import SimulationDisplay from './SimulationDisplay';
import { simulateSinglePatientAnswer, simulateAiConversation, simulateNextAiQuestion } from '../utils/aiSimulation'; // Import ALL utilities

// Placeholder component for the Questionnaire Simulator
const QuestionnaireSimulator = ({
  questionnaire, // The current questionnaire object (strict or AI) being edited/viewed
  patientProfiles,
  genAI, // Add genAI instance prop
  // Profile Management Callbacks
  onAddProfile,
  onEditProfile,
  onDeleteProfile,
}) => {
  const [selectedProfile, setSelectedProfile] = useState(patientProfiles?.[0] || null);
  const [simulationResult, setSimulationResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false); // Reintroduce loading state
  const [simulationError, setSimulationError] = useState(null); // Add error state

  const handleSimulate = async () => { // Make async
    if (!selectedProfile || !questionnaire) {
      alert("Please select a patient profile and ensure a questionnaire is loaded.");
      return;
    }
    setIsLoading(true);
    setSimulationError(null);
    setSimulationResult(null);
    console.log(`Simulating ${questionnaire.type} questionnaire "${questionnaire.title}" with profile "${selectedProfile.name}"...`);
    console.log("Profile Description:", selectedProfile.description);
    if (questionnaire.type === 'strict') {
      console.log("Strict Questions:", questionnaire.questions);
    } else {
      console.log("AI Prompt:", questionnaire.prompt);
    }

    // --- Simulation Logic ---
    try {
      if (questionnaire.type === 'strict') {
        if (!genAI) {
          throw new Error("AI Service (genAI prop) is not available.");
        }
        console.log("[Simulator] Starting queue-based AI simulation for strict questionnaire...");

        const questionQueue = [...(questionnaire.questions || [])]; // Initialize queue with top-level questions
        const answerHistory = []; // Store { questionId, questionText, answer } for AI context
        const finalAnswers = []; // Store results for display { questionId, questionText, answer }

        while (questionQueue.length > 0) {
          const currentQuestion = questionQueue.shift(); // Get the next question from the front

          if (!currentQuestion || !currentQuestion.id) {
             console.warn("[Simulator] Skipping invalid question object in queue:", currentQuestion);
             continue;
          }

          console.log(`[Simulator] Processing Q(${currentQuestion.id}): "${currentQuestion.text}"`);

          // Update UI incrementally to show progress
          // Add placeholder first, then update with real answer
          const placeholderAnswerIndex = finalAnswers.push({ questionId: currentQuestion.id, questionText: currentQuestion.text, answer: '...' }) - 1;
          setSimulationResult({ type: 'strict', answers: [...finalAnswers] });

          // Call AI for the answer
          const simulatedAnswer = await simulateSinglePatientAnswer(
            genAI,
            currentQuestion,
            selectedProfile,
            answerHistory // Pass history for context
          );

          const answerData = {
            questionId: currentQuestion.id,
            questionText: currentQuestion.text,
            answer: simulatedAnswer,
          };

          // Update history and final results
          answerHistory.push(answerData);
          finalAnswers[placeholderAnswerIndex] = answerData; // Replace placeholder with actual answer

          // Update display with the actual answer
          setSimulationResult({ type: 'strict', answers: [...finalAnswers] });
          console.log(`[Simulator] Received answer for Q(${currentQuestion.id}): "${simulatedAnswer}"`);


          // Handle conditional logic for 'yes-no' questions
          if (currentQuestion.type === 'yes-no' && currentQuestion.conditionalQuestions) {
            const answerLower = simulatedAnswer?.toLowerCase();
            let conditionToFollow = null;

            if (answerLower === 'yes') {
              conditionToFollow = 'yes';
            } else if (answerLower === 'no') {
              conditionToFollow = 'no';
            }

            if (conditionToFollow) {
              const conditionBlock = currentQuestion.conditionalQuestions.find(c => c.condition === conditionToFollow);
              if (conditionBlock && conditionBlock.questions && conditionBlock.questions.length > 0) {
                console.log(`[Simulator] Answer was '${conditionToFollow}', adding ${conditionBlock.questions.length} conditional question(s) to queue.`);
                // Add conditional questions to the FRONT of the queue
                questionQueue.unshift(...conditionBlock.questions);
              }
            }
          }
        } // End while loop (queue processing)

        setSimulationResult({ type: 'strict', answers: finalAnswers });
        console.log("[Simulator] Queue-based AI simulation for strict questionnaire complete:", finalAnswers);

      } else if (questionnaire.type === 'ai') { // AI questionnaire type - Iterative approach
        if (!genAI) {
          throw new Error("AI Service (genAI prop) is not available for AI simulation.");
        }
        if (!questionnaire.prompt) {
          throw new Error("Cannot simulate AI questionnaire without a prompt.");
        }
        console.log("[Simulator] Starting iterative AI simulation...");

        const conversationHistory = []; // Store { question, answer } turns for AI context
        const finalAnswers = []; // Store results for display { questionId, questionText, answer }
        let questionCounter = 0;
        const MAX_QUESTIONS = 15; // Limit to prevent infinite loops

        while (questionCounter < MAX_QUESTIONS) {
          questionCounter++;
          console.log(`[Simulator] Iteration ${questionCounter}: Getting next AI question...`);

          // 1. Get the next question from the AI Interviewer
          const nextQuestionText = await simulateNextAiQuestion(
            genAI,
            questionnaire.prompt,
            selectedProfile,
            conversationHistory
          );

          console.log(`[Simulator] AI suggests next question: "${nextQuestionText}"`);

          if (nextQuestionText === "CONVERSATION_COMPLETE" || !nextQuestionText) {
            console.log("[Simulator] AI indicated conversation complete.");
            break; // Exit the loop
          }

          // Create a temporary question object for the patient simulation step
          const currentAiQuestion = {
            id: `ai-q-${questionCounter}`, // Generate a temporary ID
            text: nextQuestionText,
            type: 'ai-generated' // Indicate the source/type
          };

          // Update UI incrementally (show question, placeholder for answer)
          const placeholderAnswerIndex = finalAnswers.push({
             questionId: currentAiQuestion.id,
             questionText: currentAiQuestion.text,
             answer: '...' // Placeholder while patient simulates
          }) - 1;
          // Use 'strict' type for display format consistency (Q/A pairs)
          setSimulationResult({ type: 'strict', answers: [...finalAnswers] });

          // 2. Simulate the patient's answer to this question
          // Note: simulateSinglePatientAnswer expects history format { questionId, questionText, answer }
          // We need to adapt our conversationHistory [{ question, answer }] for it, or adjust the function.
          // For now, let's pass an empty history to simulateSinglePatientAnswer, as context is primarily for the *interviewer* AI.
          // OR pass the correctly formatted history if needed. Let's try passing adapted history.
          const historyForPatientSim = conversationHistory.map((turn, idx) => ({
             questionId: `ai-q-${idx + 1}`, // Use the generated IDs
             questionText: turn.question,
             answer: turn.answer
          }));

          const simulatedAnswer = await simulateSinglePatientAnswer(
            genAI,
            currentAiQuestion, // Pass the AI's question
            selectedProfile,
            historyForPatientSim // Pass history formatted for this utility
          );

          console.log(`[Simulator] Simulated patient answer: "${simulatedAnswer}"`);

          // Store the turn in history for the *next* interviewer question generation
          conversationHistory.push({
            question: nextQuestionText,
            answer: simulatedAnswer
          });

          // Update the final results with the actual answer
          const answerData = {
            questionId: currentAiQuestion.id,
            questionText: currentAiQuestion.text,
            answer: simulatedAnswer,
          };
          finalAnswers[placeholderAnswerIndex] = answerData; // Replace placeholder

          // Update display with the actual answer
          setSimulationResult({ type: 'strict', answers: [...finalAnswers] });

        } // End while loop

        if (questionCounter >= MAX_QUESTIONS) {
           console.warn("[Simulator] Reached maximum question limit for AI simulation.");
           // Optionally add a final item indicating the limit was reached
           finalAnswers.push({ questionId: 'limit-reached', questionText: 'Simulation stopped (max questions reached)', answer: '' });
        }

        // Set final result (using 'strict' type for consistent display)
        setSimulationResult({ type: 'strict', answers: finalAnswers });
        console.log("[Simulator] Iterative AI simulation complete:", finalAnswers);

      } else {
        throw new Error(`Unsupported questionnaire type: ${questionnaire.type}`);
      }

    } catch (error) {
      console.error("[Simulator] Error during simulation:", error);
      setSimulationError(error.message || "An unknown error occurred during simulation.");
      setSimulationResult(null);
    } finally {
      setIsLoading(false);
    }
    // --- End Simulation Logic ---
  };

  return (
    <div className="border border-dashed border-gray-400 p-4 rounded bg-gray-50 mt-6 space-y-4">
      <h4 className="font-semibold text-gray-700">Questionnaire Simulator</h4>
      <PatientProfileSelector
         profiles={patientProfiles}
         selectedProfile={selectedProfile}
         onSelectProfile={setSelectedProfile}
         // Pass profile management callbacks down
         onAddProfile={onAddProfile}
         onEditProfile={onEditProfile}
         onDeleteProfile={onDeleteProfile}
      />
      <button
        onClick={handleSimulate}
        disabled={!selectedProfile || isLoading} // Re-add isLoading check
        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
      >
        <PlayCircleIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
        {isLoading ? 'Simulating...' : 'Run Simulation'} {/* Re-add isLoading ternary */}
      </button>

      {/* Placeholder for SimulationDisplay */}
      {isLoading && <p className="text-sm text-gray-600 italic">Simulation in progress...</p>}
      {simulationError && <p className="text-sm text-red-600 mt-2">Error: {simulationError}</p>}
      {simulationResult && (
        <SimulationDisplay result={simulationResult} />
      )}
    </div>
  );
};

export default QuestionnaireSimulator;