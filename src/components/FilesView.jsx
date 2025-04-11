import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom'; // Import useOutletContext
import PdfPreviewModal from './PdfPreviewModal'; // Import the modal

const FilesView = () => {
  // Get data from Outlet context
  const { dashboardData } = useOutletContext();
  // Extract files, provide default
  const files = dashboardData?.files || [];
  const [selectedPdfUrl, setSelectedPdfUrl] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleFileClick = (file) => {
    // Assuming files have a 'url' property pointing to their location
    // Or construct the URL if files are served from /public
    // For mock data, let's assume they are in /public
    const fileUrl = file.url || `/${file.name}`; // Adjust logic as needed based on actual file data structure
    // console.log(`FilesView: Attempting to open modal with URL: ${fileUrl}`); // Remove log
    setSelectedPdfUrl(fileUrl);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedPdfUrl(null);
  };

  if (!files || files.length === 0) {
    return <div className="p-4 text-gray-500">No files available.</div>;
  }

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-semibold text-gray-700 mb-4">Uploaded Files</h2>
      <ul className="space-y-2">
        {files.map((file, index) => (
          <li key={index} className="bg-white p-4 rounded shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-150 ease-in-out">
            <button
              onClick={() => handleFileClick(file)}
              className="flex items-center space-x-3 text-blue-600 hover:text-blue-800 focus:outline-none w-full text-left group"
              title={`Preview ${file.name}`}
            >
              {/* Simple Document Icon */}
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500 group-hover:text-blue-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <div>
                <span className="font-medium group-hover:underline">{file.name || `File ${index + 1}`}</span>
                {file.description && (
                  <p className="text-sm text-gray-500 mt-1">{file.description}</p>
                )}
              </div>
            </button>
          </li>
        ))}
      </ul>

      {/* PDF Preview Modal */}
      {isModalOpen && selectedPdfUrl && (
        <PdfPreviewModal
          pdfUrl={selectedPdfUrl}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default FilesView;