import React from 'react';
import { DocumentMagnifyingGlassIcon, DocumentTextIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline'; // Added DocumentTextIcon and ArrowTopRightOnSquareIcon
// Removed mock data import unless needed for file list context later

// Removed simulateDocumentSearch function
// Removed useEffect hook

// Add onOpenPreview to props
const DocumentSearchResults = ({ params, onOpenPreview, size = "full" }) => { // Add size prop
  // Destructure query and findings directly from params
  const { query, findings } = params || {}; // Add default empty object for safety

  // Basic validation or handling if findings are not provided
  if (!findings) {
    // This might indicate an issue upstream or an empty result set from the AI
    console.warn("DocumentSearchResults: No 'findings' array provided in params.");
    // Optionally render a specific message or nothing
    return (
       <div className="bg-white p-4 rounded-lg shadow mb-4">
         <h3 className="text-sm font-semibold text-gray-600 uppercase mb-3 flex items-center">
           <DocumentMagnifyingGlassIcon className="h-5 w-5 mr-2 text-gray-500" />
           Document Search Results for: "{query || 'N/A'}"
         </h3>
         <div className="text-gray-500 text-sm">No document analysis results available.</div>
       </div>
    );
  }

  // Removed isLoading and error states/handling

  return (
    <div className={`bg-white ${size === 'compact' ? 'p-2' : 'p-4'} rounded-lg shadow mb-4`}>
      <h3 className={`${size === 'compact' ? 'text-xs mb-1' : 'text-sm mb-3'} font-semibold text-gray-600 uppercase flex items-center`}>
        {size !== 'compact' && <DocumentMagnifyingGlassIcon className="h-5 w-5 mr-2 text-gray-500" />}
        Query: "{query}"
      </h3>
      {/* Removed isLoading check */}
      {/* Removed error check */}
      {findings.length === 0 && (
        <div className={`text-gray-500 ${size === 'compact' ? 'text-xs' : 'text-sm'}`}>No relevant information found in documents.</div>
      )}
      {findings.length > 0 && (
        <div className={`${size === 'compact' ? 'space-y-1' : 'space-y-4'}`}>
          {findings.map((finding, index) => (
            <div
              key={index}
              className={`border border-gray-200 rounded-lg ${size === 'compact' ? 'p-2' : 'p-4'} ${size === 'compact' ? '' : 'hover:shadow-md hover:border-gray-300 cursor-pointer transition-shadow duration-150 ease-in-out'} flex items-start ${size === 'compact' ? 'space-x-1' : 'space-x-3'}`}
              onClick={() => size !== 'compact' && onOpenPreview(finding.source, finding.pageNumber)} // Only allow click in full mode
            >
              {size !== 'compact' && <DocumentTextIcon className="h-5 w-5 text-gray-400 flex-shrink-0 mt-0.5" />} {/* Icon */}
              {/* Use flex to position text left and metadata right */}
              {/* Use flex-col in compact mode */}
              <div className={`flex-grow ${size === 'compact' ? 'flex flex-col' : 'flex justify-between items-start'}`}>
                {/* Main text area */}
                <p className={`${size === 'compact' ? 'text-xs' : 'text-base'} text-gray-700 ${size === 'compact' ? 'mb-1' : 'mr-4'}`}>"{finding.summary}"</p>

                {/* Metadata container - aligned to the right */}
                {/* Metadata container - stacked below in compact */}
                <div className={`text-xs text-gray-500 ${size === 'compact' ? 'space-y-0' : 'space-y-0.5 text-right flex-shrink-0'}`}>
                  {/* Conditionally render Date and Clinic */}
                  {size !== 'compact' && finding.date && <div>Date: {finding.date}</div>}
                  {size !== 'compact' && finding.clinic && <div>Clinic: {finding.clinic}</div>}
                  {/* Source info */}
                  <div className={`flex items-center ${size === 'compact' ? 'justify-start' : 'justify-end'}`}>
                    <span>{finding.source}, p{finding.pageNumber}</span>
                    {size !== 'compact' && <ArrowTopRightOnSquareIcon className="h-3 w-3 ml-1 text-blue-600" />}
                  </div>
                </div>
              </div>
            </div> // Closing div for individual card (line 60)
          ))} {/* Closing parenthesis and curly brace for map function */}
        </div> // Closing div for the 'space-y-4' container
      )}
    </div>
  );
};

export default DocumentSearchResults;
