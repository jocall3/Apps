import React, { useState, useEffect } from 'react';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import DashboardPage from './pages/DashboardPage';

const App: React.FC = () => {
  const getRouteFromHash = () => {
    const hash = window.location.hash.slice(1); // remove '#'
    if (['/login', '/signup', '/dashboard'].includes(hash)) {
      return hash.slice(1); // remove '/'
    }
    return 'home';
  };

  const [route, setRoute] = useState(getRouteFromHash());

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(getRouteFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const navigateTo = (path: 'home' | 'login' | 'signup' | 'dashboard') => {
    window.location.hash = `/${path}`;
  };

  const renderPage = () => {
    switch (route) {
      case 'login':
        return <LoginPage navigateTo={navigateTo} />;
      case 'signup':
        return <SignUpPage navigateTo={navigateTo} />;
      case 'dashboard':
        return <DashboardPage navigateTo={navigateTo} />;
      case 'home':
      default:
        return <HomePage navigateTo={navigateTo} />;
    }
  };

  return <div className="animate-fade-in">{renderPage()}</div>;
};

export default App;
