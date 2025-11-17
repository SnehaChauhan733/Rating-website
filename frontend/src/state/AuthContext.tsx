import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../utils/apiClient';
import {
  clearStoredToken,
  getStoredToken,
  storeToken,
} from '../utils/tokenStorage';
import type { User, AuthResponse } from '../types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  signup: (payload: {
    name: string;
    email: string;
    address: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(getStoredToken());
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const bootstrap = useCallback(async () => {
    const currentToken = getStoredToken();
    if (!currentToken) {
      setLoading(false);
      return;
    }
    try {
      const response = await apiClient.get<User>('/auth/me');
      setUser(response.data);
      setToken(currentToken);
    } catch (error) {
      clearStoredToken();
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const handleAuthSuccess = (data: AuthResponse) => {
    setUser(data.user);
    setToken(data.accessToken);
    storeToken(data.accessToken);
  };

  const login = useCallback(
    async (credentials: { email: string; password: string }) => {
      const { data } = await apiClient.post<AuthResponse>(
        '/auth/login',
        credentials,
      );
      handleAuthSuccess(data);
    },
    [],
  );

  const signup = useCallback(
    async (payload: {
      name: string;
      email: string;
      address: string;
      password: string;
    }) => {
      const { data } = await apiClient.post<AuthResponse>(
        '/auth/signup',
        payload,
      );
      handleAuthSuccess(data);
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (_err) {
      // ignore
    } finally {
      clearStoredToken();
      setUser(null);
      setToken(null);
      navigate('/login');
    }
  }, [navigate]);

  const refreshProfile = useCallback(async () => {
    const { data } = await apiClient.get<User>('/auth/me');
    setUser(data);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      login,
      signup,
      logout,
      refreshProfile,
    }),
    [user, token, loading, login, signup, logout, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};

