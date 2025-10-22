import React from 'react';
import LoginPage from './components/LoginPage.jsx';
import MainPage from './components/MainPage.jsx';
import { useAuth } from './hooks/useAuth.js';
import { LoaderIcon } from './components/icons.jsx';

function App() {
  const { isLoggedIn, login, logout, isLoading, error } = useAuth();

  if (isLoading) {
    return (
      <div className="bg-gray-900 text-white h-[500px] flex flex-col items-center justify-center font-sans">
        <LoaderIcon className="w-8 h-8 animate-spin text-indigo-400" />
        <p className="mt-4 text-gray-400">Checking authentication...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans">
      {isLoggedIn ? <MainPage onLogout={logout} /> : <LoginPage onLogin={login} authError={error} />}
    </div>
  );
}

export default App;
