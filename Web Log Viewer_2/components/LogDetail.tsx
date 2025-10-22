
import React from 'react';
import { LogEntry } from '../types';
import { CloseIcon } from './icons/CloseIcon';

interface LogDetailProps {
  log: LogEntry;
  onClose: () => void;
  isModal?: boolean;
}

const DetailSection: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-6">
    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2 border-b border-gray-700 pb-1">{title}</h3>
    {children}
  </div>
);

const KeyValue: React.FC<{ label: string, value: string | number }> = ({ label, value }) => (
  <div className="flex text-sm mb-1">
    <span className="w-1/3 text-gray-500 font-medium">{label}</span>
    <span className="w-2/3 text-gray-300 break-words">{value}</span>
  </div>
);

const JsonViewer: React.FC<{ data: any, title: string }> = ({ data, title }) => {
    if (!data || (Array.isArray(data) && data.length === 0)) {
        return <p className="text-sm text-gray-500">No {title} data.</p>;
    }
    let formattedJson;
    try {
        formattedJson = JSON.stringify(data, null, 2);
    } catch(e) {
        formattedJson = String(data);
    }

    return (
        <pre className="bg-gray-900 rounded-md p-3 text-sm text-gray-300 max-h-60 overflow-auto">
            <code>{formattedJson}</code>
        </pre>
    );
};


const LogDetail: React.FC<LogDetailProps> = ({ log, onClose, isModal = false }) => {
  const renderLogDetails = () => {
    switch (log.type) {
      case 'network':
        return (
          <>
            <DetailSection title="General">
              <KeyValue label="URL" value={log.url} />
              <KeyValue label="Method" value={log.method?.toUpperCase() || (log.source === 'fetch' ? 'FETCH' : 'XHR')} />
              <KeyValue label="Status" value={'statusCode' in log ? log.statusCode : 'status' in log ? log.status : '-'} />
              <KeyValue label="Source" value={log.source} />
              <KeyValue label="Timestamp" value={new Date(log.timestamp).toISOString()} />
            </DetailSection>
            {'requestHeaders' in log && (
                <DetailSection title="Request Headers">
                    <JsonViewer data={log.requestHeaders} title="Request Headers"/>
                </DetailSection>
            )}
             {'responseHeaders' in log && (
                <DetailSection title="Response Headers">
                    <JsonViewer data={log.responseHeaders} title="Response Headers"/>
                </DetailSection>
            )}
            {'cookies' in log && (
                 <DetailSection title="Cookies">
                    <JsonViewer data={log.cookies} title="Cookies"/>
                </DetailSection>
            )}
            {'response' in log && (
                 <DetailSection title="Response Body">
                    <JsonViewer data={log.response} title="Response Body"/>
                </DetailSection>
            )}
             {'requestBody' in log && (
                 <DetailSection title="Request Body">
                    <JsonViewer data={log.requestBody} title="Request Body"/>
                </DetailSection>
            )}
          </>
        );
      case 'resource':
        return (
          <DetailSection title="Resource Info">
            <KeyValue label="URL" value={log.src || log.href || 'N/A'} />
            <KeyValue label="Type" value={log.subType} />
            <KeyValue label="Timestamp" value={new Date(log.timestamp).toISOString()} />
          </DetailSection>
        );
      default:
        return <p>Unknown log type.</p>;
    }
  };

  const content = (
    <div className="bg-gray-800 h-full p-6 text-gray-300">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-100">Log Details</h2>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-700 transition-colors">
                <CloseIcon className="w-6 h-6" />
            </button>
        </div>
        {renderLogDetails()}
    </div>
  );

  if (isModal) {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-end">
            <div className="bg-gray-800 w-full max-h-[80vh] rounded-t-lg shadow-xl overflow-y-auto">
                {content}
            </div>
        </div>
    );
  }

  return content;
};

export default LogDetail;
