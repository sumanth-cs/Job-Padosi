import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';

const Login = () => {
  const [activeTab, setActiveTab] = useState('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login, requestOtp, verifyOtp, googleLogin } = useAuth();
  const navigate = useNavigate();

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    try {
      await login({ email, password });
      toast.success('Logged in successfully', {
        description: 'Welcome back to Job Padosi!',
      });
      navigate('/');
    } catch (error) {
      console.error('Email login error:', error);
      const errorData = error.message && error.message.includes('errors') ? JSON.parse(error.message) : null;
      if (errorData?.errors) {
        const newErrors = {};
        errorData.errors.forEach((err) => {
          newErrors[err.field] = err.message;
        });
        setErrors(newErrors);
        toast.error(errorData.message || 'Login failed', {
          description: Object.values(newErrors).join(', '),
        });
      } else {
        setErrors({ email: 'Invalid email or password', password: 'Invalid email or password' });
        toast.error(error.message || 'Login failed', {
          description: 'Please check your credentials and try again.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOtp = async (type) => {
    setIsLoading(true);
    setErrors({});
    try {
      if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setErrors({ email: 'Please enter a valid email address' });
        toast.error('Please enter a valid email address', {
          description: 'A valid email is required to proceed.',
        });
        return;
      }
      if (type === 'phone' && !/^\+?\d{10,12}$/.test(phone)) {
        setErrors({ phone: 'Please enter a valid phone number' });
        toast.error('Please enter a valid phone number', {
          description: 'Phone number must be 10-12 digits.',
        });
        return;
      }
      await requestOtp({ [type]: type === 'email' ? email : phone });
      setIsOtpSent(true);
      toast.success(`OTP sent to your ${type}`, {
        description: `Check your ${type === 'email' ? 'inbox (and spam)' : 'messages'} for the OTP.`,
      });
    } catch (error) {
      console.error(`Send ${type} OTP error:`, error);
      const errorData = error.message && error.message.includes('errors') ? JSON.parse(error.message) : null;
      if (errorData?.errors) {
        const newErrors = {};
        errorData.errors.forEach((err) => {
          newErrors[err.field] = err.message;
        });
        setErrors(newErrors);
        toast.error(errorData.message || `Failed to send ${type} OTP`, {
          description: 'Please check your input and try again.',
        });
      } else {
        setErrors({ [type]: error.message || `Failed to send ${type} OTP` });
        toast.error(error.message || `Failed to send ${type} OTP`, {
          description: 'Please check your input and try again.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    try {
      const data = {
        [activeTab]: activeTab === 'email' ? email : phone,
        otp,
      };
      await verifyOtp(data);
      setIsOtpVerified(true);
      toast.success(`${activeTab === 'email' ? 'Email' : 'Phone'} verified`, {
        description: `Your ${activeTab} has been successfully verified.`,
      });
      navigate('/');
    } catch (error) {
      console.error(`Verify ${activeTab} OTP error:`, error);
      const errorData = error.message && error.message.includes('errors') ? JSON.parse(error.message) : null;
      if (errorData?.errors) {
        const newErrors = {};
        errorData.errors.forEach((err) => {
          newErrors[err.field] = err.message;
        });
        setErrors({ otp: newErrors.otp || 'Invalid OTP' });
        toast.error(errorData.message || 'Invalid OTP', {
          description: 'Please enter a valid OTP or request a new one.',
        });
      } else {
        setErrors({ otp: 'Invalid OTP' });
        toast.error(error.message || 'Invalid OTP', {
          description: 'Please enter a valid OTP or request a new one.',
        });
      }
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
              Log in to Job Padosi
            </CardTitle>
            <p className="text-center text-gray-600 dark:text-gray-300 mt-2 text-sm sm:text-base">
              Welcome back! Sign in to continue
            </p>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 rounded-lg border-gray-400 dark:border-gray-900">
                <TabsTrigger value="email" className="rounded-lg">Email</TabsTrigger>
                <TabsTrigger value="phone" className="rounded-lg">Phone</TabsTrigger>
              </TabsList>
              <TabsContent value="email">
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-gray-900 dark:text-white">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrors({ ...errors, email: '' });
                      }}
                      required
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${errors.email ? 'border-primary/50 ring-2 ring-primary/20' : ''}`}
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
                    <Label htmlFor="password" className="text-sm font-medium text-gray-900 dark:text-white">
                      Password
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrors({ ...errors, password: '' });
                      }}
                      required
                      className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${errors.password ? 'border-primary/50 ring-2 ring-primary/20' : ''}`}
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
                  <div className="text-right">
                    <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                      Forgot Password?
                    </Link>
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg transition-all duration-300"
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : 'Log In'}
                  </Button>
                </form>
              </TabsContent>
              <TabsContent value="phone">
                {!isOtpSent ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-medium text-gray-900 dark:text-white">
                        Phone Number
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="Enter your phone number"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          setErrors({ ...errors, phone: '' });
                        }}
                        required
                        className={`w-full rounded-lg border-gray-400 dark:border-gray-900 ${errors.phone ? 'border-primary/50 ring-2 ring-primary/20' : ''}`}
                      />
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
                    </div>
                    <Button
                      type="button"
                      onClick={() => handleSendOtp('phone')}
                      disabled={isLoading || !phone}
                      className="w-full bg-primary hover:bg-primary/90 text-black font-semibold rounded-lg transition-all duration-300"
                    >
                      {isLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : 'Send OTP'}
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="otp" className="text-sm font-medium text-gray-900 dark:text-white">
                        Enter OTP
                      </Label>
                      <div className="flex gap-2 items-center">
                        <Input
                          id="otp"
                          type="text"
                          placeholder="Enter 6-digit OTP"
                          value={otp}
                          onChange={(e) => {
                            setOtp(e.target.value);
                            setErrors({ ...errors, otp: '' });
                          }}
                          className={`flex-1 rounded-lg border-gray-400 dark:border-gray-900 ${errors.otp ? 'border-primary/50 ring-2 ring-primary/20' : ''}`}
                        />
                        {isOtpVerified && (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        )}
                      </div>
                      <AnimatePresence>
                        {errors.otp && (
                          <motion.p
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="text-primary text-xs mt-1 flex items-center gap-1"
                          >
                            <AlertCircle className="h-4 w-4" /> {errors.otp}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all duration-300"
                      disabled={isLoading || !otp}
                    >
                      {isLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : 'Verify OTP'}
                    </Button>
                  </form>
                )}
              </TabsContent>
            </Tabs>
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200 dark:border-gray-700" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white dark:bg-gray-800 px-2 text-gray-600 dark:text-gray-300">Or continue with</span>
              </div>
            </div>
            <div className="flex justify-center">
              <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
                <GoogleLogin
                  onSuccess={(credentialResponse) => {
                    googleLogin(credentialResponse.credential)
                      .then(() => {
                        toast.success('Logged in with Google', {
                          description: 'Welcome back to Job Padosi!',
                        });
                        navigate('/');
                      })
                      .catch((error) => {
                        console.error('Google login error:', error);
                        toast.error(error.message || 'Google login failed');
                      });
                  }}
                  onError={() => {
                    toast.error('Google login failed');
                  }}
                  useOneTap
                  shape="pill"
                  theme="filled_blue"
                />
              </GoogleOAuthProvider>
            </div>
            <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-300">
              Don't have an account?{' '}
              <Link to="/signup" className="text-primary hover:underline font-medium">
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