import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/components/ui/sonner";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";

const Signup = () => {
  const [formData, setFormData] = useState({
    role: "jobseeker",
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    workStatus: "",
    companyName: "",
    companyLogoUrl: "",
    description: "",
    industry: "",
    size: "",
    website: "",
    socialLinks: { linkedin: "", twitter: "" },
    emailOtp: "",
    phoneOtp: "",
  });
  const [isEmailOtpSent, setIsEmailOtpSent] = useState(false);
  const [isPhoneOtpSent, setIsPhoneOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailOtpVerified, setIsEmailOtpVerified] = useState(false);
  const [isPhoneOtpVerified, setIsPhoneOtpVerified] = useState(false);
  const [errors, setErrors] = useState({});
  const { signup, requestSignupOtp, googleLogin, verifyOtp } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrors({ ...errors, [name]: "" });
    if (name.startsWith("socialLinks.")) {
      const key = name.split(".")[1];
      setFormData({
        ...formData,
        socialLinks: { ...formData.socialLinks, [key]: value },
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleRoleChange = (value) => {
    setFormData({ ...formData, role: value });
    setErrors({ ...errors, role: "" });
  };

  const handleWorkStatusChange = (value) => {
    setFormData({ ...formData, workStatus: value });
    setErrors({ ...errors, workStatus: "" });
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
      if (type === "phone" && !/^\+?\d{10,12}$/.test(formData.phone)) {
        setErrors({ phone: "Please enter a valid phone number" });
        toast.error("Please enter a valid phone number", {
          description: "Phone number must be 10-12 digits.",
        });
        return;
      }
      //console.log('OTP request payload:', { [type]: contact }); // Debug log
      await requestSignupOtp({ [type]: contact });
      if (type === "email") {
        setIsEmailOtpSent(true);
        toast.success("OTP sent to email", {
          description: "Check your inbox (and spam) for the OTP.",
        });
      } else {
        setIsPhoneOtpSent(true);
        toast.success("OTP sent to phone", {
          description: "Check your messages for the OTP.",
        });
      }
    } catch (error) {
      console.error(`Send ${type} OTP error:`, error);
      const errorData = error.message && error.message.includes("errors") ? JSON.parse(error.message) : null;
      if (errorData?.errors) {
        const newErrors = {};
        errorData.errors.forEach((err) => {
          newErrors[err.field] = err.message;
        });
        setErrors(newErrors);
        toast.error(errorData.message || `Failed to send ${type} OTP`, {
          description: "Please check your input and try again.",
        });
      } else {
        setErrors({ [type]: error.message || `Failed to send ${type} OTP` });
        toast.error(error.message || `Failed to send ${type} OTP`, {
          description: "Please check your input and try again.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (type) => {
    setIsLoading(true);
    try {
      const data = {
        [type]: formData[type],
        otp: formData[`${type}Otp`],
        isSignup: true,
      };
      //console.log('Verify OTP payload:', data); // Debug log
      await verifyOtp(data);
      if (type === "email") {
        setIsEmailOtpVerified(true);
        toast.success("Email verified", {
          description: "Your email has been successfully verified.",
        });
      } else {
        setIsPhoneOtpVerified(true);
        toast.success("Phone verified", {
          description: "Your phone number has been successfully verified.",
        });
      }
    } catch (error) {
      console.error(`Verify ${type} OTP error:`, error);
      const errorData = error.message && error.message.includes("errors") ? JSON.parse(error.message) : null;
      if (errorData?.errors) {
        const newErrors = {};
        errorData.errors.forEach((err) => {
          newErrors[err.field] = err.message;
        });
        setErrors({
          ...errors,
          [`${type}Otp`]: newErrors.otp || "Invalid OTP",
        });
        toast.error(errorData.message || "Invalid OTP", {
          description: "Please enter a valid OTP or request a new one.",
        });
      } else {
        setErrors({
          ...errors,
          [`${type}Otp`]: "Invalid OTP",
        });
        toast.error(error.message || "Invalid OTP", {
          description: "Please enter a valid OTP or request a new one.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.name || formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }
    if (!formData.email && !formData.phone) {
      newErrors.email = "Email or phone is required";
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (formData.phone && !/^\+?\d{10,12}$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid phone number";
    }
    if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    if (!isEmailOtpVerified && !isPhoneOtpVerified) {
      newErrors.emailOtp = "Email or phone verification is required";
    }
    if (formData.role === "employer") {
      if (!formData.companyName) newErrors.companyName = "Company name is required";
      if (!formData.companyLogoUrl) newErrors.companyLogoUrl = "Company logo URL is required";
      if (!formData.description) newErrors.description = "Company description is required";
      if (!formData.industry) newErrors.industry = "Industry is required";
      if (!formData.size) newErrors.size = "Company size is required";
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Please fix the form errors", {
        description: "Check all fields and try again.",
      });
      return;
    }
    setIsLoading(true);
    try {
      const signupData = {
        name: formData.name,
        email: formData.email || undefined,
        phone: formData.phone || undefined,
        password: formData.password,
        role: formData.role,
        workStatus: formData.workStatus || undefined,
        companyName: formData.role === "employer" ? formData.companyName : undefined,
        companyLogoUrl: formData.role === "employer" ? formData.companyLogoUrl : undefined,
        description: formData.role === "employer" ? formData.description : undefined,
        industry: formData.role === "employer" ? formData.industry : undefined,
        size: formData.role === "employer" ? formData.size : undefined,
        website: formData.website || undefined,
        socialLinks: formData.role === "employer" ? formData.socialLinks : undefined,
        // Only include OTP if not already verified
        otp: isEmailOtpVerified ? formData.emailOtp : formData.phoneOtp || undefined,
      };
      // Remove OTP from payload if already verified
      if (isEmailOtpVerified || isPhoneOtpVerified) {
        delete signupData.otp;
      }
      //console.log('Signup payload:', signupData); // Debug log
      await signup(signupData);
      toast.success("Account created successfully", {
        description: isEmailOtpVerified || isPhoneOtpVerified ? "Your account is verified!" : "Please verify your email or phone in your profile.",
      });
      navigate("/");
    } catch (error) {
      console.error("Signup error:", error.message, error.response?.data);
      const errorData = error.message && error.message.includes("errors") ? JSON.parse(error.message) : null;
      if (errorData?.errors) {
        const newErrors = {};
        errorData.errors.forEach((err) => {
          newErrors[err.field] = err.message;
        });
        setErrors(newErrors);
        toast.error(errorData.message || "Signup failed", {
          description: Object.values(newErrors).join(", ") || "Please check your input and try again.",
        });
      } else {
        toast.error(error.message || "Signup failed", {
          description: "An error occurred. Please try again.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container flex items-center justify-center py-12 min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-lg"
      >
        <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center text-gray-800">
              Join Job Padosi
            </CardTitle>
            <p className="text-center text-sm text-gray-600 mt-2">
              Create your account to start your journey
            </p>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="role" className="text-sm font-medium text-gray-700">
                  Account Type
                </Label>
                <Select value={formData.role} onValueChange={handleRoleChange}>
                  <SelectTrigger className={`w-full transition-all duration-300 ${errors.role ? "border-red-500 ring-2 ring-red-200" : ""}`}>
                    <SelectValue placeholder="Select account type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="jobseeker">Job Seeker</SelectItem>
                    <SelectItem value="employer">Employer</SelectItem>
                  </SelectContent>
                </Select>
                <AnimatePresence>
                  {errors.role && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-red-500 text-xs mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" /> {errors.role}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                  Full Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className={`w-full transition-all duration-300 ${errors.name ? "border-red-500 ring-2 ring-red-200" : ""}`}
                />
                <AnimatePresence>
                  {errors.name && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-red-500 text-xs mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" /> {errors.name}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email
                </Label>
                <div className="relative">
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className={`w-full transition-all duration-300 ${errors.email ? "border-red-500 ring-2 ring-red-200" : ""}`}
                  />
                  {isEmailOtpSent && isEmailOtpVerified && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    </div>
                  )}
                </div>
                <AnimatePresence>
                  {errors.email && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-red-500 text-xs mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" /> {errors.email}
                    </motion.p>
                  )}
                </AnimatePresence>
                {!isEmailOtpSent && (
                  <Button
                    type="button"
                    onClick={() => handleSendOtp("email")}
                    disabled={isLoading || !formData.email}
                    className="w-full mt-2 bg-blue-600 hover:bg-blue-700 transition-all duration-300"
                  >
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Send Email OTP"}
                  </Button>
                )}
              </div>
              {isEmailOtpSent && !isEmailOtpVerified && (
                <div className="space-y-2">
                  <Label htmlFor="emailOtp" className="text-sm font-medium text-gray-700">
                    Enter Email OTP
                  </Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      id="emailOtp"
                      name="emailOtp"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={formData.emailOtp}
                      onChange={handleChange}
                      className={`flex-1 transition-all duration-300 ${errors.emailOtp ? "border-red-500 ring-2 ring-red-200" : ""}`}
                    />
                    <Button
                      type="button"
                      onClick={() => handleVerifyOtp("email")}
                      disabled={isLoading || !formData.emailOtp}
                      className="bg-green-600 hover:bg-green-700 transition-all duration-300"
                    >
                      {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify OTP"}
                    </Button>
                  </div>
                  <AnimatePresence>
                    {errors.emailOtp && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-red-500 text-xs mt-1 flex items-center gap-1"
                      >
                        <AlertCircle className="h-4 w-4" /> {errors.emailOtp}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              )}
              {isEmailOtpSent && isEmailOtpVerified && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-green-600 bg-green-50 p-2 rounded-md"
                >
                  <CheckCircle className="h-5 w-5" />
                  <span>Email Verified Successfully</span>
                </motion.div>
              )}
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                  Phone Number (Optional)
                </Label>
                <div className="relative">
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`w-full transition-all duration-300 ${errors.phone ? "border-red-500 ring-2 ring-red-200" : ""}`}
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
                      className="text-red-500 text-xs mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" /> {errors.phone}
                    </motion.p>
                  )}
                </AnimatePresence>
                {formData.phone && !isPhoneOtpSent && (
                  <Button
                    type="button"
                    onClick={() => handleSendOtp("phone")}
                    disabled={isLoading || !formData.phone}
                    className="w-full mt-2 bg-blue-600 hover:bg-blue-700 transition-all duration-300"
                  >
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Send Phone OTP"}
                  </Button>
                )}
              </div>
              {isPhoneOtpSent && !isPhoneOtpVerified && (
                <div className="space-y-2">
                  <Label htmlFor="phoneOtp" className="text-sm font-medium text-gray-700">
                    Enter Phone OTP
                  </Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      id="phoneOtp"
                      name="phoneOtp"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={formData.phoneOtp}
                      onChange={handleChange}
                      className={`flex-1 transition-all duration-300 ${errors.phoneOtp ? "border-red-500 ring-2 ring-red-200" : ""}`}
                    />
                    <Button
                      type="button"
                      onClick={() => handleVerifyOtp("phone")}
                      disabled={isLoading || !formData.phoneOtp}
                      className="bg-green-600 hover:bg-green-700 transition-all duration-300"
                    >
                      {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Verify OTP"}
                    </Button>
                  </div>
                  <AnimatePresence>
                    {errors.phoneOtp && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-red-500 text-xs mt-1 flex items-center gap-1"
                      >
                        <AlertCircle className="h-4 w-4" /> {errors.phoneOtp}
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
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                  Password
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Create a password (min 6 characters)"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={6}
                  required
                  className={`w-full transition-all duration-300 ${errors.password ? "border-red-500 ring-2 ring-red-200" : ""}`}
                />
                <AnimatePresence>
                  {errors.password && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-red-500 text-xs mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" /> {errors.password}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
                  Confirm Password
                </Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  minLength={6}
                  required
                  className={`w-full transition-all duration-300 ${errors.confirmPassword ? "border-red-500 ring-2 ring-red-200" : ""}`}
                />
                <AnimatePresence>
                  {errors.confirmPassword && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-red-500 text-xs mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" /> {errors.confirmPassword}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
              {formData.role === "jobseeker" && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">
                    Work Status
                  </Label>
                  <Select value={formData.workStatus} onValueChange={handleWorkStatusChange}>
                    <SelectTrigger className={`w-full transition-all duration-300 ${errors.workStatus ? "border-red-500 ring-2 ring-red-200" : ""}`}>
                      <SelectValue placeholder="Select your work status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="experienced">I'm experienced</SelectItem>
                      <SelectItem value="fresher">I'm a fresher</SelectItem>
                    </SelectContent>
                  </Select>
                  <AnimatePresence>
                    {errors.workStatus && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-red-500 text-xs mt-1 flex items-center gap-1"
                      >
                        <AlertCircle className="h-4 w-4" /> {errors.workStatus}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              )}
              {formData.role === "employer" && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <Label htmlFor="companyName" className="text-sm font-medium text-gray-700">
                      Company Name
                    </Label>
                    <Input
                      id="companyName"
                      name="companyName"
                      placeholder="Enter your company name"
                      value={formData.companyName}
                      onChange={handleChange}
                      required
                      className={`w-full transition-all duration-300 ${errors.companyName ? "border-red-500 ring-2 ring-red-200" : ""}`}
                    />
                    <AnimatePresence>
                      {errors.companyName && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-red-500 text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.companyName}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="companyLogoUrl" className="text-sm font-medium text-gray-700">
                      Company Logo URL
                    </Label>
                    <Input
                      id="companyLogoUrl"
                      name="companyLogoUrl"
                      placeholder="https://example.com/logo.png"
                      value={formData.companyLogoUrl}
                      onChange={handleChange}
                      required
                      className={`w-full transition-all duration-300 ${errors.companyLogoUrl ? "border-red-500 ring-2 ring-red-200" : ""}`}
                    />
                    <AnimatePresence>
                      {errors.companyLogoUrl && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-red-500 text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.companyLogoUrl}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                      Company Description
                    </Label>
                    <Input
                      id="description"
                      name="description"
                      placeholder="Briefly describe your company"
                      value={formData.description}
                      onChange={handleChange}
                      required
                      className={`w-full transition-all duration-300 ${errors.description ? "border-red-500 ring-2 ring-red-200" : ""}`}
                    />
                    <AnimatePresence>
                      {errors.description && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-red-500 text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.description}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="industry" className="text-sm font-medium text-gray-700">
                      Industry
                    </Label>
                    <Input
                      id="industry"
                      name="industry"
                      placeholder="e.g., Technology, Finance"
                      value={formData.industry}
                      onChange={handleChange}
                      required
                      className={`w-full transition-all duration-300 ${errors.industry ? "border-red-500 ring-2 ring-red-200" : ""}`}
                    />
                    <AnimatePresence>
                      {errors.industry && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-red-500 text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.industry}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="size" className="text-sm font-medium text-gray-700">
                      Company Size
                    </Label>
                    <Select value={formData.size} onValueChange={(value) => setFormData({ ...formData, size: value })}>
                      <SelectTrigger className={`w-full transition-all duration-300 ${errors.size ? "border-red-500 ring-2 ring-red-200" : ""}`}>
                        <SelectValue placeholder="Select company size" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1-10">1-10</SelectItem>
                        <SelectItem value="11-50">11-50</SelectItem>
                        <SelectItem value="51-200">51-200</SelectItem>
                        <SelectItem value="201-500">201-500</SelectItem>
                        <SelectItem value="501+">501+</SelectItem>
                      </SelectContent>
                    </Select>
                    <AnimatePresence>
                      {errors.size && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-red-500 text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.size}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website" className="text-sm font-medium text-gray-700">
                      Company Website
                    </Label>
                    <Input
                      id="website"
                      name="website"
                      placeholder="https://yourcompany.com"
                      value={formData.website}
                      onChange={handleChange}
                      className={`w-full transition-all duration-300 ${errors.website ? "border-red-500 ring-2 ring-red-200" : ""}`}
                    />
                    <AnimatePresence>
                      {errors.website && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-red-500 text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.website}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="socialLinks.linkedin" className="text-sm font-medium text-gray-700">
                      LinkedIn
                    </Label>
                    <Input
                      id="socialLinks.linkedin"
                      name="socialLinks.linkedin"
                      placeholder="https://linkedin.com/company/yourcompany"
                      value={formData.socialLinks.linkedin}
                      onChange={handleChange}
                      className={`w-full transition-all duration-300 ${errors["socialLinks.linkedin"] ? "border-red-500 ring-2 ring-red-200" : ""}`}
                    />
                    <AnimatePresence>
                      {errors["socialLinks.linkedin"] && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-red-500 text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors["socialLinks.linkedin"]}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="socialLinks.twitter" className="text-sm font-medium text-gray-700">
                      Twitter
                    </Label>
                    <Input
                      id="socialLinks.twitter"
                      name="socialLinks.twitter"
                      placeholder="https://twitter.com/yourcompany"
                      value={formData.socialLinks.twitter}
                      onChange={handleChange}
                      className={`w-full transition-all duration-300 ${errors["socialLinks.twitter"] ? "border-red-500 ring-2 ring-red-200" : ""}`}
                    />
                    <AnimatePresence>
                      {errors["socialLinks.twitter"] && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-red-500 text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors["socialLinks.twitter"]}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="updates"
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <Label htmlFor="updates" className="text-sm text-gray-600">
                  Receive updates & promotions via SMS, email, and WhatsApp
                </Label>
              </div>
              <p className="text-xs text-gray-500">
                By clicking Register, you agree to our{" "}
                <a href="/terms" className="text-blue-600 hover:underline">
                  Terms
                </a>{" "}
                and{" "}
                <a href="/privacy" className="text-blue-600 hover:underline">
                  Privacy Policy
                </a>
              </p>
              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-all duration-300"
                disabled={isLoading || (!isEmailOtpVerified && !isPhoneOtpVerified)}
              >
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : "Create Account"}
              </Button>
            </form>
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500">Or continue with</span>
              </div>
            </div>
            <div className="flex justify-center">
              <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
                <GoogleLogin
                  onSuccess={(credentialResponse) => {
                    //console.log('Google credential:', credentialResponse.credential); // Debug log
                    googleLogin(credentialResponse.credential).catch((error) => {
                      toast.error(error.message || "Google login failed");
                    });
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
            <p className="mt-6 text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link to="/login" className="text-blue-600 hover:underline font-medium">
                Log in
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default Signup;