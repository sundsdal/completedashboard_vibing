import React, { useState, useCallback } from 'react'; // Add useCallback
import { useOutletContext, Outlet } from 'react-router-dom'; // Import useOutletContext AND Outlet
import {
  MoonIcon, // For Sleep Quality
  AdjustmentsHorizontalIcon, // For Assigned Tasks
  UserGroupIcon, // For Patients Helped
  CheckCircleIcon, // For Completed Tasks
  ListBulletIcon, // For Incomplete/Missed Tasks
  UserCircleIcon, // For Patient Placeholders
  CogIcon,        // For Strict Questionnaires
  SparklesIcon,   // For AI Guided Questionnaires
  PlusCircleIcon, // For Create Button
} from '@heroicons/react/24/outline';
import OnboardingFormsSection from './OnboardingFormsSection';
import QuestionnaireEditorModal from './QuestionnaireEditorModal';
import PatientProfileEditorModal from './PatientProfileEditorModal'; // Import the new profile editor modal

const ClinicView = () => {
  const { genAI } = useOutletContext(); // Get genAI from context
  // --- State for Onboarding Forms ---
  const [questionnaires, setQuestionnaires] = useState([
    { id: 'q1', title: 'Consultation (standard)', type: 'ai', creator: 'Livv', createdAt: new Date(), updatedAt: new Date() },
    { id: 'q2', title: 'First consultation (try to understand upsell)', type: 'ai', creator: 'Audun Finstad', createdAt: new Date(), updatedAt: new Date() },
    { id: 'q3', title: 'Lifestyle consultation', type: 'ai', creator: 'Charlotte Salter', createdAt: new Date(), updatedAt: new Date() },
    { id: 'q4', title: 'Health check', type: 'strict', creator: 'Malin Finstad', createdAt: new Date(), updatedAt: new Date() },
    { id: 'q5', title: 'Occupational Health', type: 'strict', creator: 'Charlotte Alter', createdAt: new Date(), updatedAt: new Date() },
    { id: 'q6', title: 'RAND 36', type: 'strict', creator: 'Ruth Thorkildsen', createdAt: new Date(), updatedAt: new Date() },
  ]);

  const [patientProfiles, setPatientProfiles] = useState([
    { id: 'p1', name: 'Average Patient', description: 'A typical patient with no major pre-existing conditions.' },
    { id: 'p2', name: 'Sleep Issues Profile', description: 'A patient reporting significant difficulties with falling asleep and staying asleep.' },
  ]);
  // --- Modal State ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestionnaire, setEditingQuestionnaire] = useState(null); // null for create, object for edit
  const [newQuestionnaireType, setNewQuestionnaireType] = useState('strict'); // 'strict' or 'ai' for creation
  // --- Profile Editor Modal State ---
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(null); // Profile object being edited/added
  // -------------------

  // --- Profile Management Handlers ---
  const handleAddProfile = useCallback(() => {
    // Open the profile editor modal in 'add' mode (no existing profile)
    setEditingProfile(null); // Indicate we are creating a new profile
    setIsProfileModalOpen(true);
    console.log("Opening profile editor modal to add a new profile.");
  }, []); // No dependencies needed

  const handleEditProfile = useCallback((profileId) => {
    const profileToEdit = patientProfiles.find(p => p.id === profileId);
    if (profileToEdit) {
      setEditingProfile(profileToEdit);
      setIsProfileModalOpen(true);
    } else {
      console.error("Could not find profile to edit with ID:", profileId);
    }
  }, [patientProfiles]); // Dependency: patientProfiles

  const handleDeleteProfile = (profileId) => {
    const profileToDelete = patientProfiles.find(p => p.id === profileId);
    if (!profileToDelete) return;

    // TODO: Add better confirmation dialog
    if (window.confirm(`Are you sure you want to delete the profile "${profileToDelete.name}"?`)) {
      setPatientProfiles(prev => prev.filter(p => p.id !== profileId));
      console.log("Deleted profile:", profileId);
      // Note: Need to handle if the deleted profile was the currently selected one in the simulator.
      // This might require passing the setSelectedProfile function down or resetting selection.
      // For now, the selector component handles selecting the first available profile if the current one disappears.
    }
  };
  const handleSaveProfile = useCallback((savedProfile) => {
    setPatientProfiles(prev => {
      const exists = prev.some(p => p.id === savedProfile.id);
      if (exists) {
        // Update existing
        return prev.map(p => p.id === savedProfile.id ? savedProfile : p);
      } else {
        // Add new (if add functionality is implemented later via this modal)
        return [...prev, savedProfile];
      }
    });
    setIsProfileModalOpen(false); // Close modal handled by modal itself now
    setEditingProfile(null);
    console.log("Saved profile:", savedProfile);
  }, []); // No dependencies needed if only using setPatientProfiles

  const handleCloseProfileModal = useCallback(() => {
     setIsProfileModalOpen(false);
     setEditingProfile(null);
  }, []);
  // --- Questionnaire Modal Handlers ---
  const handleOpenCreateModal = (type) => {
    setNewQuestionnaireType(type);
    setEditingQuestionnaire(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (questionnaireId) => {
    const questionnaireToEdit = questionnaires.find(q => q.id === questionnaireId);
    if (questionnaireToEdit) {
      setEditingQuestionnaire(questionnaireToEdit);
      setIsModalOpen(true);
    } else {
      console.error("Could not find questionnaire to edit with ID:", questionnaireId);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingQuestionnaire(null);
  };

  const handleSaveQuestionnaire = (savedQuestionnaire) => {
    if (editingQuestionnaire) {
      // Editing existing
      setQuestionnaires(prev =>
        prev.map(q => (q.id === savedQuestionnaire.id ? savedQuestionnaire : q))
      );
    } else {
      // Creating new - replace temporary ID with a more robust one if needed
      // For now, we'll use the temporary one generated in the modal
      // In a real app, generate UUID here or get from backend
      setQuestionnaires(prev => [...prev, savedQuestionnaire]);
    }
    // Note: handleCloseModal is called inside the modal's save handler now
    // handleCloseModal(); // No longer needed here if modal closes itself on save
  };

  // --- List Action Handlers (Placeholders for now) ---
   const handleDeleteQuestionnaire = (questionnaireId) => {
     // TODO: Add confirmation dialog
     console.log("Attempting to delete questionnaire:", questionnaireId);
     setQuestionnaires(prev => prev.filter(q => q.id !== questionnaireId));
   };

   const handleSimulateQuestionnaire = (questionnaireId) => {
     // TODO: Implement simulation logic trigger (maybe open a different modal or view)
     const questionnaireToSimulate = questionnaires.find(q => q.id === questionnaireId);
     console.log("Simulate questionnaire:", questionnaireToSimulate);
     alert(`Simulate action triggered for "${questionnaireToSimulate?.title}". Check console.`);
   };
  // ----------------------

  // Extract unique clinician names
  const clinicians = [...new Set(questionnaires.map(q => q.creator))];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Clinic Dashboard</h1>

      {/* Original Dashboard Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Patients Feed Placeholder */}
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">PATIENTS FEED</h2>
            <button className="text-xs font-medium text-purple-600 hover:text-purple-800">MORE &amp;gt;</button>
          </div>
          <ul className="space-y-3">
            {/* Patient Feed Items with Image Placeholders */}
            <li className="flex items-center space-x-3">
              <UserCircleIcon className="w-6 h-6 text-gray-400 flex-shrink-0" /> {/* Icon Placeholder */}
              <span className="text-sm text-gray-700">Alexander Herrington uploaded new health data yesterday.</span>
            </li>
             <li className="flex items-center space-x-3">
              <UserCircleIcon className="w-6 h-6 text-gray-400 flex-shrink-0" /> {/* Icon Placeholder */}
              <span className="text-sm text-gray-700">Dana Williams has no activity recorded in the last week.</span>
            </li>
             <li className="flex items-center space-x-3">
              <UserCircleIcon className="w-6 h-6 text-gray-400 flex-shrink-0" /> {/* Icon Placeholder */}
              <span className="text-sm text-gray-700">Giancarlo Mancini requested feedback on his uploaded lab results.</span>
            </li>
             <li className="flex items-center space-x-3">
              <UserCircleIcon className="w-6 h-6 text-gray-400 flex-shrink-0" /> {/* Icon Placeholder */}
              <span className="text-sm text-gray-700">Paula Sanchez showed a 10% improvement in sleep quality this month.</span>
            </li>
             <li className="flex items-center space-x-3">
              <UserCircleIcon className="w-6 h-6 text-gray-400 flex-shrink-0" /> {/* Icon Placeholder */}
              <span className="text-sm text-gray-700">Joanna Bocian recorded an unusual increase in resting heart rate.</span>
            </li>
          </ul>
        </div>

        {/* Tasks Feed Placeholder */}
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">TASKS FEED</h2>
            <button className="text-xs font-medium text-purple-600 hover:text-purple-800">MORE &amp;gt;</button>
          </div>
          <ul className="space-y-3">
             {/* Task Feed Items with Icons */}
            <li className="flex items-center space-x-3">
              <CheckCircleIcon className="h-5 w-5 text-pink-500 flex-shrink-0" /> {/* Completed */}
              <span className="text-sm text-gray-700">Dana Williams has not submitted her cholesterol test results.</span>
            </li>
            <li className="flex items-center space-x-3">
              <ListBulletIcon className="h-5 w-5 text-pink-500 flex-shrink-0" /> {/* Missed/Incomplete */}
              <span className="text-sm text-gray-700">Michael Burg missed completing their stress questionnaire yesterday.</span>
            </li>
             <li className="flex items-center space-x-3">
              <ListBulletIcon className="h-5 w-5 text-pink-500 flex-shrink-0" /> {/* Missed/Incomplete */}
              <span className="text-sm text-gray-700">Joanna Bocian has not updated their food diary for the past three days.</span>
            </li>
             <li className="flex items-center space-x-3">
              <CheckCircleIcon className="h-5 w-5 text-pink-500 flex-shrink-0" /> {/* Completed */}
              <span className="text-sm text-gray-700">Martin Saar missed logging his fasting blood glucose levels this morning.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Clinicians List */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Clinicians</h2>
        <ul className="space-y-2">
          {clinicians.map((name, index) => (
            <li key={index} className="flex items-center space-x-2 text-sm text-gray-700">
              <UserCircleIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Performance Section Placeholder */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-1">Performance</h2>
        <p className="text-sm text-gray-500 mb-4">Understand how your work improve people lives.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-purple-100 p-4 rounded-lg relative"> {/* Added relative */}
             <div className="absolute top-3 right-3 p-1.5 bg-green-200 rounded-full"> {/* Icon container */}
                <MoonIcon className="h-4 w-4 text-green-700" />
             </div>
             <p className="text-3xl font-bold text-purple-700 mt-4">+12%</p> {/* Added margin-top */}
             <p className="text-xs text-purple-600 uppercase mt-1 text-center">Improved patients' sleep quality last quarter</p> {/* Added text-center */}
          </div>
          <div className="bg-teal-600 p-4 rounded-lg text-white relative"> {/* Added relative */}
             <div className="absolute top-3 right-3 p-1.5 bg-purple-300 rounded-full"> {/* Icon container */}
                <AdjustmentsHorizontalIcon className="h-4 w-4 text-purple-800" />
             </div>
             <p className="text-3xl font-bold mt-4">85%</p> {/* Added margin-top */}
             <p className="text-xs uppercase mt-1 text-center">Of assigned tasks completed on time</p> {/* Added text-center */}
          </div>
          <div className="bg-pink-200 p-4 rounded-lg relative"> {/* Added relative */}
             <div className="absolute top-3 right-3 p-1.5 bg-teal-500 rounded-full"> {/* Icon container */}
                <UserGroupIcon className="h-4 w-4 text-white" />
             </div>
             <p className="text-3xl font-bold text-pink-700 mt-4">22</p> {/* Added margin-top */}
             <p className="text-xs text-pink-600 uppercase mt-1 text-center">Patients you helped this month</p> {/* Added text-center */}
          </div>
        </div>
      </div>

       {/* Onboarding Forms Section */}
       <div className="mt-8 bg-white p-4 rounded-lg shadow">
         <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Onboarding Forms</h2>
            {/* Create buttons are now inside OnboardingFormsSection */}
         </div>
         <OnboardingFormsSection
           questionnaires={questionnaires}
           patientProfiles={patientProfiles}
           onCreateStrict={() => handleOpenCreateModal('strict')}
           onCreateAI={() => handleOpenCreateModal('ai')}
           onEdit={handleOpenEditModal}
           onDelete={handleDeleteQuestionnaire}
           onSimulate={handleSimulateQuestionnaire}
         />
       </div>

      {/* Outlet for nested routes (like Diet) */}
      {/* This will render the content of /clinic/diet, /clinic/settings etc. */}
      <div className="mt-6">
        <Outlet />
      </div>

      {/* Modals remain at this level */}
      <QuestionnaireEditorModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveQuestionnaire}
        questionnaireToEdit={editingQuestionnaire}
        questionnaireType={newQuestionnaireType}
        onDelete={handleDeleteQuestionnaire}
        patientProfiles={patientProfiles}
        genAI={genAI}
        onAddProfile={handleAddProfile}
        onEditProfile={handleEditProfile}
        onDeleteProfile={handleDeleteProfile}
      />
      <PatientProfileEditorModal
        isOpen={isProfileModalOpen}
        onClose={handleCloseProfileModal}
        onSave={handleSaveProfile}
        profileToEdit={editingProfile}
      />

    </div>
  );
};

export default ClinicView;