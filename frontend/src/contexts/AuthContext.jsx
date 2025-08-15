import { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, signInWithCredential, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../firebase';
import * as authApi from '../api/auth';
import { toast } from '../components/ui/sonner';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const { user } = await authApi.getProfile(token);
          if (!user || !user.role) {
            throw new Error('Invalid user data received');
          }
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

  const login = async ({ email, password }) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await userCredential.user.getIdToken();
      const { user, token } = await authApi.login({ email, firebaseUid: userCredential.user.uid });
      if (!user || !user.role) {
        throw new Error('Invalid user data received');
      }
      setUser(user);
      setToken(token);
      localStorage.setItem('token', token);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (error) {
      throw error;
    }
  };

  const googleLogin = async (credential) => {
    try {
      const googleCredential = GoogleAuthProvider.credential(credential);
      const userCredential = await signInWithCredential(auth, googleCredential);
      const idToken = await userCredential.user.getIdToken();
      const { user, token } = await authApi.googleLogin(idToken);
      if (!user || !user.role) {
        throw new Error('Invalid user data received');
      }
      setUser(user);
      setToken(token);
      localStorage.setItem('token', token);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (error) {
      throw error;
    }
  };

  const requestOtp = async (data) => {
    await authApi.requestOtp(data);
  };

  const verifyOtp = async ({ email, phone, otp, firebaseUid, isSignup = false }) => {
    try {
      const response = await authApi.verifyOtp({ email, phone, otp, firebaseUid });
      if (isSignup) {
        return response;
      } else {
        const { user, token } = response;
        if (!user || !user.role) {
          throw new Error('Invalid user data received');
        }
        setUser(user);
        setToken(token);
        localStorage.setItem('token', token);
        navigate(user.role === 'admin' ? '/admin' : '/');
      }
    } catch (error) {
      throw error;
    }
  };

  const requestSignupOtp = async (data) => {
    await authApi.requestSignupOtp(data);
  };

  const signup = async (data) => {
    try {
      const { token } = await authApi.signup(data);
      setToken(token);
      localStorage.setItem('token', token);
      const { user } = await authApi.getProfile(token);
      if (!user || !user.role) {
        throw new Error('Invalid user data received');
      }
      setUser(user);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    auth.signOut();
    toast.success('Logged out successfully', {
      action: { label: 'Close', onClick: () => {} },
    });
    navigate('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        googleLogin,
        requestOtp,
        verifyOtp,
        requestSignupOtp,
        signup,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}