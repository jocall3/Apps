
import React, { useMemo } from 'react';
import { Document } from '../types';
import { CheckCircleIcon, PendingCircleIcon } from './Icons';

interface ApplicationDetailsProps {
  documents: Document[];
}

const ApplicationDetails: React.FC<ApplicationDetailsProps> = ({ documents }) => {
  const completedCount = useMemo(() => documents.filter(d => d.status === 'uploaded').length, [documents]);
  const totalCount = documents.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <aside className="w-full md:w-1/3 lg:w-1/4 bg-white p-6 border-l border-gray-200 flex flex-col">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Application Details</h2>
      
      <div className="flex items-center gap-4 mb-8">
        <img src="https://picsum.photos/seed/alex/64" alt="Alex" className="w-16 h-16 rounded-full" />
        <div>
          <p className="font-semibold text-lg text-gray-900">Alex Johnson</p>
          <p className="text-gray-500">Loan Type: Small Business Loan</p>
        </div>
      </div>

      <h3 className="font-semibold text-gray-700 mb-2">Application Progress</h3>
      <div className="flex items-center gap-4 mb-6">
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${progress}%`, transition: 'width 0.5s ease-in-out' }}></div>
        </div>
        <span className="font-semibold text-green-600">{Math.round(progress)}%</span>
      </div>

      <h3 className="font-semibold text-gray-700 mb-4">Required Documents</h3>
      <ul className="space-y-3 flex-1 overflow-y-auto pr-2">
        {documents.map(doc => (
          <li key={doc.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
            <span className="text-gray-800">{doc.name}</span>
            {doc.status === 'uploaded' ? (
              <CheckCircleIcon className="w-6 h-6 text-green-500" />
            ) : (
              <PendingCircleIcon className="w-6 h-6 text-gray-400" />
            )}
          </li>
        ))}
      </ul>

      <button
        disabled={progress < 100}
        className="w-full mt-6 py-3 px-4 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Submit Application
      </button>
    </aside>
  );
};

export default ApplicationDetails;
