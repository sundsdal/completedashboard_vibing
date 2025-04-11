import React from 'react';
import { NavLink } from 'react-router-dom';
import RecordTranscriptionButton from './RecordTranscriptionButton'; // Import the new component

const Header = ({
  patientDemographics,
  isClinicView,
  transcriptionState, // Receive transcription state
  transcriptionHandlers, // Receive transcription handlers
}) => {
  // Use passed-in demographics or provide defaults
  const name = patientDemographics?.name || 'Patient Name';
  const age = patientDemographics?.age;
  const gender = patientDemographics?.gender;

  // Format details string, handling missing age/gender
  let details = '';
  if (gender) {
    details += gender;
  }
  if (age !== null && age !== undefined) {
    details += (details ? ' - ' : '') + `${age} yo`;
  }
  if (!details) {
    details = 'Details unavailable';
  }

  // Generate initials for avatar placeholder
  const initials = name?.split(' ').map(n => n[0]).join('').toUpperCase() || '??';


  return (
    <div className="bg-white shadow-sm p-4 border-b border-gray-200">
      <div className="flex items-center justify-between">
        {/* Left side: Info (Conditional) */}
        {isClinicView ? (
          // Clinic View Header
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
              HF {/* Initials for Health First */}
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-800">Health First clinic</h1>
              <p className="text-sm text-gray-500">Stortingsgata 3.</p>
            </div>
          </div>
        ) : (
          // Patient View Header
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold">
              {initials}
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-800">{name}</h1>
              <p className="text-sm text-gray-500">{details}</p>
            </div>
          </div>
        )}

        {/* Right side: Actions (Notifications, User - simplified for now) */}
        <div className="flex items-center space-x-4">
          {/* Pass transcription props down */}
          <RecordTranscriptionButton
            transcriptionState={transcriptionState}
            transcriptionHandlers={transcriptionHandlers}
          />
          {/* Placeholder for Notifications */}
          <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
          {/* Placeholder for User Avatar */}
          <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
        </div>
      </div>

      {/* Navigation Tabs Removed */}
    </div>
  );
};

export default Header;
