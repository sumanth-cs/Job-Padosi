import { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithCredential, GoogleAuthProvider } from "firebase/auth";
// import { auth } from '../firebase';
import * as authApi from "../api/auth";
import { toast } from "../components/ui/sonner";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const { data } = await authApi.getProfile(token);
          if (!data.user || !data.user.role) {
            throw new Error("Invalid user data received");
          }
          setUser(data.user);
        } catch (error) {
          console.error("Failed to load user profile:", error.message);
          if (error.response?.status === 401) {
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

  const login = async ({ email, phone, password }) => {
    try {
      const { data } = await authApi.login({ email, phone, password }); 
      if (!data.user || !data.user.role) {
        throw new Error("Invalid user data received");
      }
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem("token", data.token);
      navigate(data.user.role === "admin" ? "/admin" : "/");
      toast.success("Login successful", { description: "Welcome back!" });
    } catch (error) {
      throw new Error(error.response?.data?.message || "Login failed");
    }
  };

  const loginWithOtp = async ({ email, phone, otp, firebaseUid }) => {
    try {
      const { data } = await authApi.verifyOtp({
        email,
        phone,
        otp,
        firebaseUid,
        purpose: "login",
      });
      if (data.user) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem("token", data.token);
        navigate(data.user.role === "admin" ? "/admin" : "/");
        toast.success("Login successful", { description: "Welcome back!" });
      } else {
        throw new Error("Invalid OTP response");
      }
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "OTP verification failed"
      );
    }
  };

  const googleLogin = async (credential) => {
    try {
      const googleCredential = GoogleAuthProvider.credential(credential);
      const userCredential = await signInWithCredential(auth, googleCredential);
      const idToken = await userCredential.user.getIdToken();
      const { data } = await authApi.googleLogin({ credential: idToken });
      if (!data.user || !data.user.role) {
        throw new Error("Invalid user data received");
      }
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem("token", data.token);
      navigate(data.user.role === "admin" ? "/admin" : "/");
      toast.success("Google login successful", { description: "Welcome!" });
    } catch (error) {
      throw new Error(error.response?.data?.message || "Google login failed");
    }
  };

  const requestOtp = async (data, isSignup = false) => {
    try {
      const endpoint = isSignup
        ? authApi.requestSignupOtp
        : authApi.requestLoginOtp;
      await endpoint(data);
      toast.success(`OTP sent to ${data.email ? "email" : "phone"}`);
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to send OTP");
    }
  };

  const verifyOtp = async ({
    email,
    phone,
    otp,
    firebaseUid,
    purpose = "signup",
  }) => {
    try {
      const response = await authApi.verifyOtp({
        email,
        phone,
        otp,
        firebaseUid,
        purpose,
      });
      if (purpose === "login" && response.data.user) {
        setUser(response.data.user);
        setToken(response.data.token);
        localStorage.setItem("token", response.data.token);
        navigate(response.data.user.role === "admin" ? "/admin" : "/");
        toast.success("Login successful", { description: "Welcome back!" });
      }
      return response;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "OTP verification failed"
      );
    }
  };

  const signup = async (data) => {
    try {
      const { data: responseData } = await authApi.signup(data);
      setToken(responseData.token);
      localStorage.setItem("token", responseData.token);
      const { data: profileData } = await authApi.getProfile(
        responseData.token
      );
      if (!profileData.user || !profileData.user.role) {
        throw new Error("Invalid user data received");
      }
      setUser(profileData.user);
      navigate(profileData.user.role === "admin" ? "/admin" : "/");
      toast.success("Account created successfully", {
        description: "Please verify your email or phone in your profile.",
      });
    } catch (error) {
      throw new Error(error.response?.data?.message || "Signup failed");
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    // auth.signOut();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        loginWithOtp,
        googleLogin,
        requestOtp,
        verifyOtp,
        signup,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
