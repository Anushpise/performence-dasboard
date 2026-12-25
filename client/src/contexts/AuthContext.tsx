import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types';
import api from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
  switchDemoRole: (role: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('nexopps_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('nexopps_token');
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('nexopps_token', newToken);
    localStorage.setItem('nexopps_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('nexopps_token');
    localStorage.removeItem('nexopps_user');
    window.location.href = '/login';
  };

  const refreshUser = async () => {
    try {
      if (!token) return;
      const res = await api.get('/auth/me');
      setUser(res.data.user);
      localStorage.setItem('nexopps_user', JSON.stringify(res.data.user));
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  const switchDemoRole = async (role: string) => {
    setIsLoading(true);
    try {
      const emailMap: Record<string, string> = {
        SUPER_ADMIN: 'admin@nexopps.io',
        AGENCY_OWNER: 'owner@apexgrowth.io',
        AGENCY_MANAGER: 'manager@apexgrowth.io',
        MARKETING_EXEC: 'marketing@apexgrowth.io',
        SALES_EXEC: 'sales@apexgrowth.io',
        CLIENT: 'client@starlight.io',
      };

      const email = emailMap[role] || 'owner@apexgrowth.io';
      const res = await api.post('/auth/login', {
        email,
        password: 'Password@123',
      });

      login(res.data.token, res.data.user);
    } catch (err) {
      console.error('Failed to switch demo account:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('nexopps_token');
      if (savedToken) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.user);
        } catch {
          localStorage.removeItem('nexopps_token');
          localStorage.removeItem('nexopps_user');
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        logout,
        refreshUser,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
