import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from '../components/ui/sonner';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';

function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'jobseeker',
    companyName: '',
    companyLogoUrl: '',
    description: '',
    industry: '',
    size: '',
    website: '',
    socialLinks: { linkedin: '', twitter: '' },
    otp: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const { signup, googleLogin, requestSignupOtp } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('socialLinks.')) {
      const field = name.split('.')[1];
      setFormData({
        ...formData,
        socialLinks: { ...formData.socialLinks, [field]: value },
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleRoleChange = (value) => {
    setFormData({ ...formData, role: value });
    setErrors({});
  };

  const handleSizeChange = (value) => {
    setFormData({ ...formData, size: value });
    setErrors((prev) => ({ ...prev, size: '' }));
  };

  const validateUrl = (url) => {
    if (!url) return true;
    return /^https?:\/\/.+$/.test(url);
  };

  const validateInitialForm = () => {
    const newErrors = {};
    if (!formData.name || formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }
    if (!formData.email || !/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'A valid email is required';
    }
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (formData.role === 'employer') {
      if (!formData.companyName || formData.companyName.trim().length === 0) {
        newErrors.companyName = 'Company name is required';
      }
      if (!formData.companyLogoUrl || !validateUrl(formData.companyLogoUrl)) {
        newErrors.companyLogoUrl = 'A valid company logo URL is required (e.g., https://example.com/logo.png)';
      }
      if (!formData.description || formData.description.trim().length === 0) {
        newErrors.description = 'Company description is required';
      }
      if (!formData.industry || formData.industry.trim().length === 0) {
        newErrors.industry = 'Industry is required';
      }
      if (!['1-10', '11-50', '51-200', '201-500', '501+'].includes(formData.size)) {
        newErrors.size = 'Please select a valid company size';
      }
      if (formData.website && !validateUrl(formData.website)) {
        newErrors.website = 'Website must be a valid URL (e.g., https://example.com)';
      }
      if (formData.socialLinks.linkedin && !validateUrl(formData.socialLinks.linkedin)) {
        newErrors.socialLinks = {
          ...newErrors.socialLinks,
          linkedin: 'LinkedIn URL must be valid (e.g., https://linkedin.com/company/example)',
        };
      }
      if (formData.socialLinks.twitter && !validateUrl(formData.socialLinks.twitter)) {
        newErrors.socialLinks = {
          ...newErrors.socialLinks,
          twitter: 'Twitter URL must be valid (e.g., https://twitter.com/example)',
        };
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!validateInitialForm()) {
      toast({
        title: 'Invalid Input',
        description: 'Please fix the errors in the form.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      await requestSignupOtp(formData.email);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.otp) {
      setErrors((prev) => ({ ...prev, otp: 'OTP is required' }));
      toast({
        title: 'Invalid Input',
        description: 'Please enter the OTP.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      await signup(formData);
      toast({
        title: 'Signup Successful',
        description: 'Your account has been created.',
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
          toast({
            title: 'Signup Failed',
            description: 'Please fix the errors in the form.',
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Signup Failed',
            description: errorData.message || 'An error occurred. Please try again.',
            variant: 'destructive',
          });
        }
      } catch {
        toast({
          title: 'Signup Failed',
          description: error.message || 'An error occurred. Please try again.',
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
        title: 'Google Signup Successful',
        description: 'Your account has been created with Google.',
      });
    } catch (error) {
      toast({
        title: 'Google Signup Failed',
        description: error.message || 'Google authentication failed. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => {
    toast({
      title: 'Google Signup Failed',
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
              Sign Up for Job Padosi
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!isOtpSent ? (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                    className={errors.name ? 'border-destructive' : ''}
                  />
                  {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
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
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    className={errors.password ? 'border-destructive' : ''}
                  />
                  {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select onValueChange={handleRoleChange} defaultValue="jobseeker">
                    <SelectTrigger className={errors.role ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="jobseeker">Job Seeker</SelectItem>
                      <SelectItem value="employer">Employer</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.role && <p className="text-sm text-destructive">{errors.role}</p>}
                </div>
                {formData.role === 'employer' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name</Label>
                      <Input
                        id="companyName"
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleChange}
                        placeholder="Enter your company name"
                        required
                        className={errors.companyName ? 'border-destructive' : ''}
                      />
                      {errors.companyName && <p className="text-sm text-destructive">{errors.companyName}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="companyLogoUrl">Company Logo URL</Label>
                      <Input
                        id="companyLogoUrl"
                        name="companyLogoUrl"
                        value={formData.companyLogoUrl}
                        onChange={handleChange}
                        placeholder="Enter company logo URL (e.g., https://example.com/logo.png)"
                        required
                        className={errors.companyLogoUrl ? 'border-destructive' : ''}
                      />
                      {errors.companyLogoUrl && <p className="text-sm text-destructive">{errors.companyLogoUrl}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Company Description</Label>
                      <Input
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Enter a brief company description"
                        required
                        className={errors.description ? 'border-destructive' : ''}
                      />
                      {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="industry">Industry</Label>
                      <Input
                        id="industry"
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        placeholder="Enter your industry (e.g., Technology)"
                        required
                        className={errors.industry ? 'border-destructive' : ''}
                      />
                      {errors.industry && <p className="text-sm text-destructive">{errors.industry}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="size">Company Size</Label>
                      <Select onValueChange={handleSizeChange} defaultValue="">
                        <SelectTrigger className={errors.size ? 'border-destructive' : ''}>
                          <SelectValue placeholder="Select company size" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1-10">1-10 employees</SelectItem>
                          <SelectItem value="11-50">11-50 employees</SelectItem>
                          <SelectItem value="51-200">51-200 employees</SelectItem>
                          <SelectItem value="201-500">201-500 employees</SelectItem>
                          <SelectItem value="501+">501+ employees</SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.size && <p className="text-sm text-destructive">{errors.size}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="website">Website (Optional)</Label>
                      <Input
                        id="website"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        placeholder="Enter company website (e.g., https://example.com)"
                        className={errors.website ? 'border-destructive' : ''}
                      />
                      {errors.website && <p className="text-sm text-destructive">{errors.website}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="socialLinks.linkedin">LinkedIn (Optional)</Label>
                      <Input
                        id="socialLinks.linkedin"
                        name="socialLinks.linkedin"
                        value={formData.socialLinks.linkedin}
                        onChange={handleChange}
                        placeholder="Enter LinkedIn URL (e.g., https://linkedin.com/company/example)"
                        className={errors.socialLinks?.linkedin ? 'border-destructive' : ''}
                      />
                      {errors.socialLinks?.linkedin && (
                        <p className="text-sm text-destructive">{errors.socialLinks.linkedin}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="socialLinks.twitter">Twitter (Optional)</Label>
                      <Input
                        id="socialLinks.twitter"
                        name="socialLinks.twitter"
                        value={formData.socialLinks.twitter}
                        onChange={handleChange}
                        placeholder="Enter Twitter URL (e.g., https://twitter.com/example)"
                        className={errors.socialLinks?.twitter ? 'border-destructive' : ''}
                      />
                      {errors.socialLinks?.twitter && (
                        <p className="text-sm text-destructive">{errors.socialLinks.twitter}</p>
                      )}
                    </div>
                  </>
                )}
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Sending OTP...' : 'Request OTP'}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    disabled
                    className={errors.email ? 'border-destructive' : ''}
                  />
                  {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="otp">OTP</Label>
                  <Input
                    id="otp"
                    name="otp"
                    value={formData.otp}
                    onChange={handleChange}
                    placeholder="Enter the OTP"
                    required
                    className={errors.otp ? 'border-destructive' : ''}
                  />
                  {errors.otp && <p className="text-sm text-destructive">{errors.otp}</p>}
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Signing up...' : 'Verify OTP and Sign Up'}
                </Button>
                <Button
                  variant="link"
                  className="w-full mt-2"
                  onClick={() => setIsOtpSent(false)}
                >
                  Back to Form
                </Button>
              </form>
            )}
            <div className="mt-4 flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                theme="filled_blue"
                size="large"
                text="signup_with"
                width="100%"
              />
            </div>
            <p className="mt-4 text-center text-sm text-gray-600">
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
}

export default Signup;