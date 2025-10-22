
import React, { useState, useMemo, useCallback } from 'react';
import { LogEntry, Filters } from './types';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import FilterBar from './components/FilterBar';
import LogTable from './components/LogTable';
import LogDetail from './components/LogDetail';

const App: React.FC = () => {
  const [allLogs, setAllLogs] = useState<LogEntry[]>([]);
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
  const [filters, setFilters] = useState<Filters>({
    searchTerm: '',
    type: 'all',
    method: 'all',
  });

  const handleLogsLoaded = (logs: LogEntry[]) => {
    // Sort by timestamp descending by default
    const sortedLogs = logs.sort((a, b) => b.timestamp - a.timestamp);
    setAllLogs(sortedLogs);
    setSelectedLog(null);
  };

  const handleClearLogs = () => {
    setAllLogs([]);
    setSelectedLog(null);
  };
  
  const filteredLogs = useMemo(() => {
    return allLogs.filter(log => {
      const searchTermMatch = log.url ? log.url.toLowerCase().includes(filters.searchTerm.toLowerCase()) : 
                                log.src ? log.src.toLowerCase().includes(filters.searchTerm.toLowerCase()) :
                                log.href ? log.href.toLowerCase().includes(filters.searchTerm.toLowerCase()) : true;

      const typeMatch = filters.type === 'all' || log.type === filters.type;

      const methodMatch = filters.method === 'all' || ('method' in log && log.method?.toUpperCase() === filters.method);

      return searchTermMatch && typeMatch && methodMatch;
    });
  }, [allLogs, filters]);

  const handleSelectLog = useCallback((log: LogEntry) => {
    setSelectedLog(log);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedLog(null);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col">
      <Header />
      <main className="flex-grow p-4 sm:p-6 lg:p-8 flex flex-col">
        {allLogs.length === 0 ? (
          <div className="flex-grow flex items-center justify-center">
            <FileUpload onLogsLoaded={handleLogsLoaded} />
          </div>
        ) : (
          <div className="flex flex-col flex-grow bg-gray-800 rounded-lg shadow-2xl overflow-hidden">
            <FilterBar filters={filters} setFilters={setFilters} onClear={handleClearLogs} recordCount={filteredLogs.length} />
            <div className="flex-grow flex overflow-hidden">
              <div className="w-full lg:w-3/5 overflow-y-auto">
                <LogTable logs={filteredLogs} onSelectLog={handleSelectLog} selectedLog={selectedLog} />
              </div>
              <div className="hidden lg:block lg:w-2/5 border-l border-gray-700 overflow-y-auto">
                {selectedLog ? <LogDetail log={selectedLog} onClose={handleCloseDetail} /> : <div className="p-8 text-center text-gray-500">Select a log entry to see details.</div>}
              </div>
            </div>
          </div>
        )}
      </main>
      {selectedLog && (
        <div className="lg:hidden">
            <LogDetail log={selectedLog} onClose={handleCloseDetail} isModal={true} />
        </div>
      )}
    </div>
  );
};

export default App;
