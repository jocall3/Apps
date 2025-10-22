import React from 'react';
import type { Endpoint } from '../types';
import { LoaderIcon, CheckCircleIcon, CircleIcon, ChevronDownIcon, SparklesIcon } from './Icons';

interface EndpointListProps {
  endpoints: Endpoint[];
  onGenerate: (id: string) => void;
  isBusy?: boolean;
  expandedEndpointId: string | null;
  onToggleExpand: (id: string) => void;
}

const getStatusIcon = (status: Endpoint['status']) => {
  switch (status) {
    case 'pending':
      return <CircleIcon className="text-gray-500" />;
    case 'generating':
      return <LoaderIcon className="text-teal-500" />;
    case 'complete':
      return <CheckCircleIcon className="text-green-500" />;
    default:
      return null;
  }
};

const getMethodColor = (method: Endpoint['method']) => {
  switch (method) {
    case 'GET': return 'text-sky-400';
    case 'POST': return 'text-green-400';
    case 'PUT': return 'text-yellow-400';
    case 'PATCH': return 'text-orange-400';
    case 'DELETE': return 'text-red-400';
    default: return 'text-gray-400';
  }
};

const CodeBlock: React.FC<{ title: string; jsonString: string | null }> = ({ title, jsonString }) => {
    if (!jsonString || jsonString.trim() === 'null' || jsonString.trim() === '') return null;
    let formattedJson: string;
    try {
        formattedJson = JSON.stringify(JSON.parse(jsonString), null, 2);
    } catch {
        formattedJson = 'Invalid JSON format.';
    }

    return (
        <div className="mt-4">
            <h4 className="text-sm font-semibold text-gray-400">{title}</h4>
            <pre className="mt-1 p-3 bg-gray-950 rounded-md text-xs text-gray-300 overflow-x-auto border border-gray-700/50">
                <code>{formattedJson}</code>
            </pre>
        </div>
    );
};


export const EndpointList: React.FC<EndpointListProps> = ({ endpoints, onGenerate, isBusy = false, expandedEndpointId, onToggleExpand }) => {
  if (endpoints.length === 0) {
    return (
      <div className="text-center text-gray-500 py-10 flex-grow flex flex-col justify-center">
        <p>Your API plan will appear here.</p>
        <p className="text-sm">Start by describing your API above and clicking "Generate Endpoint Plan".</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 flex-grow overflow-y-auto pr-2 -mr-2">
      {endpoints.map((endpoint) => {
        const isExpanded = expandedEndpointId === endpoint.id;
        return (
          <div
            key={endpoint.id}
            className={`
              rounded-lg border transition-all duration-300
              ${isExpanded ? 'bg-gray-800/80 border-teal-600/50' : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'}
              ${isBusy && !isExpanded ? 'opacity-60 cursor-not-allowed' : ''}
            `}
          >
            <button
              onClick={() => !isBusy && onToggleExpand(endpoint.id)}
              disabled={isBusy}
              className="w-full p-3 flex items-center gap-4 text-left"
              aria-expanded={isExpanded}
            >
              <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
                {getStatusIcon(endpoint.status)}
              </div>
              <div className="flex-grow flex items-baseline gap-3">
                <span className={`font-bold text-sm w-16 text-right ${getMethodColor(endpoint.method)}`}>{endpoint.method}</span>
                <span className="font-mono text-gray-300 text-sm">{endpoint.path}</span>
              </div>
              <ChevronDownIcon className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
            </button>
            {isExpanded && (
              <div className="px-4 pb-4 border-t border-gray-700/80">
                <p className="text-sm text-gray-400 mt-3">{endpoint.description}</p>
                <CodeBlock title="Example Request Body" jsonString={endpoint.requestBodyExample} />
                <CodeBlock title="Example Success Response" jsonString={endpoint.successResponseExample} />
                
                <div className="mt-4 flex justify-end">
                  {endpoint.status === 'pending' && (
                    <button 
                      onClick={() => onGenerate(endpoint.id)}
                      disabled={isBusy}
                      className="flex items-center justify-center gap-2 bg-teal-600 text-white font-bold py-2 px-4 rounded-md hover:bg-teal-700 transition-all text-sm disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                      <SparklesIcon className="w-4 h-4" />
                      Generate YAML
                    </button>
                  )}
                   {endpoint.status === 'generating' && (
                     <span className="text-sm text-teal-400 flex items-center gap-2">
                        <LoaderIcon className="w-4 h-4" />
                        Generating...
                     </span>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
