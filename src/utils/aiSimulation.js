import { GoogleGenerativeAI } from "@google/generative-ai";

// Define the prompt template for simulating a SINGLE patient answer
const SIMULATE_SINGLE_ANSWER_PROMPT_TEMPLATE = `
You are acting as a patient filling out a medical questionnaire.
Your characteristics and history are described in the Patient Profile below.
You have already answered the previous questions as shown in the Answer History.

Patient Profile:
---
{PATIENT_PROFILE_DESCRIPTION}
---

Answer History (Previous Questions and Answers):
---
{ANSWER_HISTORY_STRING}
---

Now, answer the following CURRENT QUESTION from the perspective of the patient described in the profile, considering the history.
Provide a concise, realistic answer suitable for the question type.

CURRENT QUESTION:
---
{CURRENT_QUESTION_TEXT} (Type: {CURRENT_QUESTION_TYPE})
---

Return the result ONLY as a JSON object with a single key "answer".
The "answer" value should be the patient's simulated answer as a string.

Example Response Format:
{
  "answer": "Yes, I often feel tired."
}

Provide the JSON response now.
`;

// Define the prompt template for simulating a FULL AI conversation
const SIMULATE_AI_CONVERSATION_PROMPT_TEMPLATE = `
You are an AI assistant conducting a medical information gathering session based on an initial prompt.
You will interact with a simulated patient whose characteristics are described below.
Your goal is to follow the objective outlined in the Initial Prompt, asking relevant questions and guiding the conversation naturally.
The patient will respond based on their profile.

Initial Prompt (Your Goal for this Conversation):
---
{QUESTIONNAIRE_PROMPT}
---

Simulated Patient Profile:
---
{PATIENT_PROFILE_DESCRIPTION}
---

Conversation Requirements:
- Start the conversation naturally, introducing the topic based on the Initial Prompt.
- Ask between 5 and 10 relevant questions throughout the conversation.
- Generate realistic patient responses based on their profile.
- Keep the conversation focused on the goal defined in the Initial Prompt.
- Conclude the conversation appropriately when the goal seems met.
- Do NOT provide medical advice or diagnosis. Focus on information gathering.

Return the result ONLY as a JSON object with a single key "transcript".
The "transcript" value should be an array of objects, each with "speaker" ('AI Interviewer' or 'Simulated Patient') and "text" (the utterance).

Example Response Format:
{
  "transcript": [
    { "speaker": "AI Interviewer", "text": "Hello, thanks for coming in. Today I'd like to ask a few questions about your sleep habits, based on the initial assessment." },
    { "speaker": "Simulated Patient", "text": "Okay, sounds good." },
    { "speaker": "AI Interviewer", "text": "To start, how would you generally rate your sleep quality over the past month?" },
    { "speaker": "Simulated Patient", "text": "It hasn't been great, honestly. I often wake up feeling tired." },
    { "speaker": "AI Interviewer", "text": "I see. Can you tell me more about that?" }
    // ... more turns ...
    { "speaker": "AI Interviewer", "text": "Thanks for sharing that information. That's all the questions I have for now." }
  ]
}

Provide the JSON response now.
`;

// Define the prompt template for generating the NEXT AI question
const SIMULATE_NEXT_AI_QUESTION_PROMPT_TEMPLATE = `
You are an AI assistant conducting a medical information gathering session based on an initial prompt.
You are interacting with a simulated patient whose characteristics are described below.
Review the initial goal and the conversation history so far.

Initial Prompt (Your Goal):
---
{QUESTIONNAIRE_PROMPT}
---

Simulated Patient Profile:
---
{PATIENT_PROFILE_DESCRIPTION}
---

Conversation History (Interviewer Questions and Patient Answers):
---
{CONVERSATION_HISTORY_STRING}
---

Based on the goal and the history, determine the single best NEXT question to ask the patient to continue gathering the necessary information.
- If the goal seems complete or no further questions are needed, respond with "CONVERSATION_COMPLETE".
- Otherwise, formulate the next question clearly and concisely.
- Do NOT ask multiple questions at once.
- Do NOT provide medical advice or diagnosis.

Return the result ONLY as a JSON object with a single key "next_question".
The "next_question" value should be the text of the next question as a string, or the exact string "CONVERSATION_COMPLETE".

Example Response (Next Question):
{
  "next_question": "Can you describe the intensity of the headaches?"
}

Example Response (Complete):
{
  "next_question": "CONVERSATION_COMPLETE"
}

Provide the JSON response now.
`;

/**
 * Simulates a patient's answer to a SINGLE questionnaire question using Gemini.
 * @param {GoogleGenerativeAI} genAI - The initialized GoogleGenerativeAI instance.
 * @param {Object} currentQuestion - The question to answer (e.g., { id: 'q2', text: 'Frequency?', type: 'text' }).
 * @param {Object} profile - The selected patient profile (e.g., { name: '...', description: '...' }).
 * @param {Array<Object>} answerHistory - Array of previous answers (e.g., [{ questionId: 'q1', questionText: 'How are you?', answer: 'Good' }]).
 * @returns {Promise<string>} A promise that resolves to the simulated answer string or rejects with an error.
 */
export const simulateSinglePatientAnswer = async (genAI, currentQuestion, profile, answerHistory = []) => {
  if (!genAI) {
    throw new Error("GoogleGenerativeAI instance is required.");
  }
  if (!currentQuestion) {
    throw new Error("Current question is required.");
  }
  if (!profile) {
    throw new Error("Patient profile is required.");
  }

  const historyString = answerHistory.length > 0
    ? answerHistory.map(h => `Q: ${h.questionText}\nA: ${h.answer}`).join('\n---\n')
    : 'No previous questions answered.';

  const prompt = SIMULATE_SINGLE_ANSWER_PROMPT_TEMPLATE
    .replace('{PATIENT_PROFILE_DESCRIPTION}', profile.description)
    .replace('{ANSWER_HISTORY_STRING}', historyString)
    .replace('{CURRENT_QUESTION_TEXT}', currentQuestion.text)
    .replace('{CURRENT_QUESTION_TYPE}', currentQuestion.type || 'text'); // Assume text if type missing

  console.log("[AI Simulation] Sending prompt to Gemini:", prompt);

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); // Or your preferred model
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });
    const response = result.response;
    const responseData = JSON.parse(response.text());

    console.log(`[AI Simulation] Received response for Q(${currentQuestion.id}) from Gemini:`, responseData);

    if (!responseData || typeof responseData.answer === 'undefined') {
      throw new Error("Invalid response format received from AI. Expected { answer: '...' }.");
    }

    return responseData.answer; // Return the answer string directly

  } catch (error) {
    console.error("[AI Simulation] Error calling Gemini:", error);
    throw new Error(`AI simulation failed: ${error.message}`);
  }
};

/**
 * Simulates a full AI-driven conversation based on a prompt and patient profile.
 * @param {GoogleGenerativeAI} genAI - The initialized GoogleGenerativeAI instance.
 * @param {string} questionnairePrompt - The prompt defining the conversation's goal.
 * @param {Object} profile - The selected patient profile.
 * @returns {Promise<Array<Object>>} A promise resolving to the conversation transcript array or rejecting with an error.
 */
export const simulateAiConversation = async (genAI, questionnairePrompt, profile) => {
  if (!genAI) {
    throw new Error("GoogleGenerativeAI instance is required.");
  }
  if (!questionnairePrompt || !questionnairePrompt.trim()) {
    throw new Error("Questionnaire prompt cannot be empty.");
  }
  if (!profile) {
    throw new Error("Patient profile is required.");
  }

  const prompt = SIMULATE_AI_CONVERSATION_PROMPT_TEMPLATE
    .replace('{QUESTIONNAIRE_PROMPT}', questionnairePrompt)
    .replace('{PATIENT_PROFILE_DESCRIPTION}', profile.description);

  console.log("[AI Simulation - Conversation] Sending prompt to Gemini:", prompt);

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); // Or your preferred model
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
      // Consider safety settings if dealing with sensitive topics
      // safetySettings: [...]
    });
    const response = result.response;
    const responseData = JSON.parse(response.text());

    console.log("[AI Simulation - Conversation] Received response from Gemini:", responseData);

    if (!responseData || !Array.isArray(responseData.transcript)) {
      throw new Error("Invalid response format received from AI. Expected { transcript: [...] }.");
    }

    // Validate transcript structure (optional but recommended)
    if (responseData.transcript.some(item => typeof item.speaker !== 'string' || typeof item.text !== 'string')) {
       console.warn("[AI Simulation - Conversation] Transcript items have unexpected structure.");
       // Potentially filter or sanitize here if needed
    }

    return responseData.transcript; // Return the transcript array

  } catch (error) {
    console.error("[AI Simulation - Conversation] Error calling Gemini:", error);
    throw new Error(`AI conversation simulation failed: ${error.message}`);
  }
};

/**
 * Simulates the AI interviewer determining the NEXT question to ask in an AI-driven questionnaire.
 * @param {GoogleGenerativeAI} genAI - The initialized GoogleGenerativeAI instance.
 * @param {string} questionnairePrompt - The initial prompt defining the conversation's goal.
 * @param {Object} profile - The selected patient profile.
 * @param {Array<Object>} history - Array of previous turns (e.g., [{ question: 'Q text', answer: 'A text' }]).
 * @returns {Promise<string>} A promise resolving to the next question text or "CONVERSATION_COMPLETE".
 */
export const simulateNextAiQuestion = async (genAI, questionnairePrompt, profile, history = []) => {
  if (!genAI) {
    throw new Error("GoogleGenerativeAI instance is required.");
  }
  if (!questionnairePrompt) { // Allow empty prompt? Maybe not useful.
    throw new Error("Questionnaire prompt is required.");
  }
  if (!profile) {
    throw new Error("Patient profile is required.");
  }

  const historyString = history.length > 0
    ? history.map(turn => `Interviewer Q: ${turn.question}\nPatient A: ${turn.answer}`).join('\n---\n')
    : 'No questions asked yet.';

  const prompt = SIMULATE_NEXT_AI_QUESTION_PROMPT_TEMPLATE
    .replace('{QUESTIONNAIRE_PROMPT}', questionnairePrompt)
    .replace('{PATIENT_PROFILE_DESCRIPTION}', profile.description)
    .replace('{CONVERSATION_HISTORY_STRING}', historyString);

  console.log("[AI Simulation - Next Question] Sending prompt to Gemini:", prompt);

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
      // safetySettings: [...] // Consider safety
    });
    const response = result.response;
    const responseData = JSON.parse(response.text());

    console.log("[AI Simulation - Next Question] Received response from Gemini:", responseData);

    if (!responseData || typeof responseData.next_question !== 'string') {
      throw new Error("Invalid response format received from AI. Expected { next_question: '...' }.");
    }

    return responseData.next_question; // Return the question text or "CONVERSATION_COMPLETE"

  } catch (error) {
    console.error("[AI Simulation - Next Question] Error calling Gemini:", error);
    throw new Error(`AI next question simulation failed: ${error.message}`);
  }
};