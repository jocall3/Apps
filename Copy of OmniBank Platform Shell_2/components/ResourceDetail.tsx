
import React from 'react';
import { XMarkIcon } from './icons';
import { format, parseISO, isValid } from 'date-fns';

interface ResourceDetailProps {
  item: any;
  resourceName: string;
  onClose: () => void;
}

const DetailRenderer: React.FC<{ data: any; }> = ({ data }) => {
  if (typeof data === 'boolean') {
    return <span className={`font-mono px-2 py-1 rounded text-xs ${data ? 'bg-success/20 text-green-300' : 'bg-danger/20 text-red-300'}`}>{String(data)}</span>
  }
  
  if (typeof data === 'string' && /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(data)) {
      try {
        const date = parseISO(data);
        if (isValid(date)) {
            return <>{format(date, "MMM d, yyyy 'at' h:mm a zzz")}</>;
        }
      } catch (e) { /* fall through */ }
  }

  if (typeof data !== 'object' || data === null) {
    return <>{String(data)}</>;
  }

  if (Array.isArray(data)) {
    if(data.length === 0) return <span className="text-text-secondary italic">empty</span>
    return (
      <ul className="list-disc list-inside space-y-1 mt-1">
        {data.map((item, index) => (
          <li key={index}>
            <DetailRenderer data={item} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="mt-2 pl-4 border-l border-border space-y-4">
      {Object.entries(data)
        .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
        .map(([key, value]) => {
        const formattedKey = key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        return (
          <div key={key}>
            <dt className="text-sm font-medium text-text-secondary">{formattedKey}</dt>
            <dd className="mt-1 text-sm text-text-main"><DetailRenderer data={value} /></dd>
          </div>
        );
      })}
    </div>
  );
};


export const ResourceDetail: React.FC<ResourceDetailProps> = ({ item, resourceName, onClose }) => {
  return (
    <aside className="w-96 bg-surface border-l border-border flex-shrink-0 flex flex-col animate-slide-in-right">
      <div className="h-16 flex items-center justify-between px-4 border-b border-border flex-shrink-0">
        <h3 className="text-lg font-semibold">{resourceName} Details</h3>
        <button onClick={onClose} className="p-1 rounded-full text-text-secondary hover:bg-surface-2 hover:text-text-main transition-colors" aria-label="Close details">
          <XMarkIcon className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
          <DetailRenderer data={item} />
      </div>

      <div className="p-4 border-t border-border flex-shrink-0 flex items-center justify-end space-x-3">
        <p className="text-xs text-text-secondary">Read-only view</p>
      </div>
    </aside>
  );
};
