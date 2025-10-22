
import React from 'react';

interface PdfDownloadButtonProps {
  onDownload: () => void;
  disabled?: boolean;
}

export const PdfDownloadButton: React.FC<PdfDownloadButtonProps> = ({ onDownload, disabled }) => {
  return (
    <button
      onClick={onDownload}
      disabled={disabled}
      className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-75 transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
      </svg>
      {disabled ? 'Processing...' : 'Download Story PDF'}
    </button>
  );
};
