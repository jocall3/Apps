
import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { UserProfile, TokenClient } from './types';

// --- Constants ---
// IMPORTANT: Replace with your actual Google Cloud Client ID.
// You can get one from the Google Cloud Console: https://console.cloud.google.com/apis/credentials
const GOOGLE_CLIENT_ID = "640024090334-hsdd93qfmcon50bcst24dt8pgjiip5as.apps.googleusercontent.com";
const SCOPES = 'https://www.googleapis.com/auth/userinfo.profile storagerelay://blob/?id=auth299062 flowName=GeneralOAuthFlow https://www.googleapis.com/auth/userinfo.email';

// --- Helper Components (defined outside the main component to prevent re-creation) ---

const GoogleIcon: React.FC = () => (
    <svg className="w-5 h-5 mr-3" viewBox="0 0 488 512" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M488 261.8C488 403.3 381.5 512 244 512 111.3 512 0 398.8 0 256S111.3 0 244 0c69.8 0 130.8 28.5 173.4 74.5l-68.2 66.3C314.5 112.5 282.5 96 244 96c-83.8 0-152.3 68.6-152.3 153s68.5 153 152.3 153c97.2 0 130.3-72.3 134-110.3H244v-87.3h244z" />
    </svg>
);

const Spinner: React.FC = () => (
    <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
        <p className="ml-4 text-gray-400">Initializing Google Auth...</p>
    </div>
);

const ClientIdWarning: React.FC = () => (
    <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-4" role="alert">
        <p className="font-bold">Configuration Required</p>
        <p className="text-sm">
            To enable Google Sign-In, please replace the placeholder <code className="bg-yellow-200 text-yellow-900 px-1 rounded-sm">GOOGLE_CLIENT_ID</code> in <code className="bg-yellow-200 text-yellow-900 px-1 rounded-sm">App.tsx</code> with your actual Google Client ID.
        </p>
    </div>
);

interface LoginScreenProps {
    onLogin: () => void;
    error: string | null;
    isConfigValid: boolean;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, error, isConfigValid }) => (
    <div className="text-center">
        <h1 className="text-3xl font-bold mb-2 text-blue-300">Welcome</h1>
        <p className="text-gray-400 mb-8">Sign in with your Google account to continue.</p>
        {isConfigValid ? (
            <button
                onClick={onLogin}
                className="w-full bg-white text-gray-700 font-semibold py-3 px-4 rounded-lg flex items-center justify-center shadow-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-400 transition-all duration-300 transform hover:-translate-y-1"
            >
                <GoogleIcon />
                <span>Sign in with Google</span>
            </button>
        ) : (
            <ClientIdWarning />
        )}
        {error && <p className="text-red-400 mt-4 text-sm">{error}</p>}
    </div>
);

interface ProfileCardProps {
    userProfile: UserProfile;
    onLogout: () => void;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ userProfile, onLogout }) => (
    <div className="text-center flex flex-col items-center animate-fade-in">
        <img
            src={userProfile.picture}
            alt="User avatar"
            className="w-24 h-24 rounded-full mb-4 border-4 border-blue-400 shadow-lg"
        />
        <h2 className="text-2xl font-bold text-gray-100">Welcome, {userProfile.given_name}!</h2>
        <p className="text-gray-400 mb-6">{userProfile.email}</p>
        <button
            onClick={onLogout}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-red-400 transition-colors duration-300"
        >
            Logout
        </button>
    </div>
);


// --- Main App Component ---

const App: React.FC = () => {
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [isClientReady, setIsClientReady] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const tokenClientRef = useRef<TokenClient | null>(null);
    const accessTokenRef = useRef<string | null>(null);

    const isConfigValid = GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";

    const fetchUserProfile = useCallback(async (token: string) => {
        try {
            const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || 'Failed to fetch user profile.');
            }
            const profile: UserProfile = await response.json();
            setUserProfile(profile);
            accessTokenRef.current = token;
            setError(null);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(`Error fetching profile: ${message}`);
            setUserProfile(null);
        }
    }, []);

    useEffect(() => {
        if (!isConfigValid) {
            setIsClientReady(true); // Allow UI to render the warning
            return;
        }

        const initializeClient = () => {
             if (window.google && window.google.accounts) {
                try {
                    const client = window.google.accounts.oauth2.initTokenClient({
                        client_id: GOOGLE_CLIENT_ID,
                        scope: SCOPES,
                        callback: (tokenResponse) => {
                            if (tokenResponse && tokenResponse.access_token) {
                                fetchUserProfile(tokenResponse.access_token);
                            } else {
                                setError('Login failed: No access token received.');
                            }
                        },
                        error_callback: (error) => {
                            if (error && error.type === 'popup_closed') {
                                setError('Sign-in window was closed.');
                            } else {
                                setError(`Login Error: ${error?.message || 'An unknown error occurred.'}`);
                            }
                        }
                    });
                    tokenClientRef.current = client;
                    setIsClientReady(true);
                } catch (e) {
                    console.error("Error initializing Google Auth Client:", e);
                    setError("Failed to initialize Google Auth Client. Is the Client ID correct and the domain authorized?");
                }
             }
        };

        // GSI script is loaded asynchronously. Poll for it to be ready.
        const intervalId = setInterval(() => {
            if (window.google?.accounts?.oauth2) {
                clearInterval(intervalId);
                initializeClient();
            }
        }, 100);

        return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isConfigValid]); // No need to include fetchUserProfile here


    const handleLogin = () => {
        setError(null);
        if (tokenClientRef.current) {
            tokenClientRef.current.requestAccessToken();
        } else {
            setError("Google client is not ready. Please try again in a moment.");
        }
    };

    const handleLogout = () => {
        const token = accessTokenRef.current;
        if (token && window.google?.accounts?.oauth2) {
            window.google.accounts.oauth2.revoke(token, () => {
                accessTokenRef.current = null;
                setUserProfile(null);
                setError(null);
            });
        } else {
            accessTokenRef.current = null;
            setUserProfile(null);
            setError(null);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4 font-sans">
            <main className="w-full max-w-md mx-auto">
                <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 min-h-[280px] flex items-center justify-center transform transition-all duration-500 hover:scale-[1.02]">
                    {!isClientReady ? (
                        <Spinner />
                    ) : userProfile ? (
                        <ProfileCard userProfile={userProfile} onLogout={handleLogout} />
                    ) : (
                        <LoginScreen onLogin={handleLogin} error={error} isConfigValid={isConfigValid} />
                    )}
                </div>
                <footer className="text-center mt-8 text-gray-500 text-sm">
                    <p>React Google OAuth Demo</p>
                </footer>
            </main>
        </div>
    );
};

export default App;
