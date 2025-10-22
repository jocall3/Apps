import React from 'react';

interface BrowserViewProps {
  url: string;
}

export const BrowserView: React.FC<BrowserViewProps> = ({ url }) => {
  return (
    <div className="w-full h-full bg-slate-900 relative">
       <div className="absolute inset-0 top-0 left-0 p-4 bg-black/30 backdrop-blur-sm z-10 pointer-events-none">
        <div className="bg-yellow-900/50 border border-yellow-700 text-yellow-200 text-xs rounded-md p-2">
          <strong>Note:</strong> Some websites may not load in this frame due to their security settings (e.g., X-Frame-Options header). This is a standard browser security feature. The "Make App" feature will still work by analyzing the URL.
        </div>
      </div>
      <iframe
        key={url} // Force re-render on URL change
        src={url}
        title="Web Browser"
        className="w-full h-full border-0"
        sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-presentation"
      ></iframe>
    </div>
  );
};
