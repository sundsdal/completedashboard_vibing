import React from 'react';
import QuestionnaireList from './QuestionnaireList'; // Assuming QuestionnaireList is in the same directory
import { PlusCircleIcon } from '@heroicons/react/24/outline';

const OnboardingFormsSection = ({
  questionnaires,
  patientProfiles,
  onCreateStrict,
  onCreateAI,
  onEdit,
  onDelete,
  onSimulate,
}) => {

  return (
    <div>
      <div className="flex justify-end space-x-2 mb-4">
         <button
           onClick={onCreateStrict}
           className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
         >
           <PlusCircleIcon className="-ml-0.5 mr-1 h-4 w-4" aria-hidden="true" />
           Create Strict
         </button>
         <button
           onClick={onCreateAI}
           className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
         >
           <PlusCircleIcon className="-ml-0.5 mr-1 h-4 w-4" aria-hidden="true" />
           Create AI Guided
         </button>
      </div>

      {questionnaires.length > 0 ? (
        <QuestionnaireList
          questionnaires={questionnaires}
          onEdit={onEdit}
          onDelete={onDelete}
          onSimulate={onSimulate}
        />
      ) : (
        <p className="text-center text-gray-500">No onboarding forms created yet.</p>
      )}

      {/* Modal is triggered from ClinicView based on state changes initiated by handlers passed down */}
      {/* Patient profile management UI could be added here or within the simulator component */}
    </div>
  );
};

export default OnboardingFormsSection;