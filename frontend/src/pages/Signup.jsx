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
import { Loader2, CheckCircle } from 'lucide-react';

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
    emailOtp: '',
    phoneOtp: '',
    companyName: '',
    companyLogoUrl: '',
    description: '',
    industry: '',
    size: '',
    website: '',
    socialLinks: { linkedin: '', twitter: '' },
  });
  const [isEmailOtpSent, setIsEmailOtpSent] = useState(false);
  const [isPhoneOtpSent, setIsPhoneOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailOtpVerified, setIsEmailOtpVerified] = useState(false);
  const [isPhoneOtpVerified, setIsPhoneOtpVerified] = useState(false);
  const [errors, setErrors] = useState({});
  const { signup, requestSignupOtp, googleLogin } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrors({ ...errors, [name]: '' });
    if (name.startsWith('socialLinks.')) {
      const key = name.split('.')[1];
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
  };

  const handleWorkStatusChange = (value) => {
    setFormData({ ...formData, workStatus: value });
  };

  const handleSendOtp = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'email' && formData.email) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          setErrors({ ...errors, email: 'Please enter a valid email' });
          toast.error('Please enter a valid email');
          return;
        }
        await requestSignupOtp(formData.email, 'email');
        setIsEmailOtpSent(true);
        toast.success('Email OTP sent successfully', {
          description: 'Please check your email for the OTP.',
        });
      } else if (activeTab === 'phone' && formData.phone) {
        if (!/^\+?\d{10,12}$/.test(formData.phone)) {
          setErrors({ ...errors, phone: 'Please enter a valid phone number' });
          toast.error('Please enter a valid phone number');
          return;
        }
        await requestSignupOtp(formData.phone, 'phone');
        setIsPhoneOtpSent(true);
        toast.success('Phone OTP sent successfully', {
          description: 'Please check your phone for the OTP.',
        });
      } else {
        setErrors({
          ...errors,
          [activeTab === 'email' ? 'email' : 'phone']: `Please enter a valid ${activeTab}`,
        });
        toast.error(`Please enter a valid ${activeTab}`);
      }
    } catch (error) {
      const errorData = error.message && error.message.includes('errors') ? JSON.parse(error.message) : null;
      if (errorData?.errors) {
        const newErrors = {};
        errorData.errors.forEach(err => {
          newErrors[err.field] = err.message;
        });
        setErrors(newErrors);
      }
      toast.error(errorData?.message || `Failed to send ${activeTab} OTP`, {
        description: 'Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          [activeTab === 'email' ? 'email' : 'phone']: formData[activeTab === 'email' ? 'email' : 'phone'],
          otp: formData[activeTab === 'email' ? 'emailOtp' : 'phoneOtp'],
          type: activeTab,
        }),
      });
      if (!response.ok) {
        throw new Error('Invalid OTP');
      }
      if (activeTab === 'email') {
        setIsEmailOtpVerified(true);
        toast.success('Email OTP verified successfully', {
          description: 'You can now complete your registration.',
        });
      } else {
        setIsPhoneOtpVerified(true);
        toast.success('Phone OTP verified successfully', {
          description: 'You can now complete your registration.',
        });
      }
    } catch (error) {
      setErrors({
        ...errors,
        [activeTab === 'email' ? 'emailOtp' : 'phoneOtp']: 'Invalid OTP',
      });
      toast.error('Invalid OTP', {
        description: 'Please enter a valid OTP or request a new one.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
      toast.error('Passwords do not match');
      setErrors(newErrors);
      return;
    }

    if (formData.role === 'employer') {
      if (!formData.companyName || formData.companyName.trim() === '') {
        newErrors.companyName = 'Company name is required';
      }
      if (!formData.companyLogoUrl || !/^https?:\/\/.+$/.test(formData.companyLogoUrl)) {
        newErrors.companyLogoUrl = 'A valid company logo URL is required';
      }
      if (!formData.description || formData.description.trim() === '') {
        newErrors.description = 'Company description is required';
      }
      if (!formData.industry || formData.industry.trim() === '') {
        newErrors.industry = 'Industry is required';
      }
      if (!['1-10', '11-50', '51-200', '201-500', '501+'].includes(formData.size)) {
        newErrors.size = 'Please select a valid company size';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fix the form errors');
      return;
    }

    setIsLoading(true);
    try {
      const signupData = {
        ...formData,
        isVerified: isEmailOtpVerified || isPhoneOtpVerified,
      };
      await signup(signupData);
      toast.success('Account created successfully', {
        description: !(isEmailOtpVerified || isPhoneOtpVerified)
          ? 'Please verify your email or phone in your profile to get a verification badge.'
          : 'Your account is verified!',
      });
      navigate('/');
    } catch (error) {
      const errorData = error.message && error.message.includes('errors') ? JSON.parse(error.message) : null;
      if (errorData?.errors) {
        const newErrors = {};
        errorData.errors.forEach(err => {
          newErrors[err.field] = err.message;
        });
        setErrors(newErrors);
      }
      toast.error(errorData?.message || 'Signup failed. Please try again.', {
        description: 'Please check all fields and try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container flex items-center justify-center py-12 min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <Card className="shadow-xl border-0">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center text-gray-800">Create Your Account</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mb-6">
              <TabsList className="grid w-full grid-cols-2 bg-gray-100 rounded-lg">
                <TabsTrigger value="email" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">Email</TabsTrigger>
                <TabsTrigger value="phone" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">Phone</TabsTrigger>
              </TabsList>
              <TabsContent value="email">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="role" className="text-sm font-medium text-gray-700">Account Type</Label>
                    <Select value={formData.role} onValueChange={handleRoleChange}>
                      <SelectTrigger className={`w-full ${errors.role ? 'border-red-500' : ''}`}>
                        <SelectValue placeholder="Select account type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="jobseeker">Job Seeker</SelectItem>
                        <SelectItem value="employer">Employer</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium text-gray-700">Full Name</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className={`w-full ${errors.name ? 'border-red-500' : ''}`}
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email</Label>
                    <div className="flex gap-2">
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className={`flex-1 ${errors.email ? 'border-red-500' : ''}`}
                      />
                      {!isEmailOtpSent && (
                        <Button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={isLoading || !formData.email}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send OTP'}
                        </Button>
                      )}
                    </div>
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                  </div>
                  {isEmailOtpSent && (
                    <div className="space-y-2">
                      <Label htmlFor="emailOtp" className="text-sm font-medium text-gray-700">Email OTP</Label>
                      <div className="flex gap-2 items-center">
                        <Input
                          id="emailOtp"
                          name="emailOtp"
                          type="text"
                          placeholder="Enter OTP"
                          value={formData.emailOtp}
                          onChange={handleChange}
                          className={`flex-1 ${errors.emailOtp ? 'border-red-500' : ''}`}
                        />
                        <Button
                          type="button"
                          onClick={handleVerifyOtp}
                          disabled={isLoading || !formData.emailOtp}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify OTP'}
                        </Button>
                      </div>
                      {isEmailOtpVerified && (
                        <div className="flex items-center gap-2 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span>Email OTP Verified</span>
                        </div>
                      )}
                      {errors.emailOtp && <p className="text-red-500 text-xs mt-1">{errors.emailOtp}</p>}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium text-gray-700">Password (Minimum 6 characters)</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      minLength={6}
                      required
                      className={`w-full ${errors.password ? 'border-red-500' : ''}`}
                    />
                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      minLength={6}
                      required
                      className={`w-full ${errors.confirmPassword ? 'border-red-500' : ''}`}
                    />
                    {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                  </div>
                  {formData.role === 'jobseeker' && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Work Status</Label>
                      <Select value={formData.workStatus} onValueChange={handleWorkStatusChange}>
                        <SelectTrigger className={`w-full ${errors.workStatus ? 'border-red-500' : ''}`}>
                          <SelectValue placeholder="Select your work status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="experienced">I'm experienced</SelectItem>
                          <SelectItem value="fresher">I'm a fresher</SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.workStatus && <p className="text-red-500 text-xs mt-1">{errors.workStatus}</p>}
                    </div>
                  )}
                  {formData.role === 'employer' && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="companyName" className="text-sm font-medium text-gray-700">Company Name</Label>
                        <Input
                          id="companyName"
                          name="companyName"
                          placeholder="Enter your company name"
                          value={formData.companyName}
                          onChange={handleChange}
                          required
                          className={`w-full ${errors.companyName ? 'border-red-500' : ''}`}
                        />
                        {errors.companyName && <p className="text-red-500 text-xs mt-1">{errors.companyName}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="companyLogoUrl" className="text-sm font-medium text-gray-700">Company Logo URL</Label>
                        <Input
                          id="companyLogoUrl"
                          name="companyLogoUrl"
                          placeholder="Enter company logo URL (https://...)"
                          value={formData.companyLogoUrl}
                          onChange={handleChange}
                          required
                          className={`w-full ${errors.companyLogoUrl ? 'border-red-500' : ''}`}
                        />
                        {errors.companyLogoUrl && <p className="text-red-500 text-xs mt-1">{errors.companyLogoUrl}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="description" className="text-sm font-medium text-gray-700">Company Description</Label>
                        <Input
                          id="description"
                          name="description"
                          placeholder="Enter company description"
                          value={formData.description}
                          onChange={handleChange}
                          required
                          className={`w-full ${errors.description ? 'border-red-500' : ''}`}
                        />
                        {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="industry" className="text-sm font-medium text-gray-700">Industry</Label>
                        <Input
                          id="industry"
                          name="industry"
                          placeholder="Enter industry"
                          value={formData.industry}
                          onChange={handleChange}
                          required
                          className={`w-full ${errors.industry ? 'border-red-500' : ''}`}
                        />
                        {errors.industry && <p className="text-red-500 text-xs mt-1">{errors.industry}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="size" className="text-sm font-medium text-gray-700">Company Size</Label>
                        <Select value={formData.size} onValueChange={(value) => setFormData({ ...formData, size: value })}>
                          <SelectTrigger className={`w-full ${errors.size ? 'border-red-500' : ''}`}>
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
                        {errors.size && <p className="text-red-500 text-xs mt-1">{errors.size}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="website" className="text-sm font-medium text-gray-700">Company Website</Label>
                        <Input
                          id="website"
                          name="website"
                          placeholder="Enter company website (https://...)"
                          value={formData.website}
                          onChange={handleChange}
                          className={`w-full ${errors.website ? 'border-red-500' : ''}`}
                        />
                        {errors.website && <p className="text-red-500 text-xs mt-1">{errors.website}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="socialLinks.linkedin" className="text-sm font-medium text-gray-700">LinkedIn</Label>
                        <Input
                          id="socialLinks.linkedin"
                          name="socialLinks.linkedin"
                          placeholder="Enter LinkedIn URL"
                          value={formData.socialLinks.linkedin}
                          onChange={handleChange}
                          className={`w-full ${errors['socialLinks.linkedin'] ? 'border-red-500' : ''}`}
                        />
                        {errors['socialLinks.linkedin'] && <p className="text-red-500 text-xs mt-1">{errors['socialLinks.linkedin']}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="socialLinks.twitter" className="text-sm font-medium text-gray-700">Twitter</Label>
                        <Input
                          id="socialLinks.twitter"
                          name="socialLinks.twitter"
                          placeholder="Enter Twitter URL"
                          value={formData.socialLinks.twitter}
                          onChange={handleChange}
                          className={`w-full ${errors['socialLinks.twitter'] ? 'border-red-500' : ''}`}
                        />
                        {errors['socialLinks.twitter'] && <p className="text-red-500 text-xs mt-1">{errors['socialLinks.twitter']}</p>}
                      </div>
                    </>
                  )}
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="updates"
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <Label htmlFor="updates" className="text-sm text-gray-600">
                      Send me important updates & promotions via SMS, email, and WhatsApp
                    </Label>
                  </div>
                  <p className="text-xs text-gray-500">
                    By clicking Register, you agree to the <a href="/terms" className="text-blue-600 hover:underline">Terms and Conditions</a> & <a href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</a> of Job Padosi
                  </p>
                  <Button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg"
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : 'Register Now'}
                  </Button>
                </form>
              </TabsContent>
              <TabsContent value="phone">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="role" className="text-sm font-medium text-gray-700">Account Type</Label>
                    <Select value={formData.role} onValueChange={handleRoleChange}>
                      <SelectTrigger className={`w-full ${errors.role ? 'border-red-500' : ''}`}>
                        <SelectValue placeholder="Select account type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="jobseeker">Job Seeker</SelectItem>
                        <SelectItem value="employer">Employer</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium text-gray-700">Full Name</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className={`w-full ${errors.name ? 'border-red-500' : ''}`}
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-sm font-medium text-gray-700">Phone Number</Label>
                    <div className="flex gap-2">
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="Enter your phone number"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        className={`flex-1 ${errors.phone ? 'border-red-500' : ''}`}
                      />
                      {!isPhoneOtpSent && (
                        <Button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={isLoading || !formData.phone}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send OTP'}
                        </Button>
                      )}
                    </div>
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                  </div>
                  {isPhoneOtpSent && (
                    <div className="space-y-2">
                      <Label htmlFor="phoneOtp" className="text-sm font-medium text-gray-700">Phone OTP</Label>
                      <div className="flex gap-2 items-center">
                        <Input
                          id="phoneOtp"
                          name="phoneOtp"
                          type="text"
                          placeholder="Enter OTP"
                          value={formData.phoneOtp}
                          onChange={handleChange}
                          className={`flex-1 ${errors.phoneOtp ? 'border-red-500' : ''}`}
                        />
                        <Button
                          type="button"
                          onClick={handleVerifyOtp}
                          disabled={isLoading || !formData.phoneOtp}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify OTP'}
                        </Button>
                      </div>
                      {isPhoneOtpVerified && (
                        <div className="flex items-center gap-2 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span>Phone OTP Verified</span>
                        </div>
                      )}
                      {errors.phoneOtp && <p className="text-red-500 text-xs mt-1">{errors.phoneOtp}</p>}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium text-gray-700">Password (Minimum 6 characters)</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      minLength={6}
                      required
                      className={`w-full ${errors.password ? 'border-red-500' : ''}`}
                    />
                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      minLength={6}
                      required
                      className={`w-full ${errors.confirmPassword ? 'border-red-500' : ''}`}
                    />
                    {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
                  </div>
                  {formData.role === 'jobseeker' && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Work Status</Label>
                      <Select value={formData.workStatus} onValueChange={handleWorkStatusChange}>
                        <SelectTrigger className={`w-full ${errors.workStatus ? 'border-red-500' : ''}`}>
                          <SelectValue placeholder="Select your work status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="experienced">I'm experienced</SelectItem>
                          <SelectItem value="fresher">I'm a fresher</SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.workStatus && <p className="text-red-500 text-xs mt-1">{errors.workStatus}</p>}
                    </div>
                  )}
                  {formData.role === 'employer' && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="companyName" className="text-sm font-medium text-gray-700">Company Name</Label>
                        <Input
                          id="companyName"
                          name="companyName"
                          placeholder="Enter your company name"
                          value={formData.companyName}
                          onChange={handleChange}
                          required
                          className={`w-full ${errors.companyName ? 'border-red-500' : ''}`}
                        />
                        {errors.companyName && <p className="text-red-500 text-xs mt-1">{errors.companyName}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="companyLogoUrl" className="text-sm font-medium text-gray-700">Company Logo URL</Label>
                        <Input
                          id="companyLogoUrl"
                          name="companyLogoUrl"
                          placeholder="Enter company logo URL (https://...)"
                          value={formData.companyLogoUrl}
                          onChange={handleChange}
                          required
                          className={`w-full ${errors.companyLogoUrl ? 'border-red-500' : ''}`}
                        />
                        {errors.companyLogoUrl && <p className="text-red-500 text-xs mt-1">{errors.companyLogoUrl}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="description" className="text-sm font-medium text-gray-700">Company Description</Label>
                        <Input
                          id="description"
                          name="description"
                          placeholder="Enter company description"
                          value={formData.description}
                          onChange={handleChange}
                          required
                          className={`w-full ${errors.description ? 'border-red-500' : ''}`}
                        />
                        {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="industry" className="text-sm font-medium text-gray-700">Industry</Label>
                        <Input
                          id="industry"
                          name="industry"
                          placeholder="Enter industry"
                          value={formData.industry}
                          onChange={handleChange}
                          required
                          className={`w-full ${errors.industry ? 'border-red-500' : ''}`}
                        />
                        {errors.industry && <p className="text-red-500 text-xs mt-1">{errors.industry}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="size" className="text-sm font-medium text-gray-700">Company Size</Label>
                        <Select value={formData.size} onValueChange={(value) => setFormData({ ...formData, size: value })}>
                          <SelectTrigger className={`w-full ${errors.size ? 'border-red-500' : ''}`}>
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
                        {errors.size && <p className="text-red-500 text-xs mt-1">{errors.size}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="website" className="text-sm font-medium text-gray-700">Company Website</Label>
                        <Input
                          id="website"
                          name="website"
                          placeholder="Enter company website (https://...)"
                          value={formData.website}
                          onChange={handleChange}
                          className={`w-full ${errors.website ? 'border-red-500' : ''}`}
                        />
                        {errors.website && <p className="text-red-500 text-xs mt-1">{errors.website}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="socialLinks.linkedin" className="text-sm font-medium text-gray-700">LinkedIn</Label>
                        <Input
                          id="socialLinks.linkedin"
                          name="socialLinks.linkedin"
                          placeholder="Enter LinkedIn URL"
                          value={formData.socialLinks.linkedin}
                          onChange={handleChange}
                          className={`w-full ${errors['socialLinks.linkedin'] ? 'border-red-500' : ''}`}
                        />
                        {errors['socialLinks.linkedin'] && <p className="text-red-500 text-xs mt-1">{errors['socialLinks.linkedin']}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="socialLinks.twitter" className="text-sm font-medium text-gray-700">Twitter</Label>
                        <Input
                          id="socialLinks.twitter"
                          name="socialLinks.twitter"
                          placeholder="Enter Twitter URL"
                          value={formData.socialLinks.twitter}
                          onChange={handleChange}
                          className={`w-full ${errors['socialLinks.twitter'] ? 'border-red-500' : ''}`}
                        />
                        {errors['socialLinks.twitter'] && <p className="text-red-500 text-xs mt-1">{errors['socialLinks.twitter']}</p>}
                      </div>
                    </>
                  )}
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="updates"
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <Label htmlFor="updates" className="text-sm text-gray-600">
                      Send me important updates & promotions via SMS, email, and WhatsApp
                    </Label>
                  </div>
                  <p className="text-xs text-gray-500">
                    By clicking Register, you agree to the <a href="/terms" className="text-blue-600 hover:underline">Terms and Conditions</a> & <a href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</a> of Job Padosi
                  </p>
                  <Button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg"
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : 'Register Now'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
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
                    googleLogin(credentialResponse.credential)
                      .then(() => {
                        toast.success('Google signup successful');
                      })
                      .catch((error) => {
                        toast.error(error.message || 'Google signup failed');
                      });
                  }}
                  onError={() => {
                    toast.error('Google signup failed');
                  }}
                  useOneTap
                />
              </GoogleOAuthProvider>
            </div>
            <p className="mt-4 text-center text-sm text-gray-600">
              Already have an account?{' '}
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