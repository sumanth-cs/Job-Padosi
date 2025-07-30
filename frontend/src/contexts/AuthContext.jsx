import { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authApi from '../api/auth';
import { toast } from '../components/ui/sonner';

// Create AuthContext
export const AuthContext = createContext();

// AuthProvider to manage authentication state
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Load user data on mount if token exists
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const { user } = await authApi.getProfile(token);
          setUser(user);
        } catch (error) {
          console.error('Failed to load user profile:', error.message);
          if (error.response?.status === 401) {
            toast.error('Session expired. Please log in again.');
            setToken(null);
            localStorage.removeItem('token');
            navigate('/login');
          }
        }
      }
      setLoading(false);
    };
    loadUser();
  }, [token, navigate]);

  // Login: Store token and user data
  const login = async ({ email, password }) => {
    try {
      const { user, token } = await authApi.login({ email, password });
      setUser(user);
      setToken(token);
      localStorage.setItem('token', token);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (error) {
      throw error; // Handled in login component
    }
  };

  // Google Login
  const googleLogin = async (credential) => {
    try {
      const { user, token } = await authApi.googleLogin(credential);
      setUser(user);
      setToken(token);
      localStorage.setItem('token', token);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (error) {
      throw error; // Handled in login component
    }
  };

  // Request OTP for login
  const requestOtp = async (email) => {
    await authApi.requestOtp(email);
  };

  // Verify OTP for login
  const verifyOtp = async ({ email, otp }) => {
    try {
      const { user, token } = await authApi.verifyOtp({ email, otp });
      setUser(user);
      setToken(token);
      localStorage.setItem('token', token);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (error) {
      throw error; // Handled in login component
    }
  };

  // Request OTP for signup
  const requestSignupOtp = async (email) => {
    await authApi.requestSignupOtp(email);
  };

  // Signup: Register user and fetch profile
  const signup = async (data) => {
    try {
      const { token } = await authApi.signup(data);
      setToken(token);
      localStorage.setItem('token', token);
      const { user } = await authApi.getProfile(token);
      setUser(user);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (error) {
      throw error; // Handled in signup component
    }
  };

  // Logout: Clear user data and token
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    toast.success('Logged out successfully',{
      action: { label: 'Close', onClick: () => {} },
    });
    navigate('/login');
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, googleLogin, requestOtp, verifyOtp, requestSignupOtp, signup, logout, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}