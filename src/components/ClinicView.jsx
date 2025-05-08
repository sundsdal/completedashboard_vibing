import React from 'react'; // Removed useState, useCallback as they are no longer used here
import { useOutletContext, Outlet } from 'react-router-dom';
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
// import OnboardingFormsSection from './OnboardingFormsSection';
// import QuestionnaireEditorModal from './QuestionnaireEditorModal'; // No longer rendered here
// import PatientProfileEditorModal from './PatientProfileEditorModal'; // No longer rendered here

const ClinicView = ({
  questionnaires, // Prop
  // patientProfiles, // Prop - Only if ClinicView directly displays patient profile list
  // Modal related props are removed as modals are no longer rendered here
}) => {
  // const { genAI } = useOutletContext(); // genAI not directly used by ClinicView anymore if modals are gone

  // Local state and handlers for questionnaires, patient profiles, and modals are removed.
  // They are now passed as props from App.jsx.

  // Extract unique clinician names from the questionnaires prop
  const clinicians = questionnaires ? [...new Set(questionnaires.map(q => q.creator))] : [];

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

       {/* Onboarding Forms Section - REMOVED */}
       {/* </div> */}

      {/* Outlet for nested routes (like Diet) */}
      {/* This will render the content of /clinic/diet, /clinic/settings etc. */}
      <div className="mt-6">
        <Outlet />
      </div>

      {/* Modals are no longer rendered in ClinicView */}
    </div>
  );
};

export default ClinicView;