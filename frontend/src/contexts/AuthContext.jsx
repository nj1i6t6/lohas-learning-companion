'use client'

import { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../lib/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [viewMode, setViewModeState] = useState('admin'); // 'admin' | 'user'

  useEffect(() => {
    // 初始化 viewMode
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('viewMode') : null;
      if (saved === 'user' || saved === 'admin') setViewModeState(saved);
    } catch {}
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      if (apiClient.token) {
        const userData = await apiClient.getCurrentUser();
        setUser(userData);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('檢查登入狀態失敗:', error);
      apiClient.removeToken();
    } finally {
      setLoading(false);
    }
  };

  const login = async (phone_number, otp) => {
    try {
      const response = await apiClient.login(phone_number, otp);
      setUser(response.user);
      setIsAuthenticated(true);
      return response;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await apiClient.logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('登出失敗:', error);
    }
  };

  const updateUser = async (userData) => {
    try {
      const updatedUser = await apiClient.updateUser(userData);
      setUser(updatedUser);
      return updatedUser;
    } catch (error) {
      throw error;
    }
  };

  const setAuthentication = (userData, token) => {
    apiClient.saveToken(token);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const setViewMode = (mode) => {
    const v = mode === 'user' ? 'user' : 'admin';
    setViewModeState(v);
    try { if (typeof window !== 'undefined') localStorage.setItem('viewMode', v); } catch {}
  };

  const value = {
    user,
    isAuthenticated,
    loading,
  viewMode,
    login,
    logout,
    updateUser,
    setAuthentication,
  setViewMode,
    checkAuthStatus,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth 必須在 AuthProvider 內使用');
  }
  return context;
}
