import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from '../components/ui/sonner';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login, googleLogin, requestOtp, verifyOtp } = useAuth();

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    try {
      await login({ email, password });
      toast({
        title: 'Login Successful',
        description: 'You have been logged in successfully.',
      });
    } catch (error) {
      try {
        const errorData = JSON.parse(error.message);
        if (errorData.errors) {
          const newErrors = {};
          errorData.errors.forEach((err) => {
            newErrors[err.field] = err.message;
          });
          setErrors(newErrors);
        } else {
          toast({
            title: 'Login Failed',
            description: errorData.message || 'Invalid credentials. Please try again.',
            variant: 'destructive',
          });
        }
      } catch {
        toast({
          title: 'Login Failed',
          description: error.message || 'Invalid credentials. Please try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpRequest = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    try {
      await requestOtp(email);
      setIsOtpSent(true);
      toast({
        title: 'OTP Sent',
        description: 'An OTP has been sent to your email.',
      });
    } catch (error) {
      try {
        const errorData = JSON.parse(error.message);
        if (errorData.errors) {
          const newErrors = {};
          errorData.errors.forEach((err) => {
            newErrors[err.field] = err.message;
          });
          setErrors(newErrors);
        } else {
          toast({
            title: 'OTP Request Failed',
            description: errorData.message || 'Failed to send OTP. Please try again.',
            variant: 'destructive',
          });
        }
      } catch {
        toast({
          title: 'OTP Request Failed',
          description: error.message || 'Failed to send OTP. Please try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpVerify = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    try {
      await verifyOtp({ email, otp });
      toast({
        title: 'Login Successful',
        description: 'OTP verified successfully.',
      });
    } catch (error) {
      try {
        const errorData = JSON.parse(error.message);
        if (errorData.errors) {
          const newErrors = {};
          errorData.errors.forEach((err) => {
            newErrors[err.field] = err.message;
          });
          setErrors(newErrors);
        } else {
          toast({
            title: 'OTP Verification Failed',
            description: errorData.message || 'Invalid OTP. Please try again.',
            variant: 'destructive',
          });
        }
      } catch {
        toast({
          title: 'OTP Verification Failed',
          description: error.message || 'Invalid OTP. Please try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsLoading(true);
    try {
      await googleLogin(credentialResponse.credential);
      toast({
        title: 'Google Login Successful',
        description: 'You have been logged in with Google.',
      });
    } catch (error) {
      toast({
        title: 'Google Login Failed',
        description: error.message || 'Google authentication failed. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => {
    toast({
      title: 'Google Login Failed',
      description: 'Failed to authenticate with Google. Please try again.',
      variant: 'destructive',
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">
              Login to Job Padosi
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!isOtpSent ? (
              <>
                <form onSubmit={handlePasswordLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      required
                      className={errors.email ? 'border-destructive' : ''}
                    />
                    {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                      className={errors.password ? 'border-destructive' : ''}
                    />
                    {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Logging in...' : 'Login with Password'}
                  </Button>
                </form>
                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={handleOtpRequest}
                  disabled={isLoading || !email}
                >
                  {isLoading ? 'Sending OTP...' : 'Login with OTP'}
                </Button>
                <div className="mt-4 flex justify-center">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    theme="filled_blue"
                    size="large"
                    text="signin_with"
                    width="100%"
                  />
                </div>
              </>
            ) : (
              <form onSubmit={handleOtpVerify} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    disabled
                    className={errors.email ? 'border-destructive' : ''}
                  />
                  {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="otp">OTP</Label>
                  <Input
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter the OTP"
                    required
                    className={errors.otp ? 'border-destructive' : ''}
                  />
                  {errors.otp && <p className="text-sm text-destructive">{errors.otp}</p>}
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Verifying...' : 'Verify OTP'}
                </Button>
                <Button
                  variant="link"
                  className="w-full mt-2"
                  onClick={() => setIsOtpSent(false)}
                >
                  Back to Login
                </Button>
              </form>
            )}
            <p className="mt-4 text-center text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/signup" className="text-primary hover:underline">
                Sign up
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default Login;