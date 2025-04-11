import React from 'react';
import { Viewer, Worker } from '@react-pdf-viewer/core';
import { defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';

// Import styles
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';

// Import icon for close button
import { XMarkIcon } from '@heroicons/react/24/solid';

const PdfPreviewModal = ({ isOpen, onClose, pdfUrl, initialPage = 0 }) => { // Add initialPage prop (0-based index)
  // Create new instance of default layout plugin
  const defaultLayoutPluginInstance = defaultLayoutPlugin();

  if (!isOpen) {
    return null;
  }

  // Extract filename for display
  const fileName = pdfUrl?.split('/').pop() || 'PDF Document';

  // Specify the worker URL (using the version compatible with pdfjs-dist 3.4.120)
  const workerUrl = "https://unpkg.com/pdfjs-dist@3.4.120/build/pdf.worker.min.js";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-3 border-b border-gray-200 flex-shrink-0">
          <h3 className="text-lg font-semibold text-gray-800 truncate pr-2">Preview: {fileName}</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors"
            aria-label="Close preview"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* PDF Viewer Area */}
        <div className="flex-grow overflow-y-auto">
          <Worker workerUrl={workerUrl}>
            <Viewer
              fileUrl={pdfUrl}
              plugins={[defaultLayoutPluginInstance]}
              initialPage={initialPage > 0 ? initialPage - 1 : 0} // Pass initialPage (adjusting for 0-based index)
              // Add error handling if needed
              // renderError={(error) => (
              //   <div style={{ padding: '1rem', color: 'red' }}>
              //     Error loading PDF: {error?.message || 'Unknown error'}
              //   </div>
              // )}
            />
          </Worker>
        </div>
      </div>
    </div>
  );
};

export default PdfPreviewModal;