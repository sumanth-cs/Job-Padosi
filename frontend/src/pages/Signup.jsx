import { useState, useEffect } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/components/ui/sonner";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { initializeRecaptcha, sendPhoneOtp } from "../firebase";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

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
    socialLinks: { linkedin: "", twitter: "", github: "" },
    tags: [],
    profilePhotoUrl: "",
    bio: "",
    contactInfo: { phone: "", address: "", website: "" },
    skills: [],
    education: [],
    experience: [],
    projects: [],
    certifications: [],
    resumeUrl: "",
    emailOtp: "",
    phoneOtp: "",
  });
  const [isEmailOtpSent, setIsEmailOtpSent] = useState(false);
  const [isPhoneOtpSent, setIsPhoneOtpSent] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailOtpVerified, setIsEmailOtpVerified] = useState(false);
  const [isPhoneOtpVerified, setIsPhoneOtpVerified] = useState(false);
  const [errors, setErrors] = useState({});
  const [confirmationResult, setConfirmationResult] = useState(null);
  const { signup, requestSignupOtp, googleLogin, verifyOtp } = useAuth();
  const navigate = useNavigate();
  const availableTags = [
    "unicorn",
    "mnc",
    "startup",
    "product-based",
    "internet",
    "top",
    "it",
    "fintech",
    "sponsored",
    "featured",
    "foreign-mnc",
    "corporate",
    "indian-mnc",
    "fortune-500",
    "analytics",
  ];

  useEffect(() => {
    console.log("Phone number state:", formData.phone);
  }, [formData.phone]);

  useEffect(() => {
    const container = document.getElementById("recaptcha-container");
    if (!container) {
      console.error("reCAPTCHA container not found in DOM");
    } else {
      console.log("reCAPTCHA container found:", container);
    }
    return () => {
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear().catch((error) => {
          console.warn("Error clearing recaptcha on unmount:", error);
        });
      }
    };
  }, []);

  const handleChange = (name, value) => {
    setErrors({ ...errors, [name]: "" });
    if (name.startsWith("socialLinks.") || name.startsWith("contactInfo.")) {
      const [parent, key] = name.split(".");
      setFormData({
        ...formData,
        [parent]: { ...formData[parent], [key]: value },
      });
    } else {
      if (name === "phone") {
        console.log("Raw phone input:", value);
        const formattedPhone = value.startsWith("+") ? value : `+${value}`;
        setFormData({ ...formData, [name]: formattedPhone });
      } else {
        setFormData({ ...formData, [name]: value });
      }
    }
  };

  const handleTagChange = (tag) => {
    setErrors({ ...errors, tags: "" });
    setFormData((prev) => {
      const newTags = prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag];
      return { ...prev, tags: newTags };
    });
  };

  const handleRoleChange = (value) => {
    setFormData({ ...formData, role: value, tags: [] });
    setErrors({ ...errors, role: "" });
  };

  const handleWorkStatusChange = (value) => {
    setFormData({ ...formData, workStatus: value });
    setErrors({ ...errors, workStatus: "" });
  };

  // const handleSendOtp = async (type) => {
  //   setIsLoading(true);
  //   setErrors({});
  //   try {
  //     const contact = type === "email" ? formData.email : formData.phone;
  //     if (!contact) {
  //       setErrors({ [type]: `Please enter a valid ${type}` });
  //       toast.error(`Please enter a valid ${type}`, {
  //         description: `A valid ${type} is required to proceed.`,
  //       });
  //       return;
  //     }
  //     if (
  //       type === "email" &&
  //       !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
  //     ) {
  //       setErrors({ email: "Please enter a valid email address" });
  //       toast.error("Please enter a valid email address", {
  //         description: "A valid email is required to proceed.",
  //       });
  //       return;
  //     }
  //     if (type === "phone") {
  //       console.log("Sending OTP to phone:", formData.phone);
  //       if (!/^\+\d{10,15}$/.test(formData.phone)) {
  //         setErrors({
  //           phone:
  //             "Please enter a valid phone number with country code (e.g., +919876543210)",
  //         });
  //         toast.error("Please enter a valid phone number", {
  //           description:
  //             "Phone number must include country code (e.g., +919876543210) and be 10-15 digits.",
  //         });
  //         return;
  //       }
  //       const container = document.getElementById("recaptcha-container");
  //       if (!container) {
  //         setErrors({
  //           phone: "reCAPTCHA container not found. Please refresh the page.",
  //         });
  //         toast.error("reCAPTCHA container not found", {
  //           description: "Please refresh the page and try again.",
  //         });
  //         return;
  //       }
  //       try {
  //         await initializeRecaptcha("recaptcha-container");
  //         const result = await sendPhoneOtp(
  //           formData.phone,
  //           window.recaptchaVerifier
  //         );

  //         setConfirmationResult(result);
  //         setIsPhoneOtpSent(true);
  //         toast.success("OTP sent to phone", {
  //           description: "Check your messages for the OTP.",
  //         });
  //       } catch (recaptchaError) {
  //         console.error("reCAPTCHA initialization failed:", recaptchaError);
  //         setErrors({
  //           phone: "Failed to initialize reCAPTCHA. Please try again.",
  //         });
  //         toast.error("reCAPTCHA initialization failed", {
  //           description:
  //             recaptchaError.message ||
  //             "Please refresh the page and try again.",
  //         });
  //         return;
  //       }
  //     } else {
  //       await requestSignupOtp({ [type]: contact });
  //       setIsEmailOtpSent(true);
  //       toast.success("OTP sent to email", {
  //         description: "Check your inbox (and spam) for the OTP.",
  //       });
  //     }
  //   } catch (error) {
  //     console.error(`Send ${type} OTP error:`, error);
  //     let errorMessage = `Failed to send ${type} OTP`;
  //     if (error.code === "auth/invalid-phone-number") {
  //       errorMessage = "Invalid phone number format";
  //     } else if (error.code === "auth/too-short") {
  //       errorMessage = "Phone number is too short";
  //     } else if (error.message.includes("reCAPTCHA")) {
  //       errorMessage = "reCAPTCHA verification failed";
  //     }
  //     setErrors({ [type]: errorMessage });
  //     toast.error(errorMessage, {
  //       description: "Please check your input and try again.",
  //     });
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const handleSendOtp = async (type) => {
    setIsLoading(true);
    setErrors({});
    try {
      const contact = type === "email" ? formData.email : formData.phone;
      if (!contact) {
        setErrors({ [type]: `Please enter a valid ${type}` });
        toast.error(`Please enter a valid ${type}`);
        return;
      }

      if (type === "email") {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
          setErrors({ email: "Please enter a valid email address" });
          toast.error("Please enter a valid email address");
          return;
        }

        // Send email OTP
        await requestSignupOtp({ email: contact });
        setIsEmailOtpSent(true);
        toast.success("OTP sent to email");
      } else {
        // Phone OTP logic remains the same
        if (!/^\+\d{10,15}$/.test(contact)) {
          setErrors({
            phone: "Please enter a valid phone number with country code",
          });
          toast.error("Please enter a valid phone number");
          return;
        }

        const container = document.getElementById("recaptcha-container");
        if (!container) {
          setErrors({ phone: "reCAPTCHA container not found" });
          toast.error("reCAPTCHA container not found");
          return;
        }

        try {
          await initializeRecaptcha("recaptcha-container");
          const result = await sendPhoneOtp(contact);
          setConfirmationResult(result);
          setIsPhoneOtpSent(true);
          toast.success("OTP sent to phone");
        } catch (error) {
          console.error("reCAPTCHA error:", error);
          throw error;
        }
      }
    } catch (error) {
      console.error(`Send ${type} OTP error:`, error);
      setErrors({ [type]: error.message });
      toast.error(`Failed to send ${type} OTP`);
    } finally {
      setIsLoading(false);
    }
  };

const handleVerifyOtp = async (type) => {
  setIsLoading(true);
  try {
    if (type === "phone") {
      const result = await confirmationResult.confirm(formData.phoneOtp);
      await verifyOtp({
        phone: formData.phone,
        firebaseUid: result.user.uid,
        isSignup: true
      });
      setIsPhoneOtpVerified(true);
      toast.success("Phone verified successfully");
    } else {
      await verifyOtp({
        email: formData.email,
        otp: formData.emailOtp,
        isSignup: true
      });
      setIsEmailOtpVerified(true);
      toast.success("Email verified successfully");
    }
  } catch (error) {
    console.error(`Verify ${type} OTP error:`, error);
    setErrors({
      ...errors,
      [`${type}Otp`]: error.message || "Invalid OTP",
    });
    toast.error(error.message || "Invalid OTP");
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
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (formData.phone && !/^\+\d{10,15}$/.test(formData.phone)) {
      newErrors.phone =
        "Please enter a valid phone number with country code (e.g., +919876543210)";
    }
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    if (!isEmailOtpVerified && !isPhoneOtpVerified) {
      newErrors.emailOtp = "Email or phone verification is required";
    }
    if (formData.role === "employer") {
      if (!formData.companyName)
        newErrors.companyName = "Company name is required";
      if (!formData.companyLogoUrl)
        newErrors.companyLogoUrl = "Company logo URL is required";
      if (!formData.description)
        newErrors.description = "Company description is required";
      if (!formData.industry) newErrors.industry = "Industry is required";
      if (!formData.size) newErrors.size = "Company size is required";
      if (!formData.tags.length)
        newErrors.tags = "At least one company tag is required";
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
        email: formData.email,
        phone: formData.phone || undefined,
        password: formData.password,
        role: formData.role,
        workStatus: formData.workStatus || undefined,
        companyName:
          formData.role === "employer" ? formData.companyName : undefined,
        companyLogoUrl:
          formData.role === "employer" ? formData.companyLogoUrl : undefined,
        description:
          formData.role === "employer" ? formData.description : undefined,
        industry: formData.role === "employer" ? formData.industry : undefined,
        size: formData.role === "employer" ? formData.size : undefined,
        website: formData.website || undefined,
        socialLinks: formData.socialLinks || undefined,
        tags: formData.role === "employer" ? formData.tags : [],
        profilePhotoUrl: formData.profilePhotoUrl || undefined,
        bio: formData.bio || "",
        contactInfo: formData.contactInfo || undefined,
        skills: formData.skills || [],
        education: formData.education || [],
        experience: formData.experience || [],
        projects: formData.projects || [],
        certifications: formData.certifications || [],
        resumeUrl: formData.resumeUrl || undefined,
      };
      await signup(signupData);
      toast.success("Account created successfully", {
        description:
          isEmailOtpVerified || isPhoneOtpVerified
            ? "Your account is verified!"
            : "Please verify your email or phone in your profile.",
      });
      navigate("/");
    } catch (error) {
      console.error("Signup error:", error);
      setErrors({ general: error.message || "Signup failed" });
      toast.error(error.message || "Signup failed", {
        description: "Please check your input and try again.",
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
        className="w-full max-w-lg"
      >
        <Card className="border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl hover:shadow-2xl transition-shadow duration-300 bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-3xl sm:text-4xl font-bold text-center text-gray-900 dark:text-white">
              Join Job Padosi
            </CardTitle>
            <p className="text-center text-gray-600 dark:text-gray-300 mt-2 text-sm sm:text-base">
              Create your account to start your journey
            </p>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div id="recaptcha-container" className="mt-2"></div>
              <div className="space-y-2">
                <Label
                  htmlFor="role"
                  className="text-sm font-medium text-gray-900 dark:text-white"
                >
                  Account Type
                </Label>
                <Select value={formData.role} onValueChange={handleRoleChange}>
                  <SelectTrigger
                    className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                      errors.role
                        ? "border-primary/50 ring-2 ring-primary/20"
                        : ""
                    }`}
                  >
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
                      className="text-primary text-xs mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" /> {errors.role}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="name"
                  className="text-sm font-medium text-gray-900 dark:text-white"
                >
                  Full Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => handleChange(e.target.name, e.target.value)}
                  required
                  className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                    errors.name
                      ? "border-primary/50 ring-2 ring-primary/20"
                      : ""
                  }`}
                />
                <AnimatePresence>
                  {errors.name && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-primary text-xs mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" /> {errors.name}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="text-sm font-medium text-gray-900 dark:text-white"
                >
                  Email
                </Label>
                <div className="relative">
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
                      className="text-primary text-xs mt-1 flex items-center gap-1"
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
                    className="w-full mt-2 bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg transition-all duration-300"
                  >
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      "Send Email OTP"
                    )}
                  </Button>
                )}
              </div>
              {isEmailOtpSent && !isEmailOtpVerified && (
                <div className="space-y-2">
                  <Label
                    htmlFor="emailOtp"
                    className="text-sm font-medium text-gray-900 dark:text-white"
                  >
                    Enter Email OTP
                  </Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      id="emailOtp"
                      name="emailOtp"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={formData.emailOtp}
                      onChange={(e) =>
                        handleChange(e.target.name, e.target.value)
                      }
                      className={`flex-1 rounded-lg border-gray-400 dark:border-gray-900 ${
                        errors.emailOtp
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`}
                    />
                    <Button
                      type="button"
                      onClick={() => handleVerifyOtp("email")}
                      disabled={isLoading || !formData.emailOtp}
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
                    {errors.emailOtp && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-primary text-xs mt-1 flex items-center gap-1"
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
                <Label
                  htmlFor="phone"
                  className="text-sm font-medium text-gray-900 dark:text-white"
                >
                  Phone Number (Optional)
                </Label>
                <div className="relative">
                  <PhoneInput
                    country={"in"}
                    onlyCountries={["in"]}
                    value={formData.phone}
                    onChange={(phone) => handleChange("phone", phone)}
                    inputProps={{
                      name: "phone",
                      id: "phone",
                      placeholder: "Enter 10-digit number",
                      className: `w-full rounded-lg border-gray-400 dark:border-gray-900 pl-12 ${
                        errors.phone
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`,
                    }}
                    inputStyle={{ width: "100%" }}
                    buttonStyle={{ borderRadius: "0.5rem 0 0 0.5rem" }}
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
                {formData.phone && !isPhoneOtpSent && (
                  <Button
                    type="button"
                    onClick={() => handleSendOtp("phone")}
                    disabled={
                      isLoading ||
                      !formData.phone ||
                      !/^\+\d{10,15}$/.test(formData.phone)
                    }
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
                      onClick={() => handleVerifyOtp("phone")}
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
                  placeholder="Create a password (min 6 characters)"
                  value={formData.password}
                  onChange={(e) => handleChange(e.target.name, e.target.value)}
                  minLength={6}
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
              <div className="space-y-2">
                <Label
                  htmlFor="confirmPassword"
                  className="text-sm font-medium text-gray-900 dark:text-white"
                >
                  Confirm Password
                </Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleChange(e.target.name, e.target.value)}
                  minLength={6}
                  required
                  className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                    errors.confirmPassword
                      ? "border-primary/50 ring-2 ring-primary/20"
                      : ""
                  }`}
                />
                <AnimatePresence>
                  {errors.confirmPassword && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-primary text-xs mt-1 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" />{" "}
                      {errors.confirmPassword}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
              {formData.role === "jobseeker" && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-900 dark:text-white">
                    Work Status
                  </Label>
                  <Select
                    value={formData.workStatus}
                    onValueChange={handleWorkStatusChange}
                  >
                    <SelectTrigger
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                        errors.workStatus
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`}
                    >
                      <SelectValue placeholder="Select your work status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="experienced">
                        I'm experienced
                      </SelectItem>
                      <SelectItem value="fresher">I'm a fresher</SelectItem>
                    </SelectContent>
                  </Select>
                  <AnimatePresence>
                    {errors.workStatus && (
                      <motion.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-primary text-xs mt-1 flex items-center gap-1"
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
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label
                      htmlFor="companyName"
                      className="text-sm font-medium text-gray-900 dark:text-white"
                    >
                      Company Name
                    </Label>
                    <Input
                      id="companyName"
                      name="companyName"
                      placeholder="Enter your company name"
                      value={formData.companyName}
                      onChange={(e) =>
                        handleChange(e.target.name, e.target.value)
                      }
                      required
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                        errors.companyName
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`}
                    />
                    <AnimatePresence>
                      {errors.companyName && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" />{" "}
                          {errors.companyName}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="companyLogoUrl"
                      className="text-sm font-medium text-gray-900 dark:text-white"
                    >
                      Company Logo URL
                    </Label>
                    <Input
                      id="companyLogoUrl"
                      name="companyLogoUrl"
                      placeholder="https://example.com/logo.png"
                      value={formData.companyLogoUrl}
                      onChange={(e) =>
                        handleChange(e.target.name, e.target.value)
                      }
                      required
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                        errors.companyLogoUrl
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`}
                    />
                    <AnimatePresence>
                      {errors.companyLogoUrl && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" />{" "}
                          {errors.companyLogoUrl}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="description"
                      className="text-sm font-medium text-gray-900 dark:text-white"
                    >
                      Company Description
                    </Label>
                    <Input
                      id="description"
                      name="description"
                      placeholder="Briefly describe your company"
                      value={formData.description}
                      onChange={(e) =>
                        handleChange(e.target.name, e.target.value)
                      }
                      required
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                        errors.description
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`}
                    />
                    <AnimatePresence>
                      {errors.description && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" />{" "}
                          {errors.description}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="industry"
                      className="text-sm font-medium text-gray-900 dark:text-white"
                    >
                      Industry
                    </Label>
                    <Input
                      id="industry"
                      name="industry"
                      placeholder="e.g., Technology, Finance"
                      value={formData.industry}
                      onChange={(e) =>
                        handleChange(e.target.name, e.target.value)
                      }
                      required
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                        errors.industry
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`}
                    />
                    <AnimatePresence>
                      {errors.industry && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.industry}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="size"
                      className="text-sm font-medium text-gray-900 dark:text-white"
                    >
                      Company Size
                    </Label>
                    <Select
                      value={formData.size}
                      onValueChange={(value) => handleChange("size", value)}
                    >
                      <SelectTrigger
                        className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                          errors.size
                            ? "border-primary/50 ring-2 ring-primary/20"
                            : ""
                        }`}
                      >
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
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.size}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-900 dark:text-white">
                      Company Tags
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      {availableTags.map((tag) => (
                        <div key={tag} className="flex items-center space-x-2">
                          <Checkbox
                            id={`tag-${tag}`}
                            checked={formData.tags.includes(tag)}
                            onCheckedChange={() => handleTagChange(tag)}
                          />
                          <Label
                            htmlFor={`tag-${tag}`}
                            className="text-sm text-gray-900 dark:text-white capitalize"
                          >
                            {tag.replace("-", " ")}
                          </Label>
                        </div>
                      ))}
                    </div>
                    <AnimatePresence>
                      {errors.tags && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.tags}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="website"
                      className="text-sm font-medium text-gray-900 dark:text-white"
                    >
                      Company Website
                    </Label>
                    <Input
                      id="website"
                      name="website"
                      placeholder="https://yourcompany.com"
                      value={formData.website}
                      onChange={(e) =>
                        handleChange(e.target.name, e.target.value)
                      }
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                        errors.website
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`}
                    />
                    <AnimatePresence>
                      {errors.website && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" /> {errors.website}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="socialLinks.linkedin"
                      className="text-sm font-medium text-gray-900 dark:text-white"
                    >
                      LinkedIn
                    </Label>
                    <Input
                      id="socialLinks.linkedin"
                      name="socialLinks.linkedin"
                      placeholder="https://linkedin.com/company/yourcompany"
                      value={formData.socialLinks.linkedin}
                      onChange={(e) =>
                        handleChange(e.target.name, e.target.value)
                      }
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                        errors["socialLinks.linkedin"]
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`}
                    />
                    <AnimatePresence>
                      {errors["socialLinks.linkedin"] && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" />{" "}
                          {errors["socialLinks.linkedin"]}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="socialLinks.twitter"
                      className="text-sm font-medium text-gray-900 dark:text-white"
                    >
                      Twitter
                    </Label>
                    <Input
                      id="socialLinks.twitter"
                      name="socialLinks.twitter"
                      placeholder="https://twitter.com/yourcompany"
                      value={formData.socialLinks.twitter}
                      onChange={(e) =>
                        handleChange(e.target.name, e.target.value)
                      }
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                        errors["socialLinks.twitter"]
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`}
                    />
                    <AnimatePresence>
                      {errors["socialLinks.twitter"] && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" />{" "}
                          {errors["socialLinks.twitter"]}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="socialLinks.github"
                      className="text-sm font-medium text-gray-900 dark:text-white"
                    >
                      GitHub
                    </Label>
                    <Input
                      id="socialLinks.github"
                      name="socialLinks.github"
                      placeholder="https://github.com/yourcompany"
                      value={formData.socialLinks.github}
                      onChange={(e) =>
                        handleChange(e.target.name, e.target.value)
                      }
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${
                        errors["socialLinks.github"]
                          ? "border-primary/50 ring-2 ring-primary/20"
                          : ""
                      }`}
                    />
                    <AnimatePresence>
                      {errors["socialLinks.github"] && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="text-primary text-xs mt-1 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" />{" "}
                          {errors["socialLinks.github"]}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
              <p className="text-xs text-gray-600 dark:text-gray-300">
                By clicking Create Account, you agree to our{" "}
                <a href="/terms" className="text-primary hover:underline">
                  Terms
                </a>{" "}
                and{" "}
                <a href="/privacy" className="text-primary hover:underline">
                  Privacy Policy
                </a>
              </p>
              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg transition-all duration-300"
                disabled={
                  isLoading || (!isEmailOtpVerified && !isPhoneOtpVerified)
                }
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>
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
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-primary hover:underline font-medium"
              >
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
