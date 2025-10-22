import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
// FIX: Changed to a named import to resolve the "no default export" error.
import { App } from './components/App';
import { DataProvider } from './context/DataContext';
import { FeatureFlagProvider } from './context/FeatureFlagContext';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <DataProvider>
      <FeatureFlagProvider>
        <App />
      </FeatureFlagProvider>
    </DataProvider>
  </React.StrictMode>
);
