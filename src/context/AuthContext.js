import React, { createContext, useState, useEffect, useContext } from 'react';
import * as SecureStore from 'expo-secure-store';
import client from '../api/client';
import { useNavigation } from '@react-navigation/native';

export const AuthContext = createContext({
  isAuthenticated: false,
  setIsAuthenticated: () => {},
  loading: true,
  logout: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

// Hook to block access to auth screens if already authenticated
export function useBlockAuthScreens() {
  const { isAuthenticated, loading } = useAuth();
  const navigation = useNavigation();
  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigation.replace('Main');
    }
  }, [isAuthenticated, loading, navigation]);
}

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const token = await SecureStore.getItemAsync('token');
        if (token) {
          client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          // Validate token with backend
          const res = await client.get('/auth/validate-token');
          console.log('Token validation response:', res);
          if (res?.data?.success) {
            setIsAuthenticated(true);
          } else {
            setIsAuthenticated(false);
            await SecureStore.deleteItemAsync('token');
            delete client.defaults.headers.common['Authorization'];
          }
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
        await SecureStore.deleteItemAsync('token');
        delete client.defaults.headers.common['Authorization'];
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const logout = async () => {
    await SecureStore.deleteItemAsync('token');
    setIsAuthenticated(false);
    delete client.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, setIsAuthenticated, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
