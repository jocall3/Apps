
import React, { useState } from 'react';
import Login from './components/Login';
import LedgerAccounts from './components/LedgerAccounts';
import Header from './components/Header';
import { AuthState } from './types';

function App() {
  const [auth, setAuth] = useState<AuthState | null>(null);

  const handleLogin = (authData: AuthState) => {
    setAuth(authData);
  };

  const handleLogout = () => {
    setAuth(null);
  };

  if (!auth) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header onLogout={handleLogout} />
      <main className="flex-grow">
        <LedgerAccounts auth={auth} />
      </main>
    </div>
  );
}

export default App;
