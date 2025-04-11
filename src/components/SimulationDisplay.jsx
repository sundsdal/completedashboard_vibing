import React from 'react';

const SimulationDisplay = ({ result }) => {
  if (!result) {
    return null; // Don't render anything if there's no result
  }

  return (
    <div className="mt-4 border-t pt-4">
      <h5 className="font-medium text-gray-800 mb-2">Simulation Result:</h5>
      {result.type === 'strict' && (
        <div className="space-y-3">
          <h6 className="font-semibold text-sm text-gray-700">Strict Questionnaire Answers:</h6>
          {result.answers && result.answers.length > 0 ? (
            <ul className="list-disc list-inside space-y-1 text-sm">
              {result.answers.map((ans) => (
                <li key={ans.questionId}>
                  <strong>Q:</strong> {ans.questionText} <br />
                  <span className="ml-4"><strong>A:</strong> {ans.answer}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">No answers generated.</p>
          )}
        </div>
      )}

      {result.type === 'ai' && (
        <div className="space-y-2">
          <h6 className="font-semibold text-sm text-gray-700">AI Conversation Transcript:</h6>
          {result.transcript && result.transcript.length > 0 ? (
            <div className="text-sm bg-white p-3 rounded border max-h-60 overflow-y-auto">
              {result.transcript.map((turn, index) => (
                <p key={index} className={`mb-1 ${turn.speaker === 'AI' ? 'text-blue-700' : 'text-green-700'}`}>
                  <strong>{turn.speaker}:</strong> {turn.text}
                </p>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No transcript generated.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default SimulationDisplay;