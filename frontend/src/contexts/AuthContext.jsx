import { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authApi from '../api/auth';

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
          setToken(null);
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    loadUser();
  }, [token]);

  // Login: Store token and user data
  const login = async ({ email, password }) => {
    const { user, token } = await authApi.login({ email, password });
    setUser(user);
    setToken(token);
    localStorage.setItem('token', token);
    navigate(user.role === 'admin' ? '/admin' : '/');
  };

  // Google Login
  const googleLogin = async (credential) => {
    const { user, token } = await authApi.googleLogin(credential);
    setUser(user);
    setToken(token);
    localStorage.setItem('token', token);
    navigate(user.role === 'admin' ? '/admin' : '/');
  };

  // Request OTP for login
  const requestOtp = async (email) => {
    await authApi.requestOtp(email);
  };

  // Verify OTP for login
  const verifyOtp = async ({ email, otp }) => {
    const { user, token } = await authApi.verifyOtp({ email, otp });
    setUser(user);
    setToken(token);
    localStorage.setItem('token', token);
    navigate(user.role === 'admin' ? '/admin' : '/');
  };

  // Request OTP for signup
  const requestSignupOtp = async (email) => {
    await authApi.requestSignupOtp(email);
  };

  // Signup: Register user and fetch profile
  const signup = async (data) => {
    const { token } = await authApi.signup(data);
    setToken(token);
    localStorage.setItem('token', token);
    const { user } = await authApi.getProfile(token);
    setUser(user);
    navigate(user.role === 'admin' ? '/admin' : '/');
  };

  // Logout: Clear user data and token
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, googleLogin, requestOtp, verifyOtp, requestSignupOtp, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}