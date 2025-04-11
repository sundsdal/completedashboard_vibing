import React, { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/solid';

const PatientProfileEditorModal = ({
  isOpen,
  onClose,
  onSave,
  profileToEdit, // Pass the profile object if editing, null/undefined if creating
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const isEditing = !!profileToEdit;

  useEffect(() => {
    if (isOpen) {
      if (isEditing) {
        setName(profileToEdit.name || '');
        setDescription(profileToEdit.description || '');
      } else {
        // Reset for creation mode (if used for adding later)
        setName('');
        setDescription('');
      }
    }
  }, [isOpen, profileToEdit, isEditing]);

  if (!isOpen) {
    return null;
  }

  const handleSave = () => {
    if (!name.trim()) {
      alert("Profile name cannot be empty.");
      return;
    }
    const savedProfile = {
      ...(profileToEdit || {}), // Keep existing ID and other fields if editing
      id: profileToEdit?.id || `p-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`, // Generate ID if creating
      name: name.trim(),
      description: description.trim(),
    };
    onSave(savedProfile);
    onClose(); // Close modal after saving
  };

  const title = isEditing ? 'Edit Patient Profile' : 'Add New Patient Profile';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors"
            aria-label="Close editor"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* Form Area */}
        <div className="p-6 space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-gray-700">
              Profile Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="profile-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              placeholder="e.g., Active Senior"
              required
            />
          </div>
          <div>
            <label htmlFor="profile-description" className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              id="profile-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              placeholder="Describe the patient characteristics for simulation..."
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end items-center p-4 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 mr-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
};

export default PatientProfileEditorModal;