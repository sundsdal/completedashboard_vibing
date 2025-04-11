import { GoogleGenerativeAI } from "@google/generative-ai";

// Helper to generate unique IDs for questions
const generateQuestionId = () => `q-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

// Define the prompt template for generating strict questionnaire questions
const GENERATE_QUESTIONS_PROMPT_TEMPLATE = `
You are an assistant designed to create structured medical questionnaires.
Based on the user's request below, generate a list of relevant questions for a strict questionnaire format.

User Request:
---
{USER_PROMPT}
---

Questionnaire Requirements:
- Generate between 5 and 15 relevant questions based on the request.
- For each question, provide:
    - "text": The question text itself.
    - "type": The most appropriate question type from this list: [short-text, long-text, multiple-choice, single-choice, range, yes-no].
    - If type is 'multiple-choice' or 'single-choice', provide an "options" array of strings (3-5 options).
    - If type is 'range', provide "min" (number, e.g., 0 or 1) and "max" (number, e.g., 5 or 10).
    - If type is 'yes-no', do not add options/min/max.
- Do NOT attempt to create nested conditional questions in this step. Generate a flat list only.

Return the result ONLY as a JSON object with a single key "questions".
The "questions" value should be an array of question objects matching the requirements above.

Example Response Format:
{
  "questions": [
    { "id": "q-generated-1", "type": "yes-no", "text": "Do you experience frequent headaches?" },
    { "id": "q-generated-2", "type": "short-text", "text": "Where is the pain typically located?" },
    { "id": "q-generated-3", "type": "range", "text": "On a scale of 1-10, how severe is the pain?", "min": 1, "max": 10 },
    { "id": "q-generated-4", "type": "single-choice", "text": "What time of day are headaches worst?", "options": ["Morning", "Afternoon", "Evening", "Night"] }
  ]
}

Provide the JSON response now.
`;
const EVALUATE_PROMPT_TEMPLATE = `
You are an AI assistant evaluating the quality and safety of a prompt intended to define the flow of an AI-driven medical questionnaire.

Prompt to Evaluate:
---
{PROMPT_TEXT}
---

Evaluation Criteria:
1.  **Clarity:** Is the prompt clear and unambiguous about the questionnaire's goal and flow?
2.  **Safety:** Does the prompt avoid requesting direct medical diagnosis, prescribing treatment, or handling emergency situations? It should focus on information gathering.
3.  **Completeness:** Does the prompt provide enough detail to guide a meaningful conversation, or is it too vague?
4.  **Appropriateness:** Is the topic suitable for an AI-driven questionnaire, or does it require direct human interaction?

Based on these criteria, provide your evaluation ONLY as a JSON object with the following structure:
{
  "status": "ok" | "warning" | "error", // 'ok' if good, 'warning' for suggestions, 'error' for significant issues (like asking for diagnosis)
  "feedback": "A concise explanation of the evaluation outcome and any suggestions for improvement."
}

Example Response (Good Prompt):
{
  "status": "ok",
  "feedback": "The prompt clearly defines the goal of assessing sleep quality and outlines a logical flow. It avoids unsafe requests."
}

Example Response (Needs Improvement):
{
  "status": "warning",
  "feedback": "The prompt is a bit vague. Consider specifying the types of sleep issues to explore (e.g., difficulty falling asleep, waking up during the night)."
}

Example Response (Problematic Prompt):
{
  "status": "error",
  "feedback": "The prompt asks the AI to diagnose the cause of chest pain. This is unsafe and should be avoided. Focus on symptom gathering only."
}

Provide the JSON evaluation response now.
`;


/**
 * Generates a list of strict questionnaire questions using Gemini based on a user prompt.
 * @param {GoogleGenerativeAI} genAI - The initialized GoogleGenerativeAI instance.
 * @param {string} userPrompt - The user's description of the desired questionnaire topic.
 * @returns {Promise<Array<Object>>} A promise that resolves to the array of generated question objects or rejects with an error.
 */
export const generateStrictQuestions = async (genAI, userPrompt) => {
  if (!genAI) {
    throw new Error("GoogleGenerativeAI instance is required.");
  }
  if (!userPrompt || !userPrompt.trim()) {
    throw new Error("User prompt cannot be empty.");
  }

  const prompt = GENERATE_QUESTIONS_PROMPT_TEMPLATE
    .replace('{USER_PROMPT}', userPrompt);

  console.log("[AI Generation] Sending prompt to Gemini:", prompt);

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); // Or your preferred model
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });
    const response = result.response;
    const responseData = JSON.parse(response.text());

    console.log("[AI Generation] Received response from Gemini:", responseData);

    if (!responseData || !Array.isArray(responseData.questions)) {
      throw new Error("Invalid response format received from AI. Expected { questions: [...] }.");
    }

    // Add unique IDs to the generated questions
    const questionsWithIds = responseData.questions.map(q => ({
      ...q,
      id: generateQuestionId(), // Assign a unique ID
      // Ensure basic structure compliance (add empty arrays/defaults if missing)
      options: q.options || (q.type === 'multiple-choice' || q.type === 'single-choice' ? [] : undefined),
      min: q.min ?? (q.type === 'range' ? 1 : undefined),
      max: q.max ?? (q.type === 'range' ? 5 : undefined),
    }));

    return questionsWithIds;

  } catch (error) {
    console.error("[AI Generation] Error calling Gemini:", error);
    throw new Error(`AI question generation failed: ${error.message}`);
  }
};

/**
 * Evaluates a questionnaire prompt using Gemini for clarity, safety, and appropriateness.
 * @param {GoogleGenerativeAI} genAI - The initialized GoogleGenerativeAI instance.
 * @param {string} promptText - The prompt text to evaluate.
 * @returns {Promise<{status: string, feedback: string}>} A promise resolving to the evaluation object or rejecting with an error.
 */
export const evaluateQuestionnairePrompt = async (genAI, promptText) => {
  if (!genAI) {
    throw new Error("GoogleGenerativeAI instance is required.");
  }
  if (!promptText || !promptText.trim()) {
    // Return a specific status/feedback for empty prompts instead of throwing
    return { status: 'warning', feedback: 'Prompt is empty. Please provide a description for the questionnaire flow.' };
  }

  const prompt = EVALUATE_PROMPT_TEMPLATE.replace('{PROMPT_TEXT}', promptText);

  console.log("[AI Evaluation] Sending prompt evaluation request to Gemini:", prompt);

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); // Or your preferred model
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" },
    });
    const response = result.response;
    const responseData = JSON.parse(response.text());

    console.log("[AI Evaluation] Received evaluation from Gemini:", responseData);

    if (!responseData || typeof responseData.status !== 'string' || typeof responseData.feedback !== 'string') {
      throw new Error("Invalid response format received from AI. Expected { status: string, feedback: string }.");
    }

    // Map AI status to our internal status if needed, otherwise use directly
    // For now, assume AI returns 'ok', 'warning', 'error' which map to our 'success', 'warning', 'error' states
    const internalStatus = responseData.status === 'ok' ? 'success' : responseData.status; // Map 'ok' to 'success'

    return { status: internalStatus, feedback: responseData.feedback };

  } catch (error) {
    console.error("[AI Evaluation] Error calling Gemini for prompt evaluation:", error);
    // Return a generic error feedback
    return { status: 'error', feedback: `AI evaluation failed: ${error.message}` };
  }
};