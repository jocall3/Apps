
import React, { useEffect, useRef } from 'react';

interface LogDisplayProps {
  logs: string[];
}

export const LogDisplay: React.FC<LogDisplayProps> = ({ logs }) => {
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <div className="bg-slate-900 p-3 rounded-md h-full overflow-y-auto custom-scrollbar flex-grow text-sm">
      {logs.map((log, index) => (
        <p key={index} className={`font-mono ${log.toLowerCase().includes('error') ? 'text-red-400' : log.toLowerCase().includes('warn') ? 'text-yellow-400' : 'text-slate-300'} mb-1 break-words`}>
          {log}
        </p>
      ))}
      <div ref={logsEndRef} />
    </div>
  );
};
