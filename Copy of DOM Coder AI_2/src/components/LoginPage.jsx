import React from 'react';
import { GoogleIcon, SparklesIcon } from './icons.jsx';

const LoginPage = ({ onLogin, authError }) => {
  return (
    <div className="flex flex-col items-center justify-center h-[500px] p-6 bg-gradient-to-br from-gray-900 via-gray-900 to-indigo-900/50">
      <div className="text-center">
        <div className="flex justify-center items-center mb-4">
          <SparklesIcon className="w-16 h-16 text-indigo-400" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">DOM Coder AI</h1>
        <p className="text-gray-400 mt-2">Code features directly into any webpage using AI.</p>
      </div>
      
      <div className="mt-12 w-full max-w-xs">
        <button
          onClick={onLogin}
          className="w-full flex items-center justify-center bg-white text-gray-800 font-semibold py-3 px-4 rounded-lg shadow-md hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-400"
        >
          <GoogleIcon className="w-6 h-6 mr-3" />
          Sign in with Google
        </button>
        {authError && (
          <p className="text-red-400 text-xs mt-4 text-center">
            Login failed: {authError}
          </p>
        )}
      </div>

      <div className="mt-auto text-center text-gray-500 text-xs">
        <p>By signing in, you agree to our terms of service.</p>
        <p>This extension requires access to the active tab.</p>
      </div>
    </div>
  );
};

export default LoginPage;
