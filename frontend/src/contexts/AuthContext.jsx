import { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import * as authApi from "../api/auth";
import { toast } from "../components/ui/sonner";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  //console.log('Initial token from localStorage:', token); // Debug log

  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          //console.log('Loading user with token:', token); // Debug log
          const { user } = await authApi.getProfile(token);
          if (!user || !user.role) {
            throw new Error("Invalid user data received");
          }
          setUser(user);
        } catch (error) {
          console.error("Failed to load user profile:", error.message);
          if (error.response?.status === 401) {
            //console.log('Clearing invalid token and redirecting to login'); // Debug log
            toast.error("Session expired. Please log in again.");
            setToken(null);
            localStorage.removeItem("token");
            navigate("/login");
          }
        }
      }
      setLoading(false);
    };
    loadUser();
  }, [token, navigate]);

  const login = async ({ email, password }) => {
  try {
    console.log('Login attempt with:', { email }); // Debug log
    const { user, token } = await authApi.login({ email, password });
    console.log('Login response:', { user, token }); // Debug log
    if (!user || !user.role) {
      throw new Error("Invalid user data received");
    }
    setUser(user);
    setToken(token);
    localStorage.setItem("token", token);
    navigate(user.role === "admin" ? "/admin" : "/");
  } catch (error) {
    throw error;
  }
};

  const googleLogin = async (credential) => {
    try {
      //console.log('Google login attempt with credential:', credential); // Debug log
      const { user, token } = await authApi.googleLogin(credential);
      if (!user || !user.role) {
        throw new Error("Invalid user data received");
      }
      setUser(user);
      setToken(token);
      localStorage.setItem("token", token);
      navigate(user.role === "admin" ? "/admin" : "/");
    } catch (error) {
      throw error;
    }
  };

  const requestOtp = async (data) => {
    //console.log('Requesting OTP for:', data); // Debug log
    await authApi.requestOtp(data);
  };

  const verifyOtp = async ({ email, phone, otp, isSignup = false }) => {
    try {
      //console.log('Verifying OTP with:', { email, phone, otp }); // Debug log
      const response = await authApi.verifyOtp({ email, phone, otp });
      if (isSignup) {
        return response;
      } else {
        const { user, token } = response;
        if (!user || !user.role) {
          throw new Error("Invalid user data received");
        }
        setUser(user);
        setToken(token);
        localStorage.setItem("token", token);
        navigate(user.role === "admin" ? "/admin" : "/");
      }
    } catch (error) {
      throw error;
    }
  };

  const requestSignupOtp = async (data) => {
    //console.log('Requesting signup OTP for:', data); // Debug log
    await authApi.requestSignupOtp(data);
  };

  const signup = async (data) => {
    try {
      //console.log('Signup attempt with:', data); // Debug log
      const { token } = await authApi.signup(data);
      setToken(token);
      localStorage.setItem("token", token);
      const { user } = await authApi.getProfile(token);
      if (!user || !user.role) {
        throw new Error("Invalid user data received");
      }
      setUser(user);
      navigate(user.role === "admin" ? "/admin" : "/");
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    toast.success("Logged out successfully", {
      action: { label: "Close", onClick: () => {} },
    });
    navigate("/login");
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