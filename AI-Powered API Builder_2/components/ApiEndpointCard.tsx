
import React, { useState, useCallback } from 'react';
import { Spinner } from './Spinner';

interface ApiEndpointCardProps {
  title: string;
  description: string;
  httpMethod: 'GET' | 'POST';
  endpointPath: string;
  apiCallFunction: () => Promise<any>;
}

const HttpMethodBadge: React.FC<{ method: 'GET' | 'POST' }> = ({ method }) => {
  const methodColors = {
    GET: 'bg-sky-500/20 text-sky-400',
    POST: 'bg-emerald-500/20 text-emerald-400',
  };
  return (
    <span className={`px-2 py-1 text-xs font-bold rounded ${methodColors[method]}`}>
      {method}
    </span>
  );
};

export const ApiEndpointCard: React.FC<ApiEndpointCardProps> = ({
  title,
  description,
  httpMethod,
  endpointPath,
  apiCallFunction,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCallApi = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setData(null);
    try {
      const result = await apiCallFunction();
      if (result.error) {
        setError(result.details || result.error);
      } else {
        setData(result);
      }
    } catch (err: unknown) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError('An unexpected error occurred.');
        }
    } finally {
      setIsLoading(false);
    }
  }, [apiCallFunction]);

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg flex flex-col transition-all duration-300 hover:shadow-teal-500/10 hover:ring-1 hover:ring-gray-700">
      <div className="p-6 flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-white">{title}</h3>
        </div>
        <div className="flex items-center gap-2 mb-4">
            <HttpMethodBadge method={httpMethod} />
            <span className="text-sm font-mono text-gray-400">{endpointPath}</span>
        </div>
        <p className="text-gray-400 mb-6 text-sm">{description}</p>
      </div>

      <div className="px-6 pb-6">
        <button
          onClick={handleCallApi}
          disabled={isLoading}
          className="w-full bg-teal-500 text-white font-bold py-2 px-4 rounded-md hover:bg-teal-600 transition-colors duration-200 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading && <Spinner />}
          {isLoading ? 'Generating Data...' : 'Call API'}
        </button>
      </div>
      
      {(data || error) && (
        <div className="bg-black/30 p-4 rounded-b-lg mt-0">
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Response</h4>
          {data && (
            <pre className="text-xs text-left bg-gray-900 p-4 rounded-md overflow-x-auto max-h-80 custom-scrollbar">
              <code className="text-rose-300">{JSON.stringify(data, null, 2)}</code>
            </pre>
          )}
          {error && (
            <div className="bg-red-900/50 border border-red-500/50 text-red-300 text-xs p-3 rounded-md">
              <p className="font-bold">Error:</p>
              <p>{error}</p>
            </div>
          )}
        </div>
      )}
       <style>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 8px;
            height: 8px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: #1e1e1e;
            border-radius: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #444;
            border-radius: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #555;
          }
        `}</style>
    </div>
  );
};
