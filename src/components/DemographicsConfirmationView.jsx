import React, { useState, useEffect } from 'react';
import { UserIcon, CakeIcon, QuestionMarkCircleIcon } from '@heroicons/react/24/outline'; // Using QuestionMarkCircleIcon for gender

const DemographicsConfirmationView = ({ extractedDemographics, handleDemographicsConfirmed, isLoading }) => {
  // Initialize state with the top suggestion or empty strings
  const getTopSuggestion = (field) => {
    return extractedDemographics?.[field]?.[0]?.value ?? '';
  };

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');

  // Effect to update state when suggestions arrive or change
  useEffect(() => {
    setName(getTopSuggestion('name'));
    // Ensure age is treated as a string for the input field
    const suggestedAge = getTopSuggestion('age');
    setAge(suggestedAge !== '' ? String(suggestedAge) : '');
    setGender(getTopSuggestion('gender'));
  }, [extractedDemographics]); // Re-run if suggestions change

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isLoading) {
      handleDemographicsConfirmed({
        name: name.trim(),
        // Convert age back to number if possible, otherwise null/undefined
        age: age ? parseInt(age, 10) : null,
        gender: gender.trim(),
      });
    }
  };

  // Helper to normalize names (e.g., Title Case)
  const normalizeName = (name) => {
    if (!name || typeof name !== 'string') return '';
    return name.toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
  };

  // Helper to render suggestions as buttons
  const renderSuggestionButtons = (field, setter) => {
    let suggestions = extractedDemographics?.[field]?.slice(0, 3) || [];
    let uniqueSuggestions = [];

    if (field === 'name') {
      // Normalize and deduplicate names
      const seenNormalized = new Set();
      suggestions.forEach(s => {
        const normalized = normalizeName(s.value);
        if (normalized && !seenNormalized.has(normalized)) {
          uniqueSuggestions.push({ ...s, normalizedValue: normalized });
          seenNormalized.add(normalized);
        }
      });
    } else {
      // Deduplicate other fields (like age, gender) based on raw value
      const seenValues = new Set();
       suggestions.forEach(s => {
         if (s.value !== '' && s.value !== null && s.value !== undefined && !seenValues.has(s.value)) {
           uniqueSuggestions.push(s);
           seenValues.add(s.value);
         }
       });
    }


    if (uniqueSuggestions.length === 0) return null;

    return (
      <div className="mt-2 flex flex-wrap gap-2">
        {uniqueSuggestions.map((s, index) => (
          <button
            key={index}
            type="button"
            // Use normalized value for name display/setting, raw value otherwise
            onClick={() => setter(field === 'name' ? s.normalizedValue : String(s.value))}
            className="px-3 py-1 text-xs font-medium rounded-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            {field === 'name' ? s.normalizedValue : String(s.value)}
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-lg mx-auto p-6 bg-white rounded-lg shadow-md mt-10">
      <h2 className="text-xl font-semibold text-gray-800 mb-2">Confirm Your Details</h2>
      <p className="text-sm text-gray-600 mb-4">
        We've extracted the following details from your uploaded documents using AI.
        Please review and correct them if necessary before proceeding.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name Input */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Name
          </label>
          <div className="relative rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <UserIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
            </div>
            <input
              type="text"
              name="name"
              id="name"
              className="block w-full rounded-md border-gray-300 pl-10 focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          {renderSuggestionButtons('name', setName)}
        </div>

        {/* Age Input */}
        <div>
          <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-1">
            Age
          </label>
          <div className="relative rounded-md shadow-sm">
             <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
               <CakeIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
             </div>
            <input
              type="number"
              name="age"
              id="age"
              className="block w-full rounded-md border-gray-300 pl-10 focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
              placeholder="Enter your age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              min="0"
            />
          </div>
           {renderSuggestionButtons('age', setAge)}
        </div>

        {/* Gender Input */}
        <div>
          <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
            Gender
          </label>
          <div className="relative rounded-md shadow-sm">
             <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
               <QuestionMarkCircleIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
             </div>
            <input
              type="text"
              name="gender"
              id="gender"
              className="block w-full rounded-md border-gray-300 pl-10 focus:border-purple-500 focus:ring-purple-500 sm:text-sm"
              placeholder="Enter your gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            />
          </div>
          <div className="mt-2 flex space-x-2">
            <button
              type="button"
              onClick={() => setGender('Male')}
              className="px-3 py-1 text-xs font-medium rounded-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
            >
              Male
            </button>
            <button
              type="button"
              onClick={() => setGender('Female')}
              className="px-3 py-1 text-xs font-medium rounded-full border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
            >
              Female
            </button>
             {/* Keep original buttons for Male/Female, but also show other suggestions */}
             {renderSuggestionButtons('gender', setGender)}
          </div>
           {/* Removed text suggestions for gender as they are now buttons */}
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
              isLoading ? 'bg-purple-400 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500'
            }`}
          >
            {isLoading ? 'Processing...' : 'Confirm and Continue'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DemographicsConfirmationView;
