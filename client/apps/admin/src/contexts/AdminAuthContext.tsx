import React, { createContext, useContext, useState, useEffect } from 'react';
import { adminAuthApi, AdminProfile, AdminLoginParams } from '../api/adminAuthApi';

interface AdminAuthContextType {
  adminUser: AdminProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: AdminLoginParams) => Promise<void>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [adminUser, setAdminUser] = useState<AdminProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('adminAccessToken');
      if (token) {
        try {
          const res = await adminAuthApi.getMe();
          if (res.data.role === 'ADMIN') {
            setAdminUser(res.data);
          } else {
            throw new Error('Non-admin user token');
          }
        } catch {
          localStorage.removeItem('adminAccessToken');
          localStorage.removeItem('adminRefreshToken');
          setAdminUser(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials: AdminLoginParams) => {
    setIsLoading(true);
    try {
      const res = await adminAuthApi.login(credentials);
      const { tokens, user } = res.data;

      if (user.role !== 'ADMIN') {
        throw new Error('Access denied: Admin role required.');
      }

      localStorage.setItem('adminAccessToken', tokens.accessToken);
      localStorage.setItem('adminRefreshToken', tokens.refreshToken);
      setAdminUser(user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('adminAccessToken');
    localStorage.removeItem('adminRefreshToken');
    setAdminUser(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        isAuthenticated: !!adminUser,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
