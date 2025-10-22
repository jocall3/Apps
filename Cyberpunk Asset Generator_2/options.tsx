/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
declare const chrome: any;

import { render } from 'preact';
import { useState, useEffect, useCallback } from 'preact/hooks';

const Options = () => {
    const [apiKey, setApiKey] = useState('');
    const [status, setStatus] = useState('');

    useEffect(() => {
        if (!chrome.storage || !chrome.storage.sync) {
            setStatus('Error: Chrome Storage API not available.');
            return;
        }
        chrome.storage.sync.get(['geminiApiKey'], (result: { [key: string]: string }) => {
            if (result.geminiApiKey) {
                setApiKey(result.geminiApiKey);
            }
        });
    }, []);

    const saveOptions = useCallback(() => {
        if (!chrome.storage || !chrome.storage.sync) {
            setStatus('Error: Could not save. Chrome Storage not available.');
            return;
        }
        chrome.storage.sync.set({ geminiApiKey: apiKey }, () => {
            setStatus('API Key saved!');
            setTimeout(() => setStatus(''), 2000);
        });
    }, [apiKey]);

    return (
        <div className="options-container">
            <h1>Settings</h1>
            <p>You need a Google Gemini API key to use this extension. You can get one from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a>.</p>
            <div>
                <label htmlFor="api-key-input">Gemini API Key</label>
                <input
                    id="api-key-input"
                    type="password"
                    value={apiKey}
                    onInput={(e) => setApiKey((e.target as HTMLInputElement).value)}
                    placeholder="Enter your API key here"
                />
            </div>
            <button onClick={saveOptions} className="main-button save-button">Save</button>
            <div className="status-message" aria-live="polite">{status}</div>
        </div>
    );
};

render(<Options />, document.getElementById('root') as HTMLElement);