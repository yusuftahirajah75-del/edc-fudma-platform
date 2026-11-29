import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole, LoginInput, RegisterInput } from '../../types';
import { authService } from '../../services/auth.service';
import {
  USER_STORAGE_KEY,
  getStoredToken,
  setStoredAuth,
  clearStoredAuth,
} from '../../lib/api';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginInput) => Promise<User | undefined>;
  register: (data: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isSuperAdmin: boolean;
  isCenterAdmin: boolean;
  isUnitManager: boolean;
  isStaff: boolean;
  isCustomer: boolean;
  hasRole: (...roles: UserRole[]) => boolean;
  hasUnitAccess: (unitId: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const getInitialStoredUser = (): User | null => {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(getInitialStoredUser);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchCurrentUser = useCallback(async () => {
    const token = getStoredToken();
    try {
      const response = await authService.getCurrentUser();
      if (response.success && response.data) {
        setUser(response.data);
        setStoredAuth(undefined, response.data);
      } else if (!token) {
        setUser(null);
        clearStoredAuth();
      }
    } catch (err: any) {
      // Only clear session if token is explicitly invalid/expired (not on temporary network errors)
      const msg = (err?.message || '').toLowerCase();
      if (msg.includes('invalid') || msg.includes('expired') || msg.includes('missing') || msg.includes('deactivated')) {
        setUser(null);
        clearStoredAuth();
      }
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const login = async (data: LoginInput): Promise<User | undefined> => {
    setIsLoading(true);
    try {
      const response = await authService.login(data);
      if (response.success && response.data) {
        setStoredAuth(response.data.accessToken, response.data.user);
        setUser(response.data.user);
        return response.data.user;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterInput) => {
    setIsLoading(true);
    try {
      const response = await authService.register(data);
      if (response.success && response.data) {
        setStoredAuth(response.data.accessToken, response.data.user);
        setUser(response.data.user);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore logout network errors
    } finally {
      clearStoredAuth();
      setUser(null);
    }
  };

  const refreshUser = async () => {
    await fetchCurrentUser();
  };

  const isSuperAdmin = user?.role === UserRole.SUPER_ADMIN;
  const isCenterAdmin = user?.role === UserRole.CENTER_ADMIN || isSuperAdmin;
  const isUnitManager = user?.role === UserRole.UNIT_MANAGER;
  const isStaff =
    user?.role === UserRole.SUPER_ADMIN ||
    user?.role === UserRole.CENTER_ADMIN ||
    user?.role === UserRole.UNIT_MANAGER ||
    user?.role === UserRole.SALES_MANAGER ||
    user?.role === UserRole.FINANCE_OFFICER ||
    user?.role === UserRole.PRODUCTION_STAFF ||
    user?.role === UserRole.CUSTOMER_SUPPORT;
  const isCustomer = user?.role === UserRole.CUSTOMER;

  const hasRole = (...roles: UserRole[]) => {
    if (!user) return false;
    if (user.role === UserRole.SUPER_ADMIN || user.role === UserRole.CENTER_ADMIN) return true;
    return roles.includes(user.role);
  };

  const hasUnitAccess = (unitId: string) => {
    if (!user) return false;
    if (user.role === UserRole.SUPER_ADMIN || user.role === UserRole.CENTER_ADMIN) return true;
    if (!user.staffProfile?.unitAssignments || user.staffProfile.unitAssignments.length === 0) return true;
    return user.staffProfile.unitAssignments.some(ua => ua.unitId === unitId);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
        isSuperAdmin,
        isCenterAdmin,
        isUnitManager,
        isStaff,
        isCustomer,
        hasRole,
        hasUnitAccess,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
