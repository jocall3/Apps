
import React from 'react';
import { format, isValid, parseISO } from 'date-fns';

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const baseClasses = "px-2 py-1 text-xs font-medium rounded-full inline-block capitalize";
    const colorClasses: { [key: string]: string } = {
        pending: "bg-yellow-500/20 text-yellow-300",
        processing: "bg-blue-500/20 text-blue-300",
        completed: "bg-green-500/20 text-green-300",
        posted: "bg-green-500/20 text-green-300",
        approved: "bg-green-500/20 text-green-300",
        active: "bg-green-500/20 text-green-300",
        failed: "bg-red-500/20 text-red-300",
        rejected: "bg-red-500/20 text-red-300",
        sent: "bg-green-500/20 text-green-300",
    };

    return <span className={`${baseClasses} ${colorClasses[status?.toLowerCase()] || "bg-gray-500/20 text-gray-300"}`}>{status}</span>;
}

const formatHeader = (key: string) => {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

const CellContent: React.FC<{ item: any; header: string; }> = ({ item, header }) => {
    const value = item[header];

    if (header === 'status' && typeof value === 'string') {
        return <StatusBadge status={value} />;
    }

    if (typeof value === 'string' && (header.endsWith('_at') || header.endsWith('Date'))) {
        try {
            const date = parseISO(value);
            if (isValid(date)) {
                return <span>{format(date, 'MMM d, yyyy h:mm a')}</span>;
            }
        } catch(e) { /* fall through */ }
    }

    if (typeof value === 'object' && value !== null) {
        return <pre className="text-xs bg-background p-1 rounded font-mono">{JSON.stringify(value, null, 2)}</pre>;
    }

    if (header.toLowerCase().includes('amount') || header === 'balance') {
      // Modern Treasury amounts are in cents
      const amount = Number(value) / 100;
      if(!isNaN(amount)) {
        return <span>{amount.toLocaleString('en-US', {style: 'currency', currency: item.currency || 'USD' })}</span>;
      }
    }
    
    if (typeof value === 'boolean') {
        return <span>{String(value)}</span>
    }

    return <span>{value}</span>;
}

interface ResourceListProps {
  data: any[];
  selectedItem: any | null;
  onView: (item: any) => void;
}

export const ResourceList: React.FC<ResourceListProps> = ({ data, selectedItem, onView }) => {
  if (data.length === 0) {
      return <div className="p-6 text-center text-text-secondary">No items found for this resource.</div>
  }

  const ignoredHeaders = ['id', 'object', 'live_mode', 'discarded_at'];
  const headers = Object.keys(data[0]).filter(key => !ignoredHeaders.includes(key));
  
  const preferredOrder = ['name', 'status', 'type', 'direction', 'amount', 'balance', 'currency', 'created_at', 'updated_at'];
  const sortedHeaders = [...headers].sort((a, b) => {
      const indexA = preferredOrder.indexOf(a);
      const indexB = preferredOrder.indexOf(b);
      if (indexA === -1 && indexB === -1) return a.localeCompare(b);
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
  });

  return (
    <div className="p-4 overflow-x-auto">
        <table className="min-w-full bg-surface text-sm">
            <thead className="bg-surface-2">
                <tr>
                    {sortedHeaders.map(header => (
                        <th key={header} scope="col" className="text-left font-semibold text-text-secondary p-3 first:pl-4">
                            {formatHeader(header)}
                        </th>
                    ))}
                    <th scope="col" className="relative p-3 pr-4"><span className="sr-only">Details</span></th>
                </tr>
            </thead>
            <tbody className="divide-y divide-border">
                {data.map(item => (
                    <tr 
                        key={item.id} 
                        onClick={() => onView(item)}
                        className={`cursor-pointer transition-colors duration-150 ${selectedItem?.id === item.id ? 'bg-primary/10' : 'hover:bg-surface-2'}`}
                    >
                        {sortedHeaders.map(header => (
                            <td key={header} className="whitespace-nowrap p-3 text-text-secondary first:pl-4">
                                <CellContent item={item} header={header} />
                            </td>
                        ))}
                        <td className="whitespace-nowrap p-3 pr-4 text-right space-x-2">
                            {/* Actions removed for read-only view */}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
  );
};
