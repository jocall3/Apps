
import React, { useState } from 'react';

interface DriveTokenInputProps {
    onSubmit: (token: string) => void;
}

const DriveTokenInput: React.FC<DriveTokenInputProps> = ({ onSubmit }) => {
    const [token, setToken] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (token.trim()) {
            onSubmit(token.trim());
        }
    };

    return (
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6 mt-8 max-w-lg mx-auto text-center shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-2">Connect to Google Drive</h2>
            <p className="text-gray-400 mb-4">
                To save your creations, provide a Google Drive API access token.
            </p>
             <div className="text-left text-sm bg-gray-900/50 p-3 rounded-lg text-gray-400 mb-4">
                <p className="font-semibold text-gray-300">How to get a token:</p>
                <ol className="list-decimal list-inside mt-1 space-y-1">
                    <li>Go to <a href="https://developers.google.com/oauthplayground/" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">Google OAuth 2.0 Playground</a>.</li>
                    <li>In "Step 1", find and authorize the <strong className="text-white">Drive API v3</strong> scope: <code className="text-xs">https://www.googleapis.com/auth/drive.file</code></li>
                    <li>Click "Exchange authorization code for tokens" and copy your <strong className="text-white">Access token</strong>.</li>
                </ol>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
                <input
                    type="password"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste your access token here"
                    className="flex-grow bg-gray-700 text-white border border-gray-600 rounded-md px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    aria-label="Google Drive Access Token"
                />
                <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-md transition-colors duration-200"
                >
                    Set Token
                </button>
            </form>
        </div>
    );
};

export default DriveTokenInput;
