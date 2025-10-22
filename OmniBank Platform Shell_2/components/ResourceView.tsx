
import React, { useState, useEffect, useCallback } from 'react';
import { ResourcesEnum } from '../types';
import { fetchApiData } from '../services/mtApi';
import { ResourceList } from './ResourceList';
import { ResourceDetail } from './ResourceDetail';
import { Pagination } from './Pagination';
import { SearchIcon, ArrowRightIcon } from './icons';

interface ResourceViewProps {
  selectedResource: ResourcesEnum;
  onShowCredentials: () => void;
  hasCredentials: boolean;
}

const formatResourceName = (name: string, plural: boolean = true) => {
  const formatted = name
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  return plural ? `${formatted}s` : formatted;
};

const ITEMS_PER_PAGE = 20;

export const ResourceView: React.FC<ResourceViewProps> = ({ selectedResource, onShowCredentials, hasCredentials }) => {
  const [data, setData] = useState<any[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

  // Debounce search term
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setCurrentPage(1); // Reset to first page on new search
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const loadData = useCallback(async () => {
    if (!hasCredentials) {
      setIsLoading(false);
      setData([]);
      setTotalItems(0);
      return;
    }
    setIsLoading(true);
    setError(null);
    const { data: apiData, total, error: apiError } = await fetchApiData(selectedResource, {
      page: currentPage,
      pageSize: ITEMS_PER_PAGE,
      searchTerm: debouncedSearchTerm,
    });
    
    if (apiError) {
      setError(apiError);
      setData([]);
      setTotalItems(0);
    } else {
      setData(apiData);
      setTotalItems(total);
    }

    setIsLoading(false);
  }, [selectedResource, currentPage, debouncedSearchTerm, hasCredentials]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // When resource changes, clear item selection and reset search/page
  useEffect(() => {
    setSelectedItem(null);
    setCurrentPage(1);
    setSearchTerm('');
  }, [selectedResource]);

  const NoCredentialsView = () => (
    <div className="text-center p-12">
      <h3 className="text-xl font-semibold text-text-main">Connect to Modern Treasury API</h3>
      <p className="mt-2 text-text-secondary max-w-md mx-auto">
        To browse live data from your Modern Treasury account, you need to provide your Organization ID and API Key.
      </p>
      <button
        onClick={onShowCredentials}
        className="mt-6 flex items-center mx-auto bg-primary text-white px-6 py-2 rounded-md hover:bg-primary-hover transition-colors font-semibold"
      >
        Set Credentials <ArrowRightIcon className="w-4 h-4 ml-2" />
      </button>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col h-full bg-background">
      <header className="flex-shrink-0 h-16 bg-surface border-b border-border flex items-center justify-between px-6">
        <h2 className="text-2xl font-bold text-text-main">{formatResourceName(selectedResource)}</h2>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search (not implemented)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64 bg-background border border-border rounded-md py-2 pl-10 pr-4 focus:ring-2 focus:ring-primary focus:outline-none text-sm disabled:opacity-50"
              aria-label={`Search ${formatResourceName(selectedResource)}`}
              disabled={true} // Disabling search until properly implemented
            />
            <SearchIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col overflow-y-auto">
          {!hasCredentials ? <NoCredentialsView /> :
            isLoading ? (
            <div className="p-6 text-center text-text-secondary">Loading live data...</div>
          ) : error ? (
            <div className="p-6 text-center text-danger bg-danger/10 m-4 rounded-md">
              <h4 className="font-bold">Error fetching data</h4>
              <p className="text-sm">{error}</p>
            </div>
          ) : (
            <ResourceList
              data={data}
              onView={setSelectedItem}
              selectedItem={selectedItem}
            />
          )}
        </div>
        
        {selectedItem && (
          <ResourceDetail
            item={selectedItem}
            onClose={() => setSelectedItem(null)}
            resourceName={formatResourceName(selectedResource, false)}
          />
        )}
      </div>
      
      {hasCredentials && <Pagination
          currentPage={currentPage}
          totalItems={totalItems}
          itemsPerPage={ITEMS_PER_PAGE}
          onPageChange={setCurrentPage}
      />}
    </div>
  );
};
