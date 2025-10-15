// import { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { Link, useNavigate } from "react-router-dom";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
// import { useAuth } from "@/hooks/useAuth";
// import { toast } from "@/components/ui/sonner";
// import { Loader2, AlertCircle } from "lucide-react";

// const Login = () => {
//   const [loginType, setLoginType] = useState("email"); // 'email' or 'phone'
//   const [formData, setFormData] = useState({
//     email: "",
//     phone: "",
//     password: "",
//   });
//   const [isLoading, setIsLoading] = useState(false);
//   const [errors, setErrors] = useState({});
//   const { login, googleLogin } = useAuth();
//   const navigate = useNavigate();

//   const handleChange = (name, value) => {
//     setFormData({ ...formData, [name]: value });
//     setErrors({ ...errors, [name]: "" });
//   };

//   const handleEmailLogin = async (e) => {
//     e.preventDefault();
//     setErrors({});
//     setIsLoading(true);
//     try {
//       await login({
//         email: formData.email,
//         phone: formData.phone,
//         password: formData.password,
//       });
//     } catch (error) {
//       setErrors({
//         general: "Invalid email/phone or password. Please try again.",
//       });
//       console.error("Login error:", error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="container flex items-center justify-center py-10 min-h-screen bg-background">
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.5 }}
//         className="w-full max-w-md"
//       >
//         <Card className="border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl hover:shadow-2xl transition-shadow duration-300 bg-white dark:bg-gray-800">
//           <CardHeader>
//             <CardTitle className="text-3xl sm:text-4xl font-bold text-center text-gray-900 dark:text-white">
//               Login to Job Padosi
//             </CardTitle>
//             <p className="text-center text-gray-600 dark:text-gray-300 mt-2 text-sm sm:text-base">
//               Sign in to continue your journey
//             </p>
//           </CardHeader>
//           <CardContent className="p-4 sm:p-6">
//             <form onSubmit={handleEmailLogin} className="space-y-4">
//               <div className="space-y-2">
//                 <div className="flex gap-2 mb-4">
//                   <Button
//                     type="button"
//                     variant={loginType === "email" ? "default" : "outline"}
//                     onClick={() => setLoginType("email")}
//                     className="flex-1"
//                   >
//                     Email Login
//                   </Button>
//                   <Button
//                     type="button"
//                     variant={loginType === "phone" ? "default" : "outline"}
//                     onClick={() => setLoginType("phone")}
//                     className="flex-1"
//                   >
//                     Phone Login
//                   </Button>
//                 </div>

//                 {loginType === "email" ? (
//                   <div className="space-y-2">
//                     <Label htmlFor="email">Email</Label>
//                     <Input
//                       id="email"
//                       name="email"
//                       type="email"
//                       placeholder="Enter your email"
//                       value={formData.email}
//                       onChange={(e) =>
//                         handleChange(e.target.name, e.target.value)
//                       }
//                     />
//                   </div>
//                 ) : (
//                   <div className="space-y-2">
//                     <Label htmlFor="phone">Phone Number</Label>
//                     <Input
//                       id="phone"
//                       name="phone"
//                       type="tel"
//                       placeholder="+919876543210"
//                       value={formData.phone}
//                       onChange={(e) =>
//                         handleChange(e.target.name, e.target.value)
//                       }
//                     />
//                   </div>
//                 )}
//               </div>
//               <div className="space-y-2">
//                 <Label
//                   htmlFor="password"
//                   className="text-sm font-medium text-gray-900 dark:text-white"
//                 >
//                   Password
//                 </Label>
//                 <Input
//                   id="password"
//                   name="password"
//                   type="password"
//                   placeholder="Enter your password"
//                   value={formData.password}
//                   onChange={(e) => handleChange(e.target.name, e.target.value)}
//                   className={
//                     errors.password
//                       ? "border-primary/50 ring-2 ring-primary/20"
//                       : ""
//                   }
//                 />
//                 {errors.password && (
//                   <motion.p
//                     initial={{ opacity: 0, y: -10 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     exit={{ opacity: 0, y: -10 }}
//                     className="text-primary text-xs mt-1 flex items-center gap-1"
//                   >
//                     <AlertCircle className="h-4 w-4" /> {errors.password}
//                   </motion.p>
//                 )}
//               </div>
//               {errors.general && (
//                 <motion.p
//                   initial={{ opacity: 0, y: -10 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   exit={{ opacity: 0, y: -10 }}
//                   className="text-primary text-xs mt-1 flex items-center gap-1"
//                 >
//                   <AlertCircle className="h-4 w-4" /> {errors.general}
//                 </motion.p>
//               )}
//               <Button
//                 type="submit"
//                 className="w-full bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg"
//                 disabled={isLoading}
//               >
//                 {isLoading ? (
//                   <Loader2 className="h-5 w-5 animate-spin mx-auto" />
//                 ) : (
//                   "Login"
//                 )}
//               </Button>
//             </form>
//             {/* <div className="relative my-6">
//               <div className="absolute inset-0 flex items-center">
//                 <span className="w-full border-t border-gray-200 dark:border-gray-700" />
//               </div>
//               <div className="relative flex justify-center text-xs uppercase">
//                 <span className="bg-white dark:bg-gray-800 px-2 text-gray-600 dark:text-gray-300">
//                   Or continue with
//                 </span>
//               </div>
//             </div> */}
//             {/* <div className="flex justify-center">
//               <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
//                 <GoogleLogin
//                   onSuccess={(credentialResponse) => {
//                     googleLogin(credentialResponse.credential).catch((error) => {
//                       toast.error(error.message || 'Google login failed');
//                     });
//                   }}
//                   onError={() => {
//                     toast.error('Google login failed');
//                   }}
//                   useOneTap
//                   shape="pill"
//                   theme="filled_blue"
//                 />
//               </GoogleOAuthProvider>
//             </div> */}
//             <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-300">
//               Don’t have an account?{" "}
//               <Link
//                 to="/signup"
//                 className="text-primary hover:underline font-medium"
//               >
//                 Sign up
//               </Link>
//             </p>
//           </CardContent>
//         </Card>
//       </motion.div>
//     </div>
//   );
// };

// export default Login;

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/components/ui/sonner";
import { Loader2, AlertCircle } from "lucide-react";

const Login = () => {
  const [loginType, setLoginType] = useState("email"); // 'email' or 'phone'
  const [formData, setFormData] = useState({
    email: "",
    phone: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  // Phone normalization function for frontend
  const normalizePhone = (phone) => {
    if (!phone) return "";

    // Remove all non-digit characters
    const numbers = phone.replace(/\D/g, "");

    // If it's a 10-digit number, assume it's Indian and add +91
    if (numbers.length === 10) {
      return `+91${numbers}`;
    }

    // If it starts with 91 and is 12 digits, add +
    if (numbers.length === 12 && numbers.startsWith("91")) {
      return `+${numbers}`;
    }

    // If it already has +, return as is
    if (phone.startsWith("+")) {
      return phone;
    }

    // For other cases, add + (fallback)
    return `+${numbers}`;
  };

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: "" });
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setErrors({});
    setIsLoading(true);
    try {
      const loginData = {
        password: formData.password,
      };

      if (loginType === "phone" && formData.phone) {
        loginData.phone = normalizePhone(formData.phone);
        loginData.email = undefined;
      } else if (loginType === "email" && formData.email) {
        loginData.email = formData.email;
        loginData.phone = undefined;
      }

      await login(loginData);
    } catch (error) {
      setErrors({
        general: "Invalid email/phone or password. Please try again.",
      });
      // console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Better phone input formatting for UX
  const handlePhoneChange = (value) => {
    // Only allow numbers and remove any existing +91 for display
    const numbers = value.replace(/\D/g, "");
    // Limit to 10 digits for display
    const displayValue = numbers.slice(0, 10);
    handleChange("phone", displayValue);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm sm:max-w-md mx-auto"
      >
        <Card className="border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg bg-white dark:bg-gray-800">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="text-xl sm:text-2xl font-bold text-center text-gray-900 dark:text-white">
              Login to Job Padosi
            </CardTitle>
            <p className="text-center text-gray-600 dark:text-gray-300 mt-1 text-xs sm:text-sm">
              Sign in to continue your journey
            </p>
          </CardHeader>

          <CardContent className="p-4 sm:p-5 pt-0">
            <form onSubmit={handleEmailLogin} className="space-y-3">
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={loginType === "email" ? "default" : "outline"}
                    onClick={() => setLoginType("email")}
                    className="flex-1 text-xs h-8"
                  >
                    Email
                  </Button>
                  <Button
                    type="button"
                    variant={loginType === "phone" ? "default" : "outline"}
                    onClick={() => setLoginType("phone")}
                    className="flex-1 text-xs h-8"
                  >
                    Phone
                  </Button>
                </div>

                {loginType === "email" ? (
                  <div className="space-y-1">
                    <Label htmlFor="email" className="text-xs">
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
                      className="h-9"
                    />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <Label htmlFor="phone" className="text-xs">
                      Phone Number
                    </Label>
                    <div className="flex">
                      <div className="flex items-center justify-center px-3 border border-r-0 rounded-l-md bg-gray-50 text-sm text-gray-500 dark:bg-gray-700 dark:text-gray-300">
                        +91
                      </div>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="9876543210"
                        value={formData.phone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        className="h-9 rounded-l-none"
                        maxLength={10}
                      />
                    </div>
                    {/* <p className="text-xs text-gray-500 dark:text-gray-400">
                      Enter 10-digit number without +91
                    </p> */}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <Label htmlFor="password" className="text-xs">
                  Password
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => handleChange(e.target.name, e.target.value)}
                  className={`h-9 ${
                    errors.password
                      ? "border-primary/50 ring-2 ring-primary/20"
                      : ""
                  }`}
                />
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-primary text-xs mt-1 flex items-center gap-1"
                  >
                    <AlertCircle className="h-3 w-3" /> {errors.password}
                  </motion.p>
                )}
              </div>

              {errors.general && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-primary text-xs flex items-center gap-1"
                >
                  <AlertCircle className="h-3 w-3" /> {errors.general}
                </motion.p>
              )}

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg h-9 text-sm"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                ) : (
                  "Login"
                )}
              </Button>
            </form>

            <p className="mt-3 text-center text-xs text-gray-600 dark:text-gray-300">
              Don't have an account?{" "}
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
