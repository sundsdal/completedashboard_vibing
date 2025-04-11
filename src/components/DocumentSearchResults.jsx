import React from 'react';
import { DocumentMagnifyingGlassIcon, DocumentTextIcon, ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline'; // Added DocumentTextIcon and ArrowTopRightOnSquareIcon
// Removed mock data import unless needed for file list context later

// Removed simulateDocumentSearch function
// Removed useEffect hook

// Add onOpenPreview to props
const DocumentSearchResults = ({ params, onOpenPreview }) => {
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
    <div className="bg-white p-4 rounded-lg shadow mb-4">
      <h3 className="text-sm font-semibold text-gray-600 uppercase mb-3 flex items-center">
        <DocumentMagnifyingGlassIcon className="h-5 w-5 mr-2 text-gray-500" />
        Query for: "{query}" {/* Updated title */}
      </h3>
      {/* Removed isLoading check */}
      {/* Removed error check */}
      {findings.length === 0 && (
        <div className="text-gray-500 text-sm">No relevant information found in documents based on the analysis.</div>
      )}
      {findings.length > 0 && (
        <div className="space-y-4">
          {findings.map((finding, index) => (
            <div
              key={index}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-gray-300 cursor-pointer transition-shadow duration-150 ease-in-out flex items-start space-x-3" // Card styling, flex layout
              onClick={() => onOpenPreview(finding.source, finding.pageNumber)} // Make entire card clickable
            >
              <DocumentTextIcon className="h-5 w-5 text-gray-400 flex-shrink-0 mt-0.5" /> {/* Icon */}
              {/* Use flex to position text left and metadata right */}
              <div className="flex-grow flex justify-between items-start">
                {/* Main text area */}
                <p className="text-base text-gray-700 mr-4">"{finding.summary}"</p> {/* Increased font size, added margin */}

                {/* Metadata container - aligned to the right */}
                <div className="text-xs text-gray-500 space-y-0.5 text-right flex-shrink-0"> {/* Align text right, prevent shrinking */}
                  {/* Conditionally render Date and Clinic if available */}
                  {finding.date && <div>Date: {finding.date}</div>}
                  {finding.clinic && <div>Clinic: {finding.clinic}</div>}
                  {/* Source info with icon */}
                  <div className="flex items-center justify-end"> {/* Flex container for source + icon */}
                    <span>Source: {finding.source}, Page {finding.pageNumber}</span>
                    <ArrowTopRightOnSquareIcon className="h-3 w-3 ml-1 text-blue-600" /> {/* Reference icon */}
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
