import React from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom'; // Import useOutletContext and useNavigate
// Removed Link import
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon, XCircleIcon, ChevronRightIcon as ChevronRightSolidIcon } from '@heroicons/react/24/solid';
import { formatDate, isOutOfRange } from '../lib/utils'; // Import helper functions

// Mock data removed, data will come from context

// Helper functions are now imported from utils.js

// Simple slugify function
const slugify = (text) => {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w-]+/g, '') // Remove all non-word chars
    .replace(/--+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, ''); // Trim - from end of text
};

const AllBiomarkersView = () => {
  // Get data from Outlet context
  const { dashboardData } = useOutletContext();
  const navigate = useNavigate();

  // Extract blood results, provide default
  const resultsToDisplay = dashboardData?.analysisResult?.bloodResults || [];

  // Handler for back button
  const handleBack = () => navigate('/');

  const handleBiomarkerClick = (biomarkerName) => {
    if (biomarkerName) {
      navigate(`/biomarkers/${slugify(biomarkerName)}`);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">All Biomarkers</h3>
         {/* Back button */}
        {/* Use local handler for navigation */}
        <button onClick={handleBack} className="text-sm text-purple-600 hover:text-purple-800 font-medium flex items-center focus:outline-none">
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back to Dashboard
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {/* Use resultsToDisplay which includes fallback */}
        {resultsToDisplay.length > 0 ? (
          resultsToDisplay.map((result, i) => {
            const outOfRange = isOutOfRange(result.value, result.referenceRange);
            const status = outOfRange ? 'Out of range' : 'Normal';
            const statusColor = outOfRange ? 'text-red-600' : 'text-green-600';
            const statusIcon = outOfRange
              ? <XCircleIcon className={`h-4 w-4 ${statusColor}`} />
              : <CheckCircleIcon className={`h-4 w-4 ${statusColor}`} />;

            return (
              <div
                key={i}
                className="border border-gray-200 p-4 rounded-lg hover:shadow-md transition-shadow duration-200 cursor-pointer"
                onClick={() => handleBiomarkerClick(result.name)}
              >
                <div className="flex justify-between items-center mb-2">
                  <p className="text-sm font-semibold text-gray-800">{result.name || 'Unnamed Test'}</p>
                  <div className={`flex items-center space-x-1 text-xs font-medium ${statusColor}`}>
                    {statusIcon}
                    <span>{status}</span>
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-900 mb-1">
                  {result.value || '-'}
                  <span className="text-base font-normal text-gray-500 ml-1">{result.unit || ''}</span>
                </p>
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>{formatDate(result.date) || 'Date unknown'}</span>
                  {/* Chevron icon removed as the whole card is clickable */}
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-sm text-gray-500 col-span-full">No biomarker results available.</p>
        )}
      </div>
    </div>
  );
};

export default AllBiomarkersView;
