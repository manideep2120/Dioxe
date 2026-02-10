import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { fetchProfile, login as loginApi, register as registerApi } from '../api/endpoints';
import { setStoredToken } from '../api/client';
import { MOCK_DATA, User } from '../data/mockData';

type AuthUser = {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  name: string;
  role: 'admin' | 'manager' | 'employee';
  jobTitle?: string;
  salaryMonthly?: number;
  token?: string;
};

const normalizeRole = (role: any): 'admin' | 'manager' | 'employee' => {
  const r = String(role || '').toLowerCase();
  if (r === 'admin' || r === 'manager' || r === 'employee') return r as 'admin' | 'manager' | 'employee';
  return 'employee';
};

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithUser: (user: User) => Promise<void>;
  register: (payload: { email: string; password: string; firstName: string; lastName: string; organizationCode?: string; role?: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  loading: true,
  login: async () => {},
  loginWithUser: async () => {},
  register: async () => {},
  logout: async () => {},
  refreshProfile: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }): JSX.Element => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const bootstrap = useCallback(async () => {
    setLoading(true);
    try {
      setUser(null);
      setToken(null);
      await setStoredToken(null);
    } catch (error: any) {
      console.error('Bootstrap error:', error);
      await setStoredToken(null);
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      let mockUser = MOCK_DATA.users.find(u => u.email === email);
      
      if (!mockUser) {
        mockUser = {
          id: 'mock-user-fallback',
          name: 'Mock Admin',
          email: email,
          role: 'admin',
          firstName: 'Mock',
          lastName: 'Admin', 
          jobTitle: 'Administrator',
          salaryMonthly: 5000
        } as any;
      }
      
      if (mockUser) {
        const token = 'mock-jwt-token-' + Date.now();
        await setStoredToken(token);
        setToken(token);
        
        const normalized: AuthUser = {
          id: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
          role: normalizeRole(mockUser.role || 'employee'), 
          jobTitle: mockUser.jobTitle || 'Employee',
          salaryMonthly: mockUser.salaryMonthly,
          token: token
        };
        setUser(normalized);
      }
    } catch (error: any) {
      console.error('Login error:', error);
    }
  }, []);

  const loginWithUser = useCallback(async (selectedUser: User) => {
    try {
      const userCredentialsMap: { [key: string]: { email: string; password: string } } = {
        'user1': { email: 'admin@company.com', password: 'admin123' },
        'user2': { email: 'rajesh@company.com', password: 'manager123' },
        'user3': { email: 'alice@company.com', password: 'employee123' },
      };
      
      const credentials = userCredentialsMap[selectedUser.id] || { 
        email: selectedUser.email || 'admin@company.com', 
        password: 'employee123' 
      };
      
      const res = await loginApi({ email: credentials.email, password: credentials.password });
      await setStoredToken(res.token);
      setToken(res.token);
      
      const backendUser = res?.user;
      if (backendUser) {
        const normalized: AuthUser = {
          id: backendUser.id,
          email: backendUser.email,
          firstName: (backendUser as any).first_name || (backendUser as any).firstName,
          lastName: (backendUser as any).last_name || (backendUser as any).lastName,
          name: backendUser.name || 'User',
          role: normalizeRole(backendUser.role),
          jobTitle: (backendUser as any).jobTitle || (backendUser as any).job_title || undefined,
          salaryMonthly: (backendUser as any).salaryMonthly || (backendUser as any).salary_monthly || undefined,
        };
        setUser(normalized);
      }
    } catch (apiError: any) {
      const token = 'mock-jwt-token-' + Date.now();
      await setStoredToken(token);
      setToken(token);
      
      const normalized: AuthUser = {
        id: selectedUser.id,
        email: selectedUser.email,
        name: selectedUser.name,
        role: normalizeRole(selectedUser.role),
        jobTitle: (selectedUser as any).jobTitle,
        salaryMonthly: (selectedUser as any).salaryMonthly,
        token: token
      };
      setUser(normalized);
    }
  }, []);

  const register = useCallback(async (payload: any) => {
    try {
      const res = await registerApi(payload);
      await setStoredToken(res.token);
      setToken(res.token);
      if (res?.user) setUser({ ...res.user, role: normalizeRole(res.user.role) } as AuthUser);
    } catch (error: any) {
      console.error('Registration error:', error);
    }
  }, []);

  const logout = useCallback(async () => {
    await setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const res = await fetchProfile();
      if (res?.user) setUser({ ...res.user, role: normalizeRole(res.user.role) } as AuthUser);
    } catch (error: any) {
      console.error('Refresh error:', error);
    }
  }, []);

  const value = useMemo(() => ({ user, token, loading, login, loginWithUser, register, logout, refreshProfile }), [user, token, loading, login, loginWithUser, register, logout, refreshProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};