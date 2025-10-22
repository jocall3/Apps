
import React, { useState, useCallback } from 'react';

interface ApiKeyDisplayProps {
  apiKey: string;
  onReveal: () => void;
  loading: boolean;
}

export function ApiKeyDisplay({ apiKey, onReveal, loading }: ApiKeyDisplayProps) {
  const [showFullSecret, setShowFullSecret] = useState(false);

  if (!apiKey) {
    return null;
  }

  const truncatedSecret = `sk_live_••••••••••••••••${apiKey.slice(-4)}`;
  const keySecret = showFullSecret && !loading ? apiKey : truncatedSecret;

  const handleClick = useCallback((event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (!showFullSecret) {
      onReveal();
    }
    setShowFullSecret(prev => !prev);
  }, [onReveal, showFullSecret]);

  return (
    <div className="fs-exclude flex items-center bg-gray-700/50 px-3 py-1.5 rounded-md shadow-inner text-sm font-mono mt-4">
      <span className={`break-all ${showFullSecret ? 'text-green-300' : 'text-gray-400'}`}>{keySecret}</span>
      <button
        onClick={handleClick}
        className="ml-auto text-green-400 hover:text-green-300 transition-colors duration-200 text-xs font-bold focus:outline-none"
        disabled={loading}
      >
        {loading ? '...' : showFullSecret ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}
