import React from 'react';
import { Viewer, Worker } from '@react-pdf-viewer/core';
import { defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';
import ModalBase from './ui/ModalBase'; // Import ModalBase

// Import styles
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';

// Import icon for close button - NO LONGER NEEDED HERE
// import { XMarkIcon } from '@heroicons/react/24/solid';

const PdfPreviewModal = ({ isOpen, onClose, pdfUrl, initialPage = 0 }) => {
  // Create new instance of default layout plugin
  const defaultLayoutPluginInstance = defaultLayoutPlugin();

  // Extract filename for display
  const fileName = pdfUrl?.split('/').pop() || 'PDF Document';
  const modalTitle = `Preview: ${fileName}`;

  // Specify the worker URL (using the version compatible with pdfjs-dist 3.4.120)
  const workerUrl = "https://unpkg.com/pdfjs-dist@3.4.120/build/pdf.worker.min.js";

  if (!isOpen) { // Still need this check before rendering ModalBase
    return null;
  }

  return (
    <ModalBase isOpen={isOpen} onClose={onClose} title={modalTitle}>
      {/* PDF Viewer Area */}
      {/* Adjust max-w and h for PDF viewer specifically if needed, or make ModalBase more flexible */}
      <div className="flex-grow overflow-y-auto h-full"> {/* Fill available height */}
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
    </ModalBase>
  );
};

export default PdfPreviewModal;