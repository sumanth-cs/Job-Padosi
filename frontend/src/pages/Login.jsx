import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/components/ui/sonner";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { initializeRecaptcha, sendPhoneOtp } from "../firebase";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

const Login = () => {
  const [activeTab, setActiveTab] = useState("email");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    phone: "",
    phoneOtp: "",
  });
  const [isPhoneOtpSent, setIsPhoneOtpSent] = useState(false);
  const [isPhoneOtpVerified, setIsPhoneOtpVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [confirmationResult, setConfirmationResult] = useState(null);
  const { login, requestOtp, verifyOtp, googleLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const container = document.getElementById("recaptcha-container");
    if (!container) {
      console.error("reCAPTCHA container not found in DOM");
    } else {
      console.log("reCAPTCHA container found:", container);
    }
  }, []);

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleSendOtp = async (type) => {
    setIsLoading(true);
    setErrors({});
    try {
      const contact = type === "email" ? formData.email : formData.phone;
      if (!contact) {
        setErrors({ [type]: `Please enter a valid ${type}` });
        toast.error(`Please enter a valid ${type}`, {
          description: `A valid ${type} is required to proceed.`,
        });
        return;
      }
      if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        setErrors({ email: "Please enter a valid email address" });
        toast.error("Please enter a valid email address", {
          description: "A valid email is required to proceed.",
        });
        return;
      }
      if (type === "phone") {
        console.log("Sending OTP to phone:", formData.phone);
        if (!/^\+\d{10,15}$/.test(formData.phone)) {
          setErrors({
            phone: "Please enter a valid phone number with country code (e.g., +919876543210)",
          });
          toast.error("Please enter a valid phone number", {
            description: "Phone number must include country code (e.g., +919876543210) and be 10-15 digits.",
          });
          return;
        }
        const container = document.getElementById("recaptcha-container");
        if (!container) {
          setErrors({
            phone: "reCAPTCHA container not found. Please refresh the page.",
          });
          toast.error("reCAPTCHA container not found", {
            description: "Please refresh the page and try again.",
          });
          return;
        }
        try {
          const recaptchaVerifier = await initializeRecaptcha("recaptcha-container");
          const result = await sendPhoneOtp(formData.phone, recaptchaVerifier);
          setConfirmationResult(result);
          setIsPhoneOtpSent(true);
          toast.success("OTP sent to phone", {
            description: "Check your messages for the OTP.",
          });
        } catch (recaptchaError) {
          console.error("reCAPTCHA initialization failed:", recaptchaError);
          setErrors({
            phone: "Failed to initialize reCAPTCHA. Please try again.",
          });
          toast.error("reCAPTCHA initialization failed", {
            description: recaptchaError.message || "Please refresh the page and try again.",
          });
          return;
        }
      } else {
        await requestOtp({ [type]: contact }); // Fixed to use requestOtp for login
        toast.success("OTP sent to email", {
          description: "Check your inbox (and spam) for the OTP.",
        });
      }
    } catch (error) {
      console.error(`Send ${type} OTP error:`, error);
      let errorMessage = `Failed to send ${type} OTP`;
      if (error.code === "auth/invalid-phone-number") {
        errorMessage = "Invalid phone number format";
      } else if (error.code === "auth/too-short") {
        errorMessage = "Phone number is too short";
      } else if (error.message.includes("reCAPTCHA")) {
        errorMessage = "reCAPTCHA verification failed";
      }
      setErrors({ [type]: errorMessage });
      toast.error(errorMessage, {
        description: "Please check your input and try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setIsLoading(true);
    try {
      const result = await confirmationResult.confirm(formData.phoneOtp);
      await verifyOtp({ phone: formData.phone, firebaseUid: result.user.uid });
      setIsPhoneOtpVerified(true);
      toast.success("Phone verified", {
        description: "You are now logged in.",
      });
      navigate("/");
    } catch (error) {
      console.error("Verify phone OTP error:", error);
      setErrors({ phoneOtp: "Invalid OTP" });
      toast.error("Invalid OTP", {
        description: "Please enter a valid OTP or request a new one.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.password) newErrors.password = "Password is required";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Please fix the form errors", {
        description: "Check all fields and try again.",
      });
      return;
    }
    setIsLoading(true);
    try {
      await login({ email: formData.email, password: formData.password });
      toast.success("Login successful", {
        description: "Welcome back!",
      });
      navigate("/");
    } catch (error) {
      console.error("Email login error:", error);
      setErrors({ general: error.message || "Login failed" });
      toast.error(error.message || "Login failed", {
        description: "Please check your credentials and try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container flex items-center justify-center py-10 min-h-screen bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl hover:shadow-2xl transition-shadow duration-300 bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-3xl sm:text-4xl font-bold text-center text-gray-900 dark:text-white">
              Login to Job Padosi
            </CardTitle>
            <p className="text-center text-gray-600 dark:text-gray-300 mt-2 text-sm sm:text-base">
              Sign in to continue your journey
            </p>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="email">Email</TabsTrigger>
                <TabsTrigger value="phone">Phone</TabsTrigger>
              </TabsList>
              <TabsContent value="email">
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="email"
                      className="text-sm font-medium text-gray-900 dark:text-white"
                    >
                      Email
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={(e) =>
                        handleChange(e.target.name, e.target.value)
                      }
                      required
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                        errors.email
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`}
                    />
                    <AnimatePresence>
                      {errors.email && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.email}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="password"
                      className="text-sm font-medium text-gray-900 dark:text-white"
                    >
                      Password
                    </Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) =>
                        handleChange(e.target.name, e.target.value)
                      }
                      required
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                        errors.password
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`}
                    />
                    <AnimatePresence>
                      {errors.password && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.password}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg transition-all duration-300"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                    ) : (
                      "Login"
                    )}
                  </Button>
                </form>
              </TabsContent>
              <TabsContent value="phone">
                <div id="recaptcha-container" className="mt-2"></div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="phone"
                      className="text-sm font-medium text-gray-900 dark:text-white"
                    >
                      Phone Number
                    </Label>
                    <div className="relative">
                      <PhoneInput
                        country={"in"}
                        value={formData.phone}
                        onChange={(phone) => handleChange("phone", phone)}
                        inputProps={{
                          name: "phone",
                          id: "phone",
                          className: `w-full rounded-lg border-gray-400 dark:border-gray-900 pl-12 ${
                            errors.phone
                              ? "border-primary/50 ring-2 ring-primary/20"
                              : ""
                          }`,
                        }}
                      />
                      {isPhoneOtpSent && isPhoneOtpVerified && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        </div>
                      )}
                    </div>
                    <AnimatePresence>
                      {errors.phone && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.phone}
                        </motion.p>
                      )}
                    </AnimatePresence>
                    {!isPhoneOtpSent && (
                      <Button
                        type="button"
                        onClick={() => handleSendOtp("phone")}
                        disabled={isLoading || !formData.phone}
                        className="w-full mt-2 bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg transition-all duration-300"
                      >
                        {isLoading ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          "Send Phone OTP"
                        )}
                      </Button>
                    )}
                  </div>
                  {isPhoneOtpSent && !isPhoneOtpVerified && (
                    <div className="space-y-2">
                      <Label
                        htmlFor="phoneOtp"
                        className="text-sm font-medium text-gray-900 dark:text-white"
                      >
                        Enter Phone OTP
                      </Label>
                      <div className="flex gap-2 items-center">
                        <Input
                          id="phoneOtp"
                          name="phoneOtp"
                          type="text"
                          placeholder="Enter 6-digit OTP"
                          value={formData.phoneOtp}
                          onChange={(e) =>
                            handleChange(e.target.name, e.target.value)
                          }
                          className={`flex-1 rounded-lg border-gray-400 dark:border-gray-900 ${
                            errors.phoneOtp
                              ? "border-primary/50 ring-2 ring-primary/20"
                              : ""
                          }`}
                        />
                        <Button
                          type="button"
                          onClick={handleVerifyOtp}
                          disabled={isLoading || !formData.phoneOtp}
                          className="bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all duration-300"
                        >
                          {isLoading ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                          ) : (
                            "Verify OTP"
                          )}
                        </Button>
                      </div>
                      <AnimatePresence>
                        {errors.phoneOtp && (
                          <motion.p
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="text-primary text-xs mt-1 flex items-center gap-1"
                          >
                            <AlertCircle className="h-4 w-4" />{" "}
                            {errors.phoneOtp}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                  {isPhoneOtpSent && isPhoneOtpVerified && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-2 text-green-600 bg-green-50 p-2 rounded-md"
                    >
                      <CheckCircle className="h-5 w-5" />
                      <span>Phone Verified Successfully</span>
                    </motion.div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200 dark:border-gray-700" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white dark:bg-gray-800 px-2 text-gray-600 dark:text-gray-300">
                  Or continue with
                </span>
              </div>
            </div>
            <div className="flex justify-center">
              <GoogleOAuthProvider
                clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}
              >
                <GoogleLogin
                  onSuccess={(credentialResponse) => {
                    googleLogin(credentialResponse.credential).catch(
                      (error) => {
                        toast.error(error.message || "Google login failed");
                      }
                    );
                  }}
                  onError={() => {
                    toast.error("Google login failed");
                  }}
                  useOneTap
                  shape="pill"
                  theme="filled_blue"
                />
              </GoogleOAuthProvider>
            </div>
            <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-300">
              Don’t have an account?{" "}
              <Link
                to="/signup"
                className="text-primary hover:underline font-medium"
              >
                Sign up
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default Login;