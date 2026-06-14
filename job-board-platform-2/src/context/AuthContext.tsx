import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: 'job_seeker' | 'recruiter') => Promise<void>;
  logout: () => void;
  updateProfile: (updatedData: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Configure Axios defaults when token is available
  const setAxiosHeader = (jwtToken: string | null) => {
    if (jwtToken) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${jwtToken}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  };

  // Initialize session state
  useEffect(() => {
    const initSession = async () => {
      const storedToken = localStorage.getItem('jb_token');
      const storedUser = localStorage.getItem('jb_user');

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setAxiosHeader(storedToken);
          setUser(JSON.parse(storedUser));
          
          // Verify & refresh profile with server
          const response = await axios.get('/api/auth/profile', {
            headers: { Authorization: `Bearer ${storedToken}` }
          });
          setUser(response.data);
          localStorage.setItem('jb_user', JSON.stringify(response.data));
        } catch (error) {
          console.log('Session expired or invalidated. Cleared credentials.');
          // Token expired or invalid
          logout();
        }
      }
      setLoading(false);
    };

    initSession();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { token: jwtToken, user: loggedUser } = response.data;

      setToken(jwtToken);
      setUser(loggedUser);
      setAxiosHeader(jwtToken);

      localStorage.setItem('jb_token', jwtToken);
      localStorage.setItem('jb_user', JSON.stringify(loggedUser));
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Invalid email or password';
      throw new Error(msg);
    }
  };

  const register = async (name: string, email: string, password: string, role: 'job_seeker' | 'recruiter') => {
    try {
      const response = await axios.post('/api/auth/register', { name, email, password, role });
      const { token: jwtToken, user: loggedUser } = response.data;

      setToken(jwtToken);
      setUser(loggedUser);
      setAxiosHeader(jwtToken);

      localStorage.setItem('jb_token', jwtToken);
      localStorage.setItem('jb_user', JSON.stringify(loggedUser));
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Registration failed';
      throw new Error(msg);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setAxiosHeader(null);
    localStorage.removeItem('jb_token');
    localStorage.removeItem('jb_user');
  };

  const updateProfile = async (updatedData: Partial<User>) => {
    try {
      const response = await axios.put('/api/auth/profile', updatedData);
      setUser(response.data);
      localStorage.setItem('jb_user', JSON.stringify(response.data));
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Failed to update profile';
      throw new Error(msg);
    }
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const response = await axios.get('/api/auth/profile');
      setUser(response.data);
      localStorage.setItem('jb_user', JSON.stringify(response.data));
    } catch (error) {
      console.error('Refresher user error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
