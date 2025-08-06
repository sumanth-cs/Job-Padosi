export const dummyUsers = [
  {
    name: "TechTrend Innovations",
    email: "contact@techtrend.com",
    phone: "+919876543210",
    password: "securepassword123",
    role: "employer",
    status: "active",
    isVerified: true,
    companyName: "TechTrend Innovations Pvt Ltd",
    tags: ["startup", "it", "fintech"],
    createdAt: new Date("2025-01-15T10:00:00Z"),
    bio: "Innovative tech startup specializing in AI and fintech solutions.",
    contactInfo: {
      phone: "+919876543210",
      address: "123, MG Road, Bangalore, India",
      website: "https://techtrend.com"
    },
    companyLogoUrl: "https://techtrend.com/logo.png",
    description: "TechTrend Innovations builds cutting-edge AI-driven financial tools.",
    industry: "it-services",
    size: "51-200",
    website: "https://techtrend.com",
    socialLinks: {
      linkedin: "https://linkedin.com/company/techtrend",
      twitter: "https://twitter.com/techtrend",
      github: "https://github.com/techtrend"
    }
  },
  {
    name: "GlobalCorp Solutions",
    email: "hr@globalcorp.com",
    phone: "+918765432109",
    password: "securepassword456",
    role: "employer",
    status: "active",
    isVerified: true,
    companyName: "GlobalCorp Solutions Inc",
    tags: ["mnc", "fortune-500", "product-based"],
    createdAt: new Date("2025-02-10T12:00:00Z"),
    bio: "Leading multinational corporation in software and cloud services.",
    contactInfo: {
      phone: "+918765432109",
      address: "456, Park Street, Mumbai, India",
      website: "https://globalcorp.com"
    },
    companyLogoUrl: "https://globalcorp.com/logo.png",
    description: "GlobalCorp delivers enterprise-grade software and cloud solutions.",
    industry: "software-product",
    size: "501+",
    website: "https://globalcorp.com",
    socialLinks: {
      linkedin: "https://linkedin.com/company/globalcorp",
      twitter: "https://twitter.com/globalcorp"
    }
  },
  {
    name: "DataDriven Analytics",
    email: "info@datadriven.com",
    phone: "+917654321098",
    password: "securepassword789",
    role: "employer",
    status: "active",
    isVerified: true,
    companyName: "DataDriven Analytics Ltd",
    tags: ["unicorn", "analytics", "top"],
    createdAt: new Date("2025-03-05T09:00:00Z"),
    bio: "Unicorn company focused on data analytics and machine learning.",
    contactInfo: {
      phone: "+917654321098",
      address: "789, Hitech City, Hyderabad, India",
      website: "https://datadriven.com"
    },
    companyLogoUrl: "https://datadriven.com/logo.png",
    description: "DataDriven Analytics provides advanced data analytics solutions.",
    industry: "analytics",
    size: "201-500",
    website: "https://datadriven.com",
    socialLinks: {
      linkedin: "https://linkedin.com/company/datadriven",
      twitter: "https://twitter.com/datadriven"
    }
  },
  {
    name: "InnovateSoft Technologies",
    email: "careers@innovatesoft.com",
    phone: "+916543210987",
    password: "securepassword101",
    role: "employer",
    status: "active",
    isVerified: true,
    companyName: "InnovateSoft Technologies",
    tags: ["startup", "internet", "featured"],
    createdAt: new Date("2025-04-20T14:00:00Z"),
    bio: "Fast-growing startup delivering innovative web solutions.",
    contactInfo: {
      phone: "+916543210987",
      address: "101, Koramangala, Bangalore, India",
      website: "https://innovatesoft.com"
    },
    companyLogoUrl: "https://innovatesoft.com/logo.png",
    description: "InnovateSoft creates user-centric web and mobile applications.",
    industry: "it-services",
    size: "11-50",
    website: "https://innovatesoft.com",
    socialLinks: {
      linkedin: "https://linkedin.com/company/innovatesoft",
      twitter: "https://twitter.com/innovatesoft"
    }
  },
  {
    name: "FinFuture Systems",
    email: "jobs@finfuture.com",
    phone: "+915432109876",
    password: "securepassword202",
    role: "employer",
    status: "active",
    isVerified: true,
    companyName: "FinFuture Systems Pvt Ltd",
    tags: ["fintech", "sponsored", "product-based"],
    createdAt: new Date("2025-05-12T11:00:00Z"),
    bio: "Fintech leader revolutionizing digital payments.",
    contactInfo: {
      phone: "+915432109876",
      address: "321, Banjara Hills, Hyderabad, India",
      website: "https://finfuture.com"
    },
    companyLogoUrl: "https://finfuture.com/logo.png",
    description: "FinFuture Systems develops secure digital payment platforms.",
    industry: "financial-services",
    size: "51-200",
    website: "https://finfuture.com",
    socialLinks: {
      linkedin: "https://linkedin.com/company/finfuture",
      twitter: "https://twitter.com/finfuture"
    }
  }
];

export const dummyJobs = [
  {
    title: "Software Engineer",
    description: "Develop and maintain scalable web applications using React and Node.js.",
    companyId: "to_be_replaced_with_user_id_1", // Replace with ObjectId of TechTrend Innovations
    location: "Bangalore, India",
    salary: 1200000,
    jobType: "full-time",
    workMode: ["hybrid", "office"],
    department: ["engineering-software"],
    companyType: ["startup"],
    experienceLevel: "mid",
    skills: ["React", "Node.js", "JavaScript", "MongoDB"],
    postedAt: new Date("2025-06-01T10:00:00Z"),
    expiresAt: new Date("2025-09-01T23:59:59Z"),
    approved: true
  },
  {
    title: "Cloud Architect",
    description: "Design and implement cloud infrastructure for enterprise applications.",
    companyId: "to_be_replaced_with_user_id_2", // Replace with ObjectId of GlobalCorp Solutions
    location: "Mumbai, India",
    salary: 2500000,
    jobType: "full-time",
    workMode: ["remote"],
    department: ["it-security", "engineering-software"],
    companyType: ["foreign-mnc", "fortune-500"],
    experienceLevel: "senior",
    skills: ["AWS", "Azure", "Docker", "Kubernetes"],
    postedAt: new Date("2025-06-05T12:00:00Z"),
    expiresAt: new Date("2025-09-05T23:59:59Z"),
    approved: true
  },
  {
    title: "Data Scientist",
    description: "Build predictive models and analyze large datasets for business insights.",
    companyId: "to_be_replaced_with_user_id_3", // Replace with ObjectId of DataDriven Analytics
    location: "Hyderabad, India",
    salary: 1800000,
    jobType: "full-time",
    workMode: ["remote", "hybrid"],
    department: ["data-science", "analytics"],
    companyType: ["unicorn"],
    experienceLevel: "mid",
    skills: ["Python", "R", "TensorFlow", "SQL"],
    postedAt: new Date("2025-06-10T09:00:00Z"),
    expiresAt: new Date("2025-09-10T23:59:59Z"),
    approved: true
  },
  {
    title: "Frontend Developer",
    description: "Create responsive and user-friendly web interfaces using modern frameworks.",
    companyId: "to_be_replaced_with_user_id_4", // Replace with ObjectId of InnovateSoft Technologies
    location: "Bangalore, India",
    salary: 1000000,
    jobType: "full-time",
    workMode: ["temp-wfh", "office"],
    department: ["engineering-software"],
    companyType: ["startup"],
    experienceLevel: "entry",
    skills: ["React", "TypeScript", "CSS", "HTML"],
    postedAt: new Date("2025-06-15T14:00:00Z"),
    expiresAt: new Date("2025-09-15T23:59:59Z"),
    approved: true
  },
  {
    title: "Product Manager",
    description: "Lead product development for innovative fintech solutions.",
    companyId: "to_be_replaced_with_user_id_5", // Replace with ObjectId of FinFuture Systems
    location: "Hyderabad, India",
    salary: 2000000,
    jobType: "full-time",
    workMode: ["hybrid"],
    department: ["project-management"],
    companyType: ["fintech"],
    experienceLevel: "senior",
    skills: ["Agile", "Scrum", "Product Management", "Fintech"],
    postedAt: new Date("2025-06-20T11:00:00Z"),
    expiresAt: new Date("2025-09-20T23:59:59Z"),
    approved: true
  }
];
