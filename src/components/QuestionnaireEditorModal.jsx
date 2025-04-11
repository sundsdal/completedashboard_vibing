import React, { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/solid';
import StrictQuestionnaireEditor from './StrictQuestionnaireEditor';
import AiQuestionnaireEditor from './AiQuestionnaireEditor';
import QuestionnaireSimulator from './QuestionnaireSimulator';

const QuestionnaireEditorModal = ({
  isOpen,
  onClose,
  questionnaireToEdit, // Pass the questionnaire object if editing, null/undefined if creating
  questionnaireType,   // Pass 'strict' or 'ai' when creating a new one
  onSave,              // Callback function to save the questionnaire (Now more like a confirmation)
  patientProfiles,     // Pass patient profiles for the simulator
  onDelete,            // Callback to delete the entire questionnaire
  genAI,               // Pass the genAI instance down
  // Profile Management Callbacks
  onAddProfile,
  onEditProfile,
  onDeleteProfile,
}) => {
  const [currentQuestionnaire, setCurrentQuestionnaire] = useState(null);
  const isEditing = !!questionnaireToEdit;
  const type = isEditing ? questionnaireToEdit.type : questionnaireType;

  useEffect(() => {
    if (isOpen) {
      if (isEditing) {
        // Deep copy the questionnaire to avoid modifying the original state directly
        setCurrentQuestionnaire(JSON.parse(JSON.stringify(questionnaireToEdit)));
      } else {
        // Initialize a new questionnaire structure based on type
        setCurrentQuestionnaire({
          id: `new-${Date.now()}`, // Temporary ID, replace with real one on save
          title: '',
          type: type,
          creator: 'Current User', // Placeholder - replace with actual user later
          createdAt: new Date(),
          updatedAt: new Date(),
          ...(type === 'strict' ? { questions: [] } : { prompt: '' }),
        });
      }
    } else {
      setCurrentQuestionnaire(null); // Reset when closed
    }
  }, [isOpen, questionnaireToEdit, isEditing, type]);

  if (!isOpen || !currentQuestionnaire) {
    return null;
  }

  // "Done" button just closes the modal, accepting the current auto-saved state
  const handleDone = () => {
    // Optional: Could call onSave here if explicit confirmation is still desired before closing
    onSave(currentQuestionnaire); // Pass the current questionnaire state back on Done
    onClose();
  };

  const handleDelete = () => {
     if (isEditing && currentQuestionnaire?.id) {
       // TODO: Add confirmation dialog before deleting
       if (window.confirm(`Are you sure you want to delete "${currentQuestionnaire.title}"?`)) {
          onDelete(currentQuestionnaire.id); // Call parent delete handler
          onClose(); // Close modal after delete
       }
     }
  };

  const handleFieldChange = (field, value) => {
    setCurrentQuestionnaire(prev => ({
      ...prev,
      [field]: value,
      updatedAt: new Date(), // Update timestamp on change
    }));
  };

   const handleStrictQuestionsChange = (questions) => {
     setCurrentQuestionnaire(prev => ({
       ...prev,
       questions: questions,
       updatedAt: new Date(),
     }));
   };

   const handleAiPromptChange = (prompt) => {
     setCurrentQuestionnaire(prev => ({
       ...prev,
       prompt: prompt,
       updatedAt: new Date(),
     }));
   };


  const title = isEditing
    ? `Edit ${type === 'ai' ? 'AI Guided' : 'Strict'} Questionnaire`
    : `Create New ${type === 'ai' ? 'AI Guided' : 'Strict'} Questionnaire`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      {/* Increased max-width and height */}
      <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl h-[95vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200 flex-shrink-0">
          <h3 className="text-lg font-semibold text-gray-800 truncate pr-2">{title}</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors"
            aria-label="Close editor"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Editor Area */}
        <div className="flex-grow overflow-y-auto p-6 space-y-4">
           {/* Common Title Field */}
           <div>
             <label htmlFor="q-title" className="block text-sm font-medium text-gray-700">
               Title
             </label>
             <input
               type="text"
               name="q-title"
               id="q-title"
               value={currentQuestionnaire.title}
               onChange={(e) => handleFieldChange('title', e.target.value)}
               className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
               placeholder="Enter questionnaire title"
             />
           </div>

          {/* Conditional Editor Rendering */}
          {type === 'strict' ? (
             <StrictQuestionnaireEditor
               questions={currentQuestionnaire.questions}
               onChange={handleStrictQuestionsChange}
               genAI={genAI} // Pass genAI to Strict Editor
             />
          ) : (
             <AiQuestionnaireEditor
               prompt={currentQuestionnaire.prompt}
               onChange={handleAiPromptChange}
               genAI={genAI} // Pass genAI to AI Editor
             />
          )}
           {/* --- Simulator --- */}
           <QuestionnaireSimulator
             questionnaire={currentQuestionnaire}
             patientProfiles={patientProfiles}
             // TODO: Add profile management callbacks if needed
             genAI={genAI} // Pass genAI down to the simulator
             // Pass profile management callbacks down
             onAddProfile={onAddProfile}
             onEditProfile={onEditProfile}
             onDeleteProfile={onDeleteProfile}
           />
        </div>

        {/* Footer with New Actions */}
        <div className="flex justify-between items-center p-4 border-t border-gray-200 flex-shrink-0">
           {/* Delete Button (only shown when editing) */}
           <button
             type="button"
             onClick={handleDelete}
             disabled={!isEditing} // Disable if creating new
             className={`px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
               isEditing
                 ? 'bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500'
                 : 'bg-gray-300 cursor-not-allowed'
             }`}
           >
             Delete
           </button>
           {/* Done Button */}
           <button
             type="button"
             onClick={handleDone}
             className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
           >
             Done
           </button>
        </div>
      </div>
    </div>
  );
};

export default QuestionnaireEditorModal;