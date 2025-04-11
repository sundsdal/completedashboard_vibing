import React from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom'; // Import useOutletContext and useNavigate
// Removed Link import
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon, XCircleIcon, ChevronRightIcon as ChevronRightSolidIcon } from '@heroicons/react/24/solid';

// Mock data removed, data will come from context


// Helper functions (copied from SummaryDashboard for now, consider moving to utils)
const isOutOfRange = (valueStr, rangeStr) => {
  if (!valueStr || !rangeStr) return false;
  if (rangeStr.startsWith('<')) {
    const limit = parseFloat(rangeStr.substring(1));
    const value = parseFloat(valueStr);
    return !isNaN(value) && !isNaN(limit) && value >= limit;
  }
  if (rangeStr.startsWith('>')) {
     const limit = parseFloat(rangeStr.substring(1));
     const value = parseFloat(valueStr);
     return !isNaN(value) && !isNaN(limit) && value <= limit;
  }
  const value = parseFloat(valueStr);
  const rangeMatch = rangeStr.match(/([\d.]+)\s*-\s*([\d.]+)/);
  if (!rangeMatch || isNaN(value)) return false;
  const lower = parseFloat(rangeMatch[1]);
  const upper = parseFloat(rangeMatch[2]);
  return value < lower || value > upper;
};

const formatDate = (dateString) => {
  if (!dateString) return 'Date unknown';
  try {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return dateString;
  }
};

const AllBiomarkersView = () => {
  // Get data from Outlet context
  const { dashboardData } = useOutletContext();
  const navigate = useNavigate();

  // Extract blood results, provide default
  const resultsToDisplay = dashboardData?.analysisResult?.bloodResults || [];

  // Handler for back button
  const handleBack = () => navigate('/');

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
              <div key={i} className="border border-gray-200 p-4 rounded-lg hover:shadow-md transition-shadow duration-200">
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
                  <ChevronRightSolidIcon className="h-4 w-4 text-gray-400 cursor-pointer" />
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
