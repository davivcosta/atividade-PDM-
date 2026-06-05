import React, { createContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import api, { setAuthToken } from '../api/client';

export const AuthContext = createContext({});

const TOKEN_KEY = 'auth_token';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (token) {
        setAuthToken(token);
        try {
          const resp = await api.get('/auth/me');
          setUser(resp.data.user || null);
        } catch (e) {
          setUser(null);
          setAuthToken(null);
          await SecureStore.deleteItemAsync(TOKEN_KEY);
        }
      }
      setLoading(false);
    })();
  }, []);

  const login = async (email, password) => {
    const resp = await api.post('/auth/login', { email, password });
    const { token, user } = resp.data;
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    setAuthToken(token);
    setUser(user);
    return resp.data;
  };

  const logout = async () => {
    setUser(null);
    setAuthToken(null);
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
