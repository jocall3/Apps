import { useState, useCallback, useEffect } from 'react';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const validateTokenAndGetUser = useCallback(async () => {
    return new Promise((resolve) => {
      chrome.identity.getProfileUserInfo((userInfo) => {
        if (userInfo && userInfo.email) {
          setUser({ email: userInfo.email, id: userInfo.id });
        } else {
          setUser(null);
        }
        resolve();
      });
    });
  }, []);

  useEffect(() => {
    setIsLoading(true);
    chrome.identity.getAuthToken({ interactive: false }, (token) => {
      if (chrome.runtime.lastError || !token) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      validateTokenAndGetUser().finally(() => setIsLoading(false));
    });
  }, [validateTokenAndGetUser]);
  
  const login = useCallback(async () => {
    setError(null);
    try {
      const token = await new Promise((resolve, reject) => {
          chrome.identity.getAuthToken({ interactive: true }, (token) => {
              if (chrome.runtime.lastError) {
                  reject(new Error(chrome.runtime.lastError.message || "Login has been canceled by the user."));
              } else {
                  resolve(token);
              }
          });
      });

      if (token) {
        await validateTokenAndGetUser();
      } else {
        throw new Error("Authentication failed: No token received.");
      }
    } catch (e) {
      console.error("Login error:", e);
      setError(e.message || "An unknown error occurred during login.");
      setUser(null);
    }
  }, [validateTokenAndGetUser]);

  const logout = useCallback(async () => {
    chrome.identity.getAuthToken({ interactive: false }, (token) => {
        if (token) {
            // Revoke the token and clear the cache
            fetch(`https://accounts.google.com/o/oauth2/revoke?token=${token}`);
            chrome.identity.removeCachedAuthToken({ token }, () => {
                setUser(null);
            });
        }
    });
  }, []);

  return { user, isLoggedIn: !!user, isLoading, error, login, logout };
};
