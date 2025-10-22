
import React from 'react';
import { LogEntry, WebRequestLog, XhrLog } from '../types';

interface LogTableProps {
  logs: LogEntry[];
  onSelectLog: (log: LogEntry) => void;
  selectedLog: LogEntry | null;
}

const getStatusColor = (status: number) => {
  if (status >= 500) return 'bg-red-500 text-red-50';
  if (status >= 400) return 'bg-yellow-500 text-yellow-50';
  if (status >= 300) return 'bg-blue-500 text-blue-50';
  if (status >= 200) return 'bg-green-500 text-green-50';
  return 'bg-gray-500 text-gray-50';
};

const getMethodColor = (method: string = '') => {
  switch (method.toUpperCase()) {
    case 'GET': return 'text-green-400';
    case 'POST': return 'text-blue-400';
    case 'PUT': return 'text-yellow-400';
    case 'DELETE': return 'text-red-400';
    case 'PATCH': return 'text-purple-400';
    default: return 'text-gray-400';
  }
};

const LogRow: React.FC<{ log: LogEntry; onSelectLog: (log: LogEntry) => void; isSelected: boolean }> = ({ log, onSelectLog, isSelected }) => {
  const { type } = log;
  let url = 'N/A', method = 'N/A', status: number | string = 'N/A', statusColor = 'bg-gray-500', subType = '';

  if (type === 'network') {
    url = log.url;
    method = log.method?.toUpperCase() || (log.source === 'fetch' ? 'FETCH' : 'XHR');
    status = 'statusCode' in log ? log.statusCode : 'status' in log ? log.status : '-';
    statusColor = typeof status === 'number' ? getStatusColor(status) : 'bg-gray-500 text-gray-50';
    subType = log.source;
  } else if (type === 'resource') {
    url = log.src || log.href || 'N/A';
    method = 'RESOURCE';
    status = '-';
    statusColor = 'bg-gray-600';
    subType = log.subType;
  }

  return (
    <tr
      onClick={() => onSelectLog(log)}
      className={`cursor-pointer transition-colors duration-150 ${isSelected ? 'bg-blue-900/50' : 'hover:bg-gray-700/50'}`}
    >
      <td className="px-4 py-3 text-sm font-mono whitespace-nowrap">
        <span className={`font-bold ${getMethodColor(method)}`}>{method.padEnd(8)}</span>
      </td>
      <td className="px-4 py-3 text-sm">
        <div className="truncate" title={url}>{url}</div>
      </td>
      <td className="px-4 py-3 text-sm font-semibold text-center whitespace-nowrap">
        <span className={`px-2 py-1 rounded-full text-xs ${statusColor}`}>{status}</span>
      </td>
      <td className="px-4 py-3 text-sm text-gray-400 capitalize whitespace-nowrap">{subType}</td>
      <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">
        {new Date(log.timestamp).toLocaleTimeString()}
      </td>
    </tr>
  );
};

const LogTable: React.FC<LogTableProps> = ({ logs, onSelectLog, selectedLog }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-700">
        <thead className="bg-gray-800 sticky top-0">
          <tr>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Method</th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">URL</th>
            <th scope="col" className="px-4 py-3 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Source</th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Time</th>
          </tr>
        </thead>
        <tbody className="bg-gray-800 divide-y divide-gray-700">
          {logs.length > 0 ? (
            logs.map((log, index) => (
              <LogRow 
                key={`${log.timestamp}-${index}`} 
                log={log} 
                onSelectLog={onSelectLog}
                isSelected={selectedLog === log}
              />
            ))
          ) : (
            <tr>
              <td colSpan={5} className="text-center py-10 text-gray-500">No logs match the current filters.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default LogTable;
