
import React from 'react';
import { Filters } from '../types';
import { SearchIcon } from './icons/SearchIcon';

interface FilterBarProps {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  onClear: () => void;
  recordCount: number;
}

const FilterBar: React.FC<FilterBarProps> = ({ filters, setFilters, onClear, recordCount }) => {
    const handleInputChange = <K extends keyof Filters,>(key: K, value: Filters[K]) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    return (
    <div className="flex-shrink-0 p-4 bg-gray-800 border-b border-gray-700 flex flex-wrap items-center gap-4">
      <div className="relative flex-grow min-w-[200px]">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
          <SearchIcon className="h-5 w-5 text-gray-500" />
        </span>
        <input
          type="text"
          placeholder="Filter by URL..."
          value={filters.searchTerm}
          onChange={(e) => handleInputChange('searchTerm', e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-gray-900 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="flex items-center gap-4">
        <select
          value={filters.type}
          onChange={(e) => handleInputChange('type', e.target.value as Filters['type'])}
          className="bg-gray-900 border border-gray-700 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Types</option>
          <option value="network">Network</option>
          <option value="resource">Resource</option>
        </select>
        
        <select
          value={filters.method}
          onChange={(e) => handleInputChange('method', e.target.value as Filters['method'])}
          className="bg-gray-900 border border-gray-700 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Methods</option>
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="DELETE">DELETE</option>
          <option value="PATCH">PATCH</option>
          <option value="OPTIONS">OPTIONS</option>
        </select>
      </div>

      <div className="flex items-center gap-4 ml-auto">
        <span className="text-sm text-gray-400">{recordCount} records</span>
        <button
          onClick={onClear}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md transition-colors"
        >
          Clear
        </button>
      </div>
    </div>
  );
};

export default FilterBar;
