import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../lib/axios';
import type { User, RegisterData, AuthResponse } from "@/types/Auth.types";
import type { ApiResponse } from "@/types/Api.types";


interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => 
    localStorage.getItem('accessToken')
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('accessToken');
      
      if (storedToken) {
        try {
          // Use apiClient which automatically adds Authorization header
          const response = await apiClient.get<ApiResponse<User>>('/auth/me');
          
          if (response.data.success) {
            setUser(response.data.data);
          } else {
            // Invalid response format
            handleLogout();
          }
        } catch (error) {
          console.error('Failed to authenticate:', error);
          // Don't logout here - interceptor will handle 401
        }
      }
      setIsLoading(false);
    };
    
    initAuth();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    setToken(null);
    setUser(null);
    navigate('/login');
  };

  const login = async (email: string, password: string) => {
    try {
      setError(null);
      setIsLoading(true);
      
      const response = await apiClient.post<ApiResponse<AuthResponse>>(
        '/auth/login', 
        { email, password }
      );
      
      if (response.data.success) {
        const authData = response.data.data;
        
        // Save token to localStorage
        localStorage.setItem('accessToken', authData.accessToken);
        setToken(authData.accessToken);
        
        // Create user object from AuthResponse
        setUser({
          uuid: authData.userUuid,
          email: authData.email,
          name: authData.name,
          role: authData.role,
          phoneNumber: authData.phoneNumber,
          isActive: true,
          isVerified: true,
        });
        
        navigate('/dashboard');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Login failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData) => {
    try {
      setError(null);
      setIsLoading(true);
      
      const response = await apiClient.post<ApiResponse<AuthResponse>>(
        '/auth/register', 
        data
      );
      
      if (response.data.success) {
        const authData = response.data.data;
        
        // Save token to localStorage
        localStorage.setItem('accessToken', authData.accessToken);
        setToken(authData.accessToken);
        
        // Create user object from AuthResponse
        setUser({
          uuid: authData.userUuid,
          email: authData.email,
          name: authData.name,
          role: authData.role,
          phoneNumber: authData.phoneNumber,
          isActive: true,
          isVerified: false, // New users typically need email verification
        });
        
        navigate('/dashboard');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Registration failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    handleLogout();
  };

  const clearError = () => {
    setError(null);
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        token, 
        isLoading, 
        isAuthenticated: !!user && !!token,
        error,
        login, 
        register, 
        logout,
        clearError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}