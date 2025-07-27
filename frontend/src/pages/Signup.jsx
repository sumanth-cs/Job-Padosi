import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/components/ui/sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const Signup = () => {
  const [activeTab, setActiveTab] = useState('email');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'jobseeker',
    workStatus: '',
    otp: '',
  });
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { signup, requestSignupOtp } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleRoleChange = (value) => {
    setFormData({ ...formData, role: value });
  };

  const handleWorkStatusChange = (value) => {
    setFormData({ ...formData, workStatus: value });
  };

  const handleSendOtp = async () => {
    try {
      if (activeTab === 'email') {
        await requestSignupOtp(formData.email);
      } else {
        await requestSignupOtp(formData.phone);
      }
      setIsOtpSent(true);
      toast.success('OTP sent successfully', {
        action: { label: 'Close', onClick: () => {} },
      });
    } catch (error) {
      toast.error(error.message || 'Failed to send OTP', {
        action: { label: 'Close', onClick: () => {} },
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await signup(formData);
      toast.success('Account created successfully', {
        action: { label: 'Close', onClick: () => {} },
      });
      navigate('/');
    } catch (error) {
      toast.error(error.message || 'Signup failed. Please try again.', {
        action: { label: 'Close', onClick: () => {} },
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container flex items-center justify-center py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-center">Create an Account</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mb-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="email">Email</TabsTrigger>
                <TabsTrigger value="phone">Phone</TabsTrigger>
              </TabsList>
              <TabsContent value="email">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="flex gap-2">
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="flex-1"
                      />
                      {!isOtpSent && (
                        <Button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={!formData.email}
                        >
                          Send OTP
                        </Button>
                      )}
                    </div>
                  </div>
                  {isOtpSent && (
                    <div className="space-y-2">
                      <Label htmlFor="otp">OTP</Label>
                      <Input
                        id="otp"
                        name="otp"
                        type="text"
                        placeholder="Enter OTP"
                        value={formData.otp}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="password">Password (Minimum 6 characters)</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      minLength={6}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      minLength={6}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Account Type</Label>
                    <Select
                      value={formData.role}
                      onValueChange={handleRoleChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select account type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="jobseeker">Job Seeker</SelectItem>
                        <SelectItem value="employer">Employer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.role === 'jobseeker' && (
                    <div className="space-y-2">
                      <Label>Work Status</Label>
                      <Select
                        value={formData.workStatus}
                        onValueChange={handleWorkStatusChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select your work status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="experienced">I'm experienced</SelectItem>
                          <SelectItem value="fresher">I'm a fresher</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="updates"
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <Label htmlFor="updates">
                      Send me important updates & promotions via SMS, email, and WhatsApp
                    </Label>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    By clicking Register, you agree to the Terms and Conditions & Privacy Policy of job padosi
                  </p>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading || !isOtpSent}
                  >
                    {isLoading ? 'Creating account...' : 'Register now'}
                  </Button>
                </form>
              </TabsContent>
              <TabsContent value="phone">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Mobile Number</Label>
                    <div className="flex gap-2">
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="Enter your mobile number"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        className="flex-1"
                      />
                      {!isOtpSent && (
                        <Button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={!formData.phone}
                        >
                          Send OTP
                        </Button>
                      )}
                    </div>
                  </div>
                  {isOtpSent && (
                    <div className="space-y-2">
                      <Label htmlFor="otp">OTP</Label>
                      <Input
                        id="otp"
                        name="otp"
                        type="text"
                        placeholder="Enter OTP"
                        value={formData.otp}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="password">Password (Minimum 6 characters)</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      minLength={6}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      minLength={6}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Account Type</Label>
                    <Select
                      value={formData.role}
                      onValueChange={handleRoleChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select account type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="jobseeker">Job Seeker</SelectItem>
                        <SelectItem value="employer">Employer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.role === 'jobseeker' && (
                    <div className="space-y-2">
                      <Label>Work Status</Label>
                      <Select
                        value={formData.workStatus}
                        onValueChange={handleWorkStatusChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select your work status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="experienced">I'm experienced</SelectItem>
                          <SelectItem value="fresher">I'm a fresher</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="updates"
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <Label htmlFor="updates">
                      Send me important updates & promotions via SMS, email, and WhatsApp
                    </Label>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    By clicking Register, you agree to the Terms and Conditions & Privacy Policy of job padosi
                  </p>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading || !isOtpSent}
                  >
                    {isLoading ? 'Creating account...' : 'Register now'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>
            <div className="flex justify-center">
              <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
                <GoogleLogin
                  onSuccess={(credentialResponse) => {
                    console.log(credentialResponse);
                    // Handle Google signup here
                  }}
                  onError={() => {
                    toast.error('Google signup failed', {
                      action: { label: 'Close', onClick: () => {} },
                    });
                  }}
                  useOneTap
                />
              </GoogleOAuthProvider>
            </div>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:underline">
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