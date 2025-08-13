import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
  },
  phone: { type: String, required: false, sparse: true, unique: true },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  role: {
    type: String,
    enum: ['jobseeker', 'employer', 'admin'],
    default: 'jobseeker',
    required: true,
  },
  status: {
    type: String,
    enum: ['active', 'blocked', 'restricted'],
    default: 'active',
  },
  googleId: { type: String, unique: true, sparse: true },
  isVerified: { type: Boolean, default: false },
  verified: { type: Boolean, default: false },
  isPremium: { type: Boolean, default: false }, // New field for premium status
  premiumExpiresAt: { type: Date }, // New field for premium expiration
  savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
  companyName: {
    type: String,
    trim: true,
    required: function () {
      return this.role === 'employer';
    },
  },
  tags: {
    type: [String],
    enum: [
      'unicorn',
      'mnc',
      'startup',
      'product-based',
      'internet',
      'top',
      'it',
      'fintech',
      'sponsored',
      'featured',
      'foreign-mnc',
      'corporate',
      'indian-mnc',
      'fortune-500',
      'analytics'
    ],
    default: [],
    validate: {
      validator: function (v) {
        return this.role !== 'employer' || v.length > 0;
      },
      message: 'At least one tag is required for employers',
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  profilePhotoUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+$/, 'Please enter a valid URL'],
  },
  bio: {
    type: String,
    trim: true,
    maxlength: [500, 'Bio cannot exceed 500 characters'],
    default: '',
  },
  contactInfo: {
    phone: { type: String, trim: true, match: [/^\+?\d{10,15}$/, 'Please enter a valid phone number'] },
    address: { type: String, trim: true, maxlength: [200, 'Address cannot exceed 200 characters'] },
    website: { type: String, trim: true, match: [/^https?:\/\/.+$/, 'Please enter a valid URL'] },
  },
  skills: {
    type: [{ name: String, proficiency: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'] } }],
    default: [],
  },
  education: [
    {
      degree: { type: String, trim: true, required: [true, 'Degree is required'] },
      institution: { type: String, trim: true, required: [true, 'Institution is required'] },
      startDate: { type: Date, required: [true, 'Start date is required'] },
      endDate: { type: Date },
      description: { type: String, trim: true, maxlength: [500, 'Description cannot exceed 500 characters'] },
    },
  ],
  experience: [
    {
      title: { type: String, trim: true, required: [true, 'Title is required'] },
      company: { type: String, trim: true, required: [true, 'Company is required'] },
      location: { type: String, trim: true },
      startDate: { type: Date, required: [true, 'Start date is required'] },
      endDate: { type: Date },
      description: { type: String, trim: true, maxlength: [1000, 'Description cannot exceed 1000 characters'] },
    },
  ],
  projects: [
    {
      title: { type: String, trim: true, required: [true, 'Project title is required'] },
      description: { type: String, trim: true, maxlength: [1000, 'Description cannot exceed 1000 characters'] },
      link: { type: String, trim: true, match: [/^https?:\/\/.+$/, 'Please enter a valid URL'] },
      startDate: { type: Date },
      endDate: { type: Date },
    },
  ],
  certifications: [
    {
      name: { type: String, trim: true, required: [true, 'Certification name is required'] },
      issuer: { type: String, trim: true, required: [true, 'Issuer is required'] },
      issueDate: { type: Date, required: [true, 'Issue date is required'] },
      credentialId: { type: String, trim: true },
      credentialUrl: { type: String, trim: true, match: [/^https?:\/\/.+$/, 'Please enter a valid URL'] },
    },
  ],
  resumeUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+$/, 'Please enter a valid URL'],
  },
  companyLogoUrl: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+$/, 'Please enter a valid URL'],
  },
  description: {
    type: String,
    trim: true,
    required: function () {
      return this.role === 'employer';
    },
  },
  industry: {
    type: String,
    trim: true,
    required: function () {
      return this.role === 'employer';
    },
  },
  size: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '501+'],
    required: function () {
      return this.role === 'employer';
    },
  },
  website: {
    type: String,
    trim: true,
    match: [/^https?:\/\/.+$/, 'Please enter a valid URL'],
  },
  socialLinks: {
    linkedin: { type: String, trim: true, match: [/^https?:\/\/.+$/, 'Please enter a valid URL'] },
    twitter: { type: String, trim: true, match: [/^https?:\/\/.+$/, 'Please enter a valid URL'] },
    github: { type: String, trim: true, match: [/^https?:\/\/.+$/, 'Please enter a valid URL'] },
  },
});

export default mongoose.model('User', userSchema);