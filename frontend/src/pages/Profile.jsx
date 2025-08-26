// frontend/src/pages/Profile.jsx
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Client, Storage } from "appwrite";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { config } from "@/lib/appwrite/config";
import { uploadFile, getFileUrl } from "@/lib/appwrite/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import {
  Loader2,
  Camera,
  X,
  Menu,
  CheckCircle,
  Star,
  Briefcase,
  Download,
  Share2,
  AlertCircle,
  Info,
} from "lucide-react";
import jsPDF from "jspdf";
import { Link } from "react-router-dom";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";

const client = new Client()
  .setEndpoint(config.appwriteEndpoint)
  .setProject(config.appwriteProjectId);
const storage = new Storage(client);

const formatDate = (dateString) => {
  if (!dateString) return "Present";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
};

const Profile = () => {
  const { user, loading: authLoading, token } = useAuth();
  const {
    profile,
    loading: profileLoading,
    error,
    fetchProfile,
    updateProfile,
  } = useProfile();
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    contactInfo: { phone: "", address: "", website: "" },
    skills: [{ name: "", proficiency: "Beginner" }],
    education: [
      {
        degree: "",
        institution: "",
        startDate: "",
        endDate: "",
        description: "",
      },
    ],
    experience: [
      {
        title: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        description: "",
      },
    ],
    projects: [
      { title: "", description: "", link: "", startDate: "", endDate: "" },
    ],
    certifications: [
      {
        name: "",
        issuer: "",
        issueDate: "",
        credentialId: "",
        credentialUrl: "",
      },
    ],
    socialLinks: { linkedin: "", twitter: "", github: "" },
    companyName: "",
    companyLogoUrl: "",
    description: "",
    industry: "",
    size: "",
    website: "",
    tags: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("personal");
  const [previewMode, setPreviewMode] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpType, setOtpType] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errors, setErrors] = useState({});

  const [profileCompletion, setProfileCompletion] = useState(0);

  useEffect(() => {
    if (user && token && !profile && !error) {
      fetchProfile();
    }
  }, [user, token, profile, error, fetchProfile]);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        bio: profile.bio || "",
        contactInfo: profile.contactInfo || {
          phone: "",
          address: "",
          website: "",
        },
        skills:
          profile.skills?.length > 0
            ? profile.skills
            : [{ name: "", proficiency: "Beginner" }],
        education:
          profile.education?.length > 0
            ? profile.education
            : [
                {
                  degree: "",
                  institution: "",
                  startDate: "",
                  endDate: "",
                  description: "",
                },
              ],
        experience:
          profile.experience?.length > 0
            ? profile.experience
            : [
                {
                  title: "",
                  company: "",
                  location: "",
                  startDate: "",
                  endDate: "",
                  description: "",
                },
              ],
        projects:
          profile.projects?.length > 0
            ? profile.projects
            : [
                {
                  title: "",
                  description: "",
                  link: "",
                  startDate: "",
                  endDate: "",
                },
              ],
        certifications:
          profile.certifications?.length > 0
            ? profile.certifications
            : [
                {
                  name: "",
                  issuer: "",
                  issueDate: "",
                  credentialId: "",
                  credentialUrl: "",
                },
              ],
        socialLinks: profile.socialLinks || {
          linkedin: "",
          twitter: "",
          github: "",
        },
        companyName: profile.companyName || "",
        companyLogoUrl: profile.companyLogoUrl || "",
        description: profile.description || "",
        industry: profile.industry || "",
        size: profile.size || "",
        website: profile.website || "",
        tags: profile.tags || [],
      });
      let completion = 0;
      if (user.role === "jobseeker") {
        if (profile.name) completion += 15;
        if (profile.bio) completion += 10;
        if (
          profile.contactInfo?.phone ||
          profile.contactInfo?.address ||
          profile.contactInfo?.website
        )
          completion += 10;
        if (profile.skills?.length > 0) completion += 15;
        if (profile.education?.length > 0) completion += 15;
        if (profile.experience?.length > 0) completion += 15;
        if (profile.projects?.length > 0) completion += 10;
        if (profile.certifications?.length > 0) completion += 10;
        if (profile.profilePhotoUrl) completion += 10;
        if (profile.isVerified) completion += 15;
      } else {
        if (profile.companyName) completion += 20;
        if (profile.description) completion += 20;
        if (profile.industry) completion += 15;
        if (profile.size) completion += 15;
        if (
          profile.website ||
          profile.socialLinks?.linkedin ||
          profile.socialLinks?.twitter
        )
          completion += 15;
        if (profile.companyLogoUrl) completion += 15;
      }
      setProfileCompletion(completion);
    }
  }, [profile, user]);

  const validateUrl = (url) => {
    if (!url) return null;
    try {
      new URL(url);
      return url;
    } catch {
      return null;
    }
  };

  const validatePhone = (phone) => {
    if (!phone) return null;
    return /^[\d\s+-]{7,15}$/.test(phone) ? phone : null;
  };

  const validateForm = (section) => {
    const newErrors = {};

    if (section === "personal" || section === "company") {
      if (user.role === "jobseeker") {
        if (!formData.name.trim()) {
          newErrors.name = "Name is required";
        }
        if (formData.bio && formData.bio.length > 500) {
          newErrors.bio = "Bio cannot exceed 500 characters";
        }
        if (
          formData.contactInfo.phone &&
          !/^[\d\s+-]{7,15}$/.test(formData.contactInfo.phone)
        ) {
          newErrors["contactInfo.phone"] =
            "Please enter a valid phone number (7–15 digits, optional +, spaces, or hyphens)";
        }
        if (
          formData.contactInfo.address &&
          formData.contactInfo.address.length > 200
        ) {
          newErrors["contactInfo.address"] =
            "Address cannot exceed 200 characters";
        }
        if (
          formData.contactInfo.website &&
          !/^https?:\/\/.+/.test(formData.contactInfo.website)
        ) {
          newErrors["contactInfo.website"] =
            "Website must start with http:// or https://";
        }
        ["linkedin", "twitter", "github"].forEach((key) => {
          if (
            formData.socialLinks[key] &&
            !/^https?:\/\/.+/.test(formData.socialLinks[key])
          ) {
            newErrors[
              `socialLinks.${key}`
            ] = `Invalid ${key} URL (must start with http:// or https://)`;
          }
        });
      } else {
        if (!formData.companyName.trim()) {
          newErrors.companyName = "Company name is required";
        }
        if (formData.description && formData.description.length > 1000) {
          newErrors.description = "Description cannot exceed 1000 characters";
        }
        if (formData.website && !/^https?:\/\/.+/.test(formData.website)) {
          newErrors.website = "Website must start with http:// or https://";
        }
        ["linkedin", "twitter", "github"].forEach((key) => {
          if (
            formData.socialLinks[key] &&
            !/^https?:\/\/.+/.test(formData.socialLinks[key])
          ) {
            newErrors[
              `socialLinks.${key}`
            ] = `Invalid ${key} URL (must start with http:// or https://)`;
          }
        });
      }
    }

    if (section === "skills") {
      formData.skills.forEach((skill, index) => {
        if (!skill.name.trim()) {
          newErrors[`skills[${index}].name`] = "Skill name is required";
        }
        if (
          !["Beginner", "Intermediate", "Advanced"].includes(skill.proficiency)
        ) {
          newErrors[`skills[${index}].proficiency`] =
            "Invalid proficiency level";
        }
      });
    }

    if (section === "education") {
      formData.education.forEach((edu, index) => {
        if (!edu.degree.trim()) {
          newErrors[`education[${index}].degree`] = "Degree is required";
        }
        if (!edu.institution.trim()) {
          newErrors[`education[${index}].institution`] =
            "Institution is required";
        }
        if (edu.startDate && !/^\d{4}-\d{2}-\d{2}$/.test(edu.startDate)) {
          newErrors[`education[${index}].startDate`] =
            "Start date must be in YYYY-MM-DD format";
        }
        if (edu.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(edu.endDate)) {
          newErrors[`education[${index}].endDate`] =
            "End date must be in YYYY-MM-DD format";
        }
        if (edu.description && edu.description.length > 500) {
          newErrors[`education[${index}].description`] =
            "Description cannot exceed 500 characters";
        }
      });
    }

    if (section === "experience") {
      formData.experience.forEach((exp, index) => {
        if (!exp.title.trim()) {
          newErrors[`experience[${index}].title`] = "Title is required";
        }
        if (!exp.company.trim()) {
          newErrors[`experience[${index}].company`] = "Company is required";
        }
        if (exp.startDate && !/^\d{4}-\d{2}-\d{2}$/.test(exp.startDate)) {
          newErrors[`experience[${index}].startDate`] =
            "Start date must be in YYYY-MM-DD format";
        }
        if (exp.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(exp.endDate)) {
          newErrors[`experience[${index}].endDate`] =
            "End date must be in YYYY-MM-DD format";
        }
        if (exp.description && exp.description.length > 1000) {
          newErrors[`experience[${index}].description`] =
            "Description cannot exceed 1000 characters";
        }
      });
    }

    if (section === "projects") {
      formData.projects.forEach((proj, index) => {
        if (!proj.title.trim()) {
          newErrors[`projects[${index}].title`] = "Title is required";
        }
        if (proj.link && !/^https?:\/\/.+/.test(proj.link)) {
          newErrors[`projects[${index}].link`] =
            "Link must start with http:// or https://";
        }
        if (proj.startDate && !/^\d{4}-\d{2}-\d{2}$/.test(proj.startDate)) {
          newErrors[`projects[${index}].startDate`] =
            "Start date must be in YYYY-MM-DD format";
        }
        if (proj.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(proj.endDate)) {
          newErrors[`projects[${index}].endDate`] =
            "End date must be in YYYY-MM-DD format";
        }
        if (proj.description && proj.description.length > 1000) {
          newErrors[`projects[${index}].description`] =
            "Description cannot exceed 1000 characters";
        }
      });
    }

    if (section === "certifications") {
      formData.certifications.forEach((cert, index) => {
        if (!cert.name.trim()) {
          newErrors[`certifications[${index}].name`] = "Name is required";
        }
        if (!cert.issuer.trim()) {
          newErrors[`certifications[${index}].issuer`] = "Issuer is required";
        }
        if (cert.issueDate && !/^\d{4}-\d{2}-\d{2}$/.test(cert.issueDate)) {
          newErrors[`certifications[${index}].issueDate`] =
            "Issue date must be in YYYY-MM-DD format";
        }
        if (cert.credentialUrl && !/^https?:\/\/.+/.test(cert.credentialUrl)) {
          newErrors[`certifications[${index}].credentialUrl`] =
            "Credential URL must start with http:// or https://";
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e, section, index, field) => {
    const newErrors = { ...errors };
    if (section) {
      const updatedSection = [...formData[section]];
      updatedSection[index][field] = e.target.value;
      setFormData({ ...formData, [section]: updatedSection });
      delete newErrors[`${section}[${index}].${field}`];
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
      delete newErrors[e.target.name];
    }
    setErrors(newErrors);
  };

  const handleContactChange = (e) => {
    const newErrors = { ...errors };
    setFormData({
      ...formData,
      contactInfo: { ...formData.contactInfo, [e.target.name]: e.target.value },
    });
    delete newErrors[`contactInfo.${e.target.name}`];
    setErrors(newErrors);
  };

  const handleSocialChange = (e) => {
    const newErrors = { ...errors };
    setFormData({
      ...formData,
      socialLinks: { ...formData.socialLinks, [e.target.name]: e.target.value },
    });
    delete newErrors[`socialLinks.${e.target.name}`];
    setErrors(newErrors);
  };

  const addEntry = (section) => {
    const defaults = {
      skills: { name: "", proficiency: "Beginner" },
      education: {
        degree: "",
        institution: "",
        startDate: "",
        endDate: "",
        description: "",
      },
      experience: {
        title: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        description: "",
      },
      projects: {
        title: "",
        description: "",
        link: "",
        startDate: "",
        endDate: "",
      },
      certifications: {
        name: "",
        issuer: "",
        issueDate: "",
        credentialId: "",
        credentialUrl: "",
      },
    };
    setFormData({
      ...formData,
      [section]: [...formData[section], defaults[section]],
    });
  };

  const removeEntry = (section, index) => {
    const newErrors = { ...errors };
    Object.keys(newErrors).forEach((key) => {
      if (key.startsWith(`${section}[${index}]`)) {
        delete newErrors[key];
      }
    });
    setFormData({
      ...formData,
      [section]: formData[section].filter((_, i) => i !== index),
    });
    setErrors(newErrors);
  };

  const handleSectionSubmit = async (section) => {
    if (!validateForm(section)) {
      const errorMessages = Object.entries(errors).map(([key, msg]) => {
        const [section, index, field] =
          key.match(/(\w+)(?:\[(\d+)\])?(?:\.(\w+))?/)?.slice(1) || [];
        const fieldName = field
          ? field.charAt(0).toUpperCase() + field.slice(1)
          : key;
        const sectionName = section
          ? section.charAt(0).toUpperCase() + section.slice(1)
          : "";
        return index
          ? `${sectionName} ${parseInt(index) + 1} - ${fieldName}: ${msg}`
          : `${fieldName}: ${msg}`;
      });

      toast.error("Please fix the following errors:", {
        description: (
          <ul className="list-disc pl-5">
            {errorMessages.map((msg, idx) => (
              <li key={idx}>{msg}</li>
            ))}
          </ul>
        ),
        duration: 10000,
      });
      return;
    }

    setIsLoading(true);
    try {
      const data = {};
      if (section === "personal" && user.role === "jobseeker") {
        data.name = formData.name.trim() || undefined;
        data.bio = formData.bio.trim() || undefined;
        data.contactInfo = {
          phone: validatePhone(formData.contactInfo.phone),
          address: formData.contactInfo.address.trim() || undefined,
          website: validateUrl(formData.contactInfo.website),
        };
        data.socialLinks = {
          linkedin: validateUrl(formData.socialLinks.linkedin),
          twitter: validateUrl(formData.socialLinks.twitter),
          github: validateUrl(formData.socialLinks.github),
        };
      } else if (section === "company" && user.role === "employer") {
        data.companyName = formData.companyName.trim() || undefined;
        data.description = formData.description.trim() || undefined;
        data.industry = formData.industry || undefined;
        data.size = formData.size || undefined;
        data.website = validateUrl(formData.website);
        data.socialLinks = {
          linkedin: validateUrl(formData.socialLinks.linkedin),
          twitter: validateUrl(formData.socialLinks.twitter),
          github: validateUrl(formData.socialLinks.github),
        };
        data.tags = formData.tags.length > 0 ? formData.tags : undefined;
      } else {
        data[section] = formData[section]
          .filter((item) => {
            if (section === "skills") return item.name.trim();
            if (section === "education")
              return item.degree.trim() && item.institution.trim();
            if (section === "experience")
              return item.title.trim() && item.company.trim();
            if (section === "projects") return item.title.trim();
            if (section === "certifications")
              return item.name.trim() && item.issuer.trim();
            return true;
          })
          .map((item) => ({
            ...item,
            link: item.link ? validateUrl(item.link) : undefined,
            credentialUrl: item.credentialUrl
              ? validateUrl(item.credentialUrl)
              : undefined,
          }));
      }
      await updateProfile(data);
      toast.success(
        `${section.charAt(0).toUpperCase() + section.slice(1)} updated`,
        {
          description: `Your ${section} have been saved successfully.`,
        }
      );
    } catch (error) {
      toast.error(`Failed to update ${section}`, {
        description: error.message || "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) {
      toast.error("Invalid file type", {
        description: "Please upload a PNG or JPEG image.",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File too large", {
        description: "Image must be less than 5MB.",
      });
      return;
    }
    setIsLoading(true);
    try {
      const fileId = await uploadFile(
        file,
        user.role === "jobseeker" ? "profiles" : "logos"
      );
      const fileUrl = await getFileUrl(
        fileId,
        user.role === "jobseeker" ? "profiles" : "logos"
      );
      const field =
        user.role === "jobseeker" ? "profilePhotoUrl" : "companyLogoUrl";
      await updateProfile({ [field]: fileUrl });
      toast.success("Photo uploaded", {
        description: "Your profile photo has been updated.",
      });
      fetchProfile();
    } catch (error) {
      toast.error("Failed to upload photo", {
        description: error.message || "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestOtp = async (type) => {
    setIsVerifying(true);
    setOtpType(type);
    setErrors({});
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/auth/otp/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ [type]: profile[type] }),
      });
      toast.success(`OTP sent to your ${type}`, {
        description: `Check your ${type} for the OTP.`,
      });
    } catch (error) {
      setErrors({ [type]: error.message || `Failed to send ${type} OTP` });
      toast.error(`Failed to send ${type} OTP`, {
        description: error.message || "Please try again.",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerifyOtp = async () => {
    setIsVerifying(true);
    setErrors({});
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/otp/verify`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            [otpType]: profile[otpType],
            otp,
            type: otpType,
          }),
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Invalid OTP");
      }
      await updateProfile({ isVerified: true });
      toast.success(
        `${otpType.charAt(0).toUpperCase() + otpType.slice(1)} verified`,
        {
          description: `Your ${otpType} has been successfully verified.`,
        }
      );
      fetchProfile();
      setOtp("");
      setOtpType(null);
    } catch (error) {
      setErrors({ otp: "Invalid OTP" });
      toast.error("Invalid OTP", {
        description: "Please enter a valid OTP or request a new one.",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const generatePDF = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      const doc = new jsPDF();
      let y = 20;
      // Add profile photo or company logo
      if (data.user.profilePhotoUrl || data.user.companyLogoUrl) {
        try {
          const imgUrl = data.user.profilePhotoUrl || data.user.companyLogoUrl;
          const img = new Image();
          img.crossOrigin = "Anonymous";
          img.src = imgUrl;
          await new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = () => resolve();
          });
          doc.addImage(img, "PNG", 20, y, 30, 30);
          y += 35;
        } catch (error) {
          console.warn("Failed to add image to PDF:", error);
        }
      }
      // Header
      doc.setFontSize(20);
      doc.text(data.user.name || data.user.companyName || "N/A", 20, y);
      if (data.user.isVerified) {
        doc.setFontSize(12);
        doc.setTextColor(0, 128, 0);
        doc.text("✔ Verified", 150, y);
        doc.setTextColor(0, 0, 0);
      }
      if (data.user.isPremium && user.role === "jobseeker") {
        doc.setFontSize(12);
        doc.setTextColor(255, 215, 0);
        doc.text("★ Premium", 120, y);
        doc.setTextColor(0, 0, 0);
      }
      y += 10;
      // Contact Info
      doc.setFontSize(10);
      const contactInfo = [
        data.user.contactInfo?.phone || "",
        data.user.contactInfo?.address || "",
        data.user.contactInfo?.website || "",
        data.user.email || "",
        data.user.socialLinks?.linkedin || "",
        data.user.socialLinks?.github || "",
        data.user.socialLinks?.twitter || "",
      ]
        .filter(Boolean)
        .join(" | ");
      doc.text(doc.splitTextToSize(contactInfo, 170), 20, y);
      y += 10;
      // Job Seeker Details
      if (user.role === "jobseeker") {
        if (data.user.bio) {
          doc.setFontSize(14);
          doc.text("Professional Summary", 20, y);
          y += 7;
          doc.setFontSize(10);
          doc.text(doc.splitTextToSize(data.user.bio, 170), 20, y);
          y += doc.splitTextToSize(data.user.bio, 170).length * 5 + 5;
        }
        if (data.user.skills?.length) {
          doc.setFontSize(14);
          doc.text("Skills", 20, y);
          y += 7;
          doc.setFontSize(10);
          data.user.skills.forEach((skill) => {
            doc.text(`- ${skill.name} (${skill.proficiency})`, 25, y);
            y += 5;
          });
          y += 5;
        }
        if (data.user.education?.length) {
          doc.setFontSize(14);
          doc.text("Education", 20, y);
          y += 7;
          doc.setFontSize(10);
          data.user.education.forEach((edu) => {
            doc.text(`${edu.degree}`, 25, y);
            y += 5;
            doc.text(`${edu.institution}`, 25, y);
            y += 5;
            doc.text(
              `${formatDate(edu.startDate)} - ${formatDate(edu.endDate)}`,
              25,
              y
            );
            y += 5;
            if (edu.description) {
              doc.text(doc.splitTextToSize(edu.description, 160), 25, y);
              y += doc.splitTextToSize(edu.description, 160).length * 5 + 2;
            }
            y += 3;
          });
          y += 5;
        }
        if (data.user.experience?.length) {
          doc.setFontSize(14);
          doc.text("Experience", 20, y);
          y += 7;
          doc.setFontSize(10);
          data.user.experience.forEach((exp) => {
            doc.text(`${exp.title} at ${exp.company}`, 25, y);
            y += 5;
            doc.text(`${exp.location || "N/A"}`, 25, y);
            y += 5;
            doc.text(
              `${formatDate(exp.startDate)} - ${formatDate(exp.endDate)}`,
              25,
              y
            );
            y += 5;
            if (exp.description) {
              doc.text(doc.splitTextToSize(exp.description, 160), 25, y);
              y += doc.splitTextToSize(exp.description, 160).length * 5 + 2;
            }
            y += 3;
          });
          y += 5;
        }
        if (data.user.projects?.length) {
          doc.setFontSize(14);
          doc.text("Projects", 20, y);
          y += 7;
          doc.setFontSize(10);
          data.user.projects.forEach((proj) => {
            doc.text(
              `${proj.title}${proj.link ? ` [${proj.link}]` : ""}`,
              25,
              y
            );
            y += 5;
            doc.text(
              `${formatDate(proj.startDate)} - ${formatDate(proj.endDate)}`,
              25,
              y
            );
            y += 5;
            if (proj.description) {
              doc.text(doc.splitTextToSize(proj.description, 160), 25, y);
              y += doc.splitTextToSize(proj.description, 160).length * 5 + 2;
            }
            y += 3;
          });
          y += 5;
        }
        if (data.user.certifications?.length) {
          doc.setFontSize(14);
          doc.text("Certifications", 20, y);
          y += 7;
          doc.setFontSize(10);
          data.user.certifications.forEach((cert) => {
            doc.text(`${cert.name} - ${cert.issuer}`, 25, y);
            y += 5;
            doc.text(`Issued: ${formatDate(cert.issueDate)}`, 25, y);
            y += 5;
            if (cert.credentialUrl) {
              doc.text(`Credential: ${cert.credentialUrl}`, 25, y);
              y += 5;
            }
            y += 3;
          });
        }
      } else {
        if (data.user.description) {
          doc.setFontSize(14);
          doc.text("Company Description", 20, y);
          y += 7;
          doc.setFontSize(10);
          doc.text(doc.splitTextToSize(data.user.description, 170), 20, y);
          y += doc.splitTextToSize(data.user.description, 170).length * 5 + 5;
        }
        if (data.user.industry) {
          doc.setFontSize(14);
          doc.text("Industry", 20, y);
          y += 7;
          doc.setFontSize(10);
          doc.text(data.user.industry, 25, y);
          y += 5;
        }
        if (data.user.size) {
          doc.setFontSize(14);
          doc.text("Company Size", 20, y);
          y += 7;
          doc.setFontSize(10);
          doc.text(data.user.size, 25, y);
          y += 5;
        }
        if (data.user.website) {
          doc.setFontSize(14);
          doc.text("Website", 20, y);
          y += 7;
          doc.setFontSize(10);
          doc.text(data.user.website, 25, y);
          y += 5;
        }
      }
      // Save PDF as blob and upload to Appwrite
      const pdfBlob = doc.output("blob");
      const file = new File(
        [pdfBlob],
        `${user.id}_${
          user.role === "jobseeker" ? "resume" : "company-profile"
        }.pdf`,
        { type: "application/pdf" }
      );
      try {
        const fileId = await uploadFile(file, "resumes");
        const resumeUrl = await getFileUrl(fileId, "resumes");
        await updateProfile({
          [user.role === "jobseeker" ? "resumeUrl" : "companyProfileUrl"]:
            resumeUrl,
        });
        doc.save(
          `${user.role === "jobseeker" ? "resume" : "company-profile"}-${
            data.user.name || data.user.companyName
          }.pdf`
        );
        toast.success("PDF generated and uploaded", {
          description: "Your profile has been downloaded and saved.",
        });
      } catch (error) {
        throw new Error(`Failed to upload PDF to Appwrite: ${error.message}`);
      }
    } catch (error) {
      toast.error("Failed to generate PDF", {
        description:
          error.message ||
          "Please check your Appwrite configuration and try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleShareProfile = () => {
    const shareUrl = `${window.location.origin}/profile/${user.id}`;
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => {
        toast.success("Profile URL copied to clipboard!", {
          description: "You can now share your profile link.",
        });
      })
      .catch(() => {
        toast.error("Failed to copy profile URL", {
          description: "Please try again.",
        });
      });
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Profile not found.
        </p>
      </div>
    );
  }

  const completionTips = () => {
    const tips = [];
    if (user.role === "jobseeker") {
      if (!profile.name) tips.push("Add your full name");
      if (!profile.bio) tips.push("Write a professional bio");
      if (
        !profile.contactInfo?.phone &&
        !profile.contactInfo?.address &&
        !profile.contactInfo?.website
      )
        tips.push("Add contact information");
      if (!profile.skills?.length) tips.push("List your skills");
      if (!profile.education?.length) tips.push("Add your education");
      if (!profile.experience?.length)
        tips.push("Include your work experience");
      if (!profile.projects?.length) tips.push("Showcase your projects");
      if (!profile.certifications?.length) tips.push("Add certifications");
      if (!profile.profilePhotoUrl) tips.push("Upload a profile photo");
      if (!profile.isVerified) tips.push("Verify your email or phone");
    } else {
      if (!profile.companyName) tips.push("Add your company name");
      if (!profile.description) tips.push("Write a company description");
      if (!profile.industry) tips.push("Specify your industry");
      if (!profile.size) tips.push("Indicate company size");
      if (
        !profile.website &&
        !profile.socialLinks?.linkedin &&
        !profile.socialLinks?.twitter
      )
        tips.push("Add a website or social links");
      if (!profile.companyLogoUrl) tips.push("Upload a company logo");
    }
    return tips.length > 0 ? tips.join(", ") + "." : "";
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto"
        >
          <div className="lg:grid lg:grid-cols-12 gap-6">
            {/* Mobile Sidebar Toggle */}
            <div className="lg:hidden mb-4">
              <Button
                variant="outline"
                className="w-full flex justify-between items-center"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              >
                <span>Menu</span>
                {isSidebarOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </Button>
            </div>
            {/* Sidebar */}
            <div
              className={`lg:col-span-3 ${
                isSidebarOpen ? "block" : "hidden"
              } lg:block`}
            >
              <Card className="shadow-lg sticky top-4">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <Avatar className="w-20 h-20">
                        <AvatarImage
                          src={
                            profile.profilePhotoUrl || profile.companyLogoUrl
                          }
                          alt="Profile"
                        />
                        <AvatarFallback>
                          {profile.name?.[0] || profile.companyName?.[0] || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <label
                        htmlFor="photo-upload"
                        className="absolute bottom-0 right-0 bg-primary text-white rounded-full p-1 cursor-pointer hover:bg-primary/90"
                      >
                        <Camera className="w-5 h-5" />
                        <input
                          id="photo-upload"
                          type="file"
                          accept="image/png,image/jpeg"
                          className="hidden"
                          onChange={handlePhotoUpload}
                          disabled={isLoading}
                        />
                      </label>
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-primary">
                        {profile.name || profile.companyName || "N/A"}
                      </h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {user.role === "jobseeker" ? "Job Seeker" : "Employer"}
                      </p>
                      {profile.isVerified && (
                        <div className="flex items-center gap-1 text-green-500">
                          <CheckCircle className="w-4 h-4" />
                          <span>Verified</span>
                        </div>
                      )}
                      {profile.isPremium && user.role === "jobseeker" && (
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Star className="w-4 h-4" />
                          <span>Premium</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[
                      "personal",
                      ...(user.role === "jobseeker"
                        ? [
                            "skills",
                            "education",
                            "experience",
                            "projects",
                            "certifications",
                          ]
                        : ["company"]),
                    ].map((section) => (
                      <Button
                        key={section}
                        variant={
                          activeSection === section ? "default" : "ghost"
                        }
                        className="w-full justify-start text-left"
                        onClick={() => {
                          setActiveSection(section);
                          setIsSidebarOpen(false);
                        }}
                      >
                        {section.charAt(0).toUpperCase() + section.slice(1)}
                      </Button>
                    ))}
                  </div>
                  <div className="mt-4 space-y-2">
                    <Button
                      className="w-full flex items-center gap-2"
                      variant="outline"
                      onClick={() => setPreviewMode(!previewMode)}
                    >
                      <Briefcase className="w-4 h-4" />
                      {previewMode ? "Edit Profile" : "Preview Profile"}
                    </Button>
                    <Button
                      className="w-full flex items-center gap-2"
                      onClick={generatePDF}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                      Download PDF
                    </Button>
                    <Button
                      className="w-full flex items-center gap-2"
                      variant="outline"
                      onClick={handleShareProfile}
                    >
                      <Share2 className="w-4 h-4" />
                      Share Profile
                    </Button>
                    {/* {user.role === "jobseeker" && !profile.isPremium && (
                      <Button
                        asChild
                        className="w-full bg-yellow-500 hover:bg-yellow-600 text-white"
                      >
                        <Link to="/payments">Promote Profile</Link>
                      </Button>
                    )} */}
                  </div>
                  <div className="mt-4">
                    <Label>Profile Completion</Label>
                    <Progress value={profileCompletion} className="mt-2" />
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {profileCompletion}% complete
                      {profileCompletion < 100 && ` - ${completionTips()}`}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
            {/* Main Content */}
            <div className="lg:col-span-9">
              <Card className="shadow-lg">
                <CardContent className="p-6">
                  {previewMode ? (
                    <div className="space-y-6">
                      <h2 className="text-2xl font-bold">
                        {user.role === "jobseeker"
                          ? "Resume Preview"
                          : "Company Profile Preview"}
                      </h2>
                      <div className="flex items-center gap-4 mb-4">
                        {profile.profilePhotoUrl || profile.companyLogoUrl ? (
                          <img
                            src={
                              profile.profilePhotoUrl || profile.companyLogoUrl
                            }
                            alt="Profile"
                            className="w-20 h-20 rounded-full object-cover"
                          />
                        ) : (
                          <Avatar className="w-20 h-20">
                            <AvatarFallback>
                              {profile.name?.[0] ||
                                profile.companyName?.[0] ||
                                "U"}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <div>
                          <h2 className="text-xl font-bold">
                            {profile.name || profile.companyName || "N/A"}
                          </h2>
                          {profile.isVerified && (
                            <div className="flex items-center gap-1 text-green-500">
                              <CheckCircle className="w-4 h-4" />
                              <span>Verified</span>
                            </div>
                          )}
                          {profile.isPremium && user.role === "jobseeker" && (
                            <div className="flex items-center gap-1 text-yellow-500">
                              <Star className="w-4 h-4" />
                              <span>Premium</span>
                            </div>
                          )}
                        </div>
                      </div>
                      {user.role === "jobseeker" && (
                        <>
                          {profile.bio && (
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold">
                                Professional Summary
                              </h3>
                              <p className="text-gray-600 dark:text-gray-400">
                                {profile.bio}
                              </p>
                            </div>
                          )}
                          {profile.skills?.length > 0 && (
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold">Skills</h3>
                              <ul className="list-disc pl-5">
                                {profile.skills.map((skill, index) => (
                                  <li key={index}>
                                    {skill.name} ({skill.proficiency})
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {profile.education?.length > 0 && (
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold">
                                Education
                              </h3>
                              {profile.education.map((edu, index) => (
                                <div key={index} className="mb-2">
                                  <p className="font-medium">{edu.degree}</p>
                                  <p className="text-sm text-gray-500">
                                    {edu.institution}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {formatDate(edu.startDate)} -{" "}
                                    {formatDate(edu.endDate)}
                                  </p>
                                  <p className="text-gray-600 dark:text-gray-400">
                                    {edu.description}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                          {profile.experience?.length > 0 && (
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold">
                                Experience
                              </h3>
                              {profile.experience.map((exp, index) => (
                                <div key={index} className="mb-2">
                                  <p className="font-medium">
                                    {exp.title} at {exp.company}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {exp.location || "N/A"}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {formatDate(exp.startDate)} -{" "}
                                    {formatDate(exp.endDate)}
                                  </p>
                                  <p className="text-gray-600 dark:text-gray-400">
                                    {exp.description}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                          {profile.projects?.length > 0 && (
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold">
                                Projects
                              </h3>
                              {profile.projects.map((proj, index) => (
                                <div key={index} className="mb-2">
                                  <p className="font-medium">
                                    {proj.title}
                                    {proj.link && (
                                      <a
                                        href={proj.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary hover:underline ml-2"
                                      >
                                        [Link]
                                      </a>
                                    )}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {formatDate(proj.startDate)} -{" "}
                                    {formatDate(proj.endDate)}
                                  </p>
                                  <p className="text-gray-600 dark:text-gray-400">
                                    {proj.description}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                          {profile.certifications?.length > 0 && (
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold">
                                Certifications
                              </h3>
                              {profile.certifications.map((cert, index) => (
                                <div key={index} className="mb-2">
                                  <p className="font-medium">
                                    {cert.name}
                                    {cert.credentialUrl && (
                                      <a
                                        href={cert.credentialUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary hover:underline ml-2"
                                      >
                                        [Verify]
                                      </a>
                                    )}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {cert.issuer}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    Issued: {formatDate(cert.issueDate)}
                                  </p>
                                  {cert.credentialId && (
                                    <p className="text-sm text-gray-500">
                                      Credential ID: {cert.credentialId}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                      {user.role === "employer" && (
                        <>
                          {profile.description && (
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold">
                                Company Description
                              </h3>
                              <p className="text-gray-600 dark:text-gray-400">
                                {profile.description}
                              </p>
                            </div>
                          )}
                          {profile.industry && (
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold">
                                Industry
                              </h3>
                              <p className="text-gray-600 dark:text-gray-400">
                                {profile.industry}
                              </p>
                            </div>
                          )}
                          {profile.size && (
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold">
                                Company Size
                              </h3>
                              <p className="text-gray-600 dark:text-gray-400">
                                {profile.size}
                              </p>
                            </div>
                          )}
                          {profile.website && (
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold">Website</h3>
                              <a
                                href={profile.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                              >
                                {profile.website}
                              </a>
                            </div>
                          )}
                          {profile.tags?.length > 0 && (
                            <div className="mb-4">
                              <h3 className="text-lg font-semibold">Tags</h3>
                              <div className="flex flex-wrap gap-2">
                                {profile.tags.map((tag, index) => (
                                  <span
                                    key={index}
                                    className="bg-primary/10 text-primary px-2 py-1 rounded-md text-sm"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {activeSection === "personal" && (
                        <div>
                          <h3 className="text-lg font-semibold mb-4">
                            Personal Information
                          </h3>
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="name">
                                {user.role === "jobseeker"
                                  ? "Name"
                                  : "Company Name"}
                              </Label>
                              <Input
                                id="name"
                                name={
                                  user.role === "jobseeker"
                                    ? "name"
                                    : "companyName"
                                }
                                value={
                                  user.role === "jobseeker"
                                    ? formData.name
                                    : formData.companyName
                                }
                                onChange={handleChange}
                                placeholder={
                                  user.role === "jobseeker"
                                    ? "Enter your name"
                                    : "Enter company name"
                                }
                                className={
                                  errors.name || errors.companyName
                                    ? "border-red-500"
                                    : ""
                                }
                                required
                              />
                              {(errors.name || errors.companyName) && (
                                <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                  <AlertCircle className="w-4 h-4" />
                                  {errors.name || errors.companyName}
                                </p>
                              )}
                            </div>
                            {user.role === "jobseeker" && (
                              <>
                                <div>
                                  <Label htmlFor="bio">Bio</Label>
                                  <Textarea
                                    id="bio"
                                    name="bio"
                                    value={formData.bio}
                                    onChange={handleChange}
                                    placeholder="Write a short professional bio (max 500 characters)"
                                    rows={4}
                                    maxLength={500}
                                    className={
                                      errors.bio ? "border-red-500" : ""
                                    }
                                  />
                                  {errors.bio && (
                                    <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                      <AlertCircle className="w-4 h-4" />
                                      {errors.bio}
                                    </p>
                                  )}
                                </div>
                                <div>
                                  <Label>Contact Information</Label>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <Label htmlFor="phone">Phone</Label>
                                        <Tooltip>
                                          <TooltipTrigger>
                                            <Info className="w-4 h-4 text-gray-500" />
                                          </TooltipTrigger>
                                          <TooltipContent>
                                            Enter 7–15 digits (optional +,
                                            spaces, or hyphens, e.g., +91
                                            9876543210 or 987-654-3210)
                                          </TooltipContent>
                                        </Tooltip>
                                      </div>
                                      <Input
                                        id="phone"
                                        name="phone"
                                        value={formData.contactInfo.phone}
                                        onChange={handleContactChange}
                                        placeholder="+91 9876543210"
                                        className={
                                          errors["contactInfo.phone"] ||
                                          errors.phone
                                            ? "border-red-500"
                                            : ""
                                        }
                                      />
                                      {(errors["contactInfo.phone"] ||
                                        errors.phone) && (
                                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                          <AlertCircle className="w-4 h-4" />
                                          {errors["contactInfo.phone"] ||
                                            errors.phone}
                                        </p>
                                      )}
                                    </div>
                                    <div>
                                      <Label htmlFor="email">Email</Label>
                                      <div className="flex items-center gap-2">
                                        <Input
                                          id="email"
                                          value={profile.email}
                                          disabled
                                          className={
                                            errors.email ? "border-red-500" : ""
                                          }
                                        />
                                        {!profile.isVerified && (
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                              handleRequestOtp("email")
                                            }
                                            disabled={isVerifying}
                                          >
                                            {isVerifying &&
                                            otpType === "email" ? (
                                              <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                              "Verify"
                                            )}
                                          </Button>
                                        )}
                                      </div>
                                      {errors.email && (
                                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                          <AlertCircle className="w-4 h-4" />
                                          {errors.email}
                                        </p>
                                      )}
                                    </div>
                                    <div>
                                      <Label htmlFor="address">Address</Label>
                                      <Input
                                        id="address"
                                        name="address"
                                        value={formData.contactInfo.address}
                                        onChange={handleContactChange}
                                        placeholder="City, State, Country"
                                        className={
                                          errors["contactInfo.address"]
                                            ? "border-red-500"
                                            : ""
                                        }
                                      />
                                      {errors["contactInfo.address"] && (
                                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                          <AlertCircle className="w-4 h-4" />
                                          {errors["contactInfo.address"]}
                                        </p>
                                      )}
                                    </div>
                                    <div>
                                      <Label htmlFor="website">Website</Label>
                                      <Input
                                        id="website"
                                        name="website"
                                        value={
                                          user.role === "jobseeker"
                                            ? formData.contactInfo.website
                                            : formData.website
                                        }
                                        onChange={
                                          user.role === "jobseeker"
                                            ? handleContactChange
                                            : handleChange
                                        }
                                        placeholder="https://yourwebsite.com"
                                        className={
                                          errors["contactInfo.website"] ||
                                          errors.website
                                            ? "border-red-500"
                                            : ""
                                        }
                                      />
                                      {(errors["contactInfo.website"] ||
                                        errors.website) && (
                                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                          <AlertCircle className="w-4 h-4" />
                                          {errors["contactInfo.website"] ||
                                            errors.website}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <Label>Social Links</Label>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <Label htmlFor="linkedin">
                                          LinkedIn
                                        </Label>
                                        <Tooltip>
                                          <TooltipTrigger>
                                            <Info className="w-4 h-4 text-gray-500" />
                                          </TooltipTrigger>
                                          <TooltipContent>
                                            Enter full URL
                                            (https://linkedin.com/in/username)
                                          </TooltipContent>
                                        </Tooltip>
                                      </div>
                                      <Input
                                        id="linkedin"
                                        name="linkedin"
                                        value={formData.socialLinks.linkedin}
                                        onChange={handleSocialChange}
                                        placeholder="https://linkedin.com/in/username"
                                        className={
                                          errors["socialLinks.linkedin"]
                                            ? "border-red-500"
                                            : ""
                                        }
                                      />
                                      {errors["socialLinks.linkedin"] && (
                                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                          <AlertCircle className="w-4 h-4" />
                                          {errors["socialLinks.linkedin"]}
                                        </p>
                                      )}
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <Label htmlFor="github">GitHub</Label>
                                        <Tooltip>
                                          <TooltipTrigger>
                                            <Info className="w-4 h-4 text-gray-500" />
                                          </TooltipTrigger>
                                          <TooltipContent>
                                            Enter full URL
                                            (https://github.com/username)
                                          </TooltipContent>
                                        </Tooltip>
                                      </div>
                                      <Input
                                        id="github"
                                        name="github"
                                        value={formData.socialLinks.github}
                                        onChange={handleSocialChange}
                                        placeholder="https://github.com/username"
                                        className={
                                          errors["socialLinks.github"]
                                            ? "border-red-500"
                                            : ""
                                        }
                                      />
                                      {errors["socialLinks.github"] && (
                                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                          <AlertCircle className="w-4 h-4" />
                                          {errors["socialLinks.github"]}
                                        </p>
                                      )}
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <Label htmlFor="twitter">Twitter</Label>
                                        <Tooltip>
                                          <TooltipTrigger>
                                            <Info className="w-4 h-4 text-gray-500" />
                                          </TooltipTrigger>
                                          <TooltipContent>
                                            Enter full URL
                                            (https://twitter.com/username)
                                          </TooltipContent>
                                        </Tooltip>
                                      </div>
                                      <Input
                                        id="twitter"
                                        name="twitter"
                                        value={formData.socialLinks.twitter}
                                        onChange={handleSocialChange}
                                        placeholder="https://twitter.com/username"
                                        className={
                                          errors["socialLinks.twitter"]
                                            ? "border-red-500"
                                            : ""
                                        }
                                      />
                                      {errors["socialLinks.twitter"] && (
                                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                          <AlertCircle className="w-4 h-4" />
                                          {errors["socialLinks.twitter"]}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </>
                            )}
                            {user.role === "employer" && (
                              <>
                                <div>
                                  <Label htmlFor="logo">
                                    Company Logo (PNG/JPEG, max 5MB)
                                  </Label>
                                  <Input
                                    id="logo"
                                    type="file"
                                    accept="image/png,image/jpeg"
                                    onChange={handlePhotoUpload}
                                    disabled={isLoading}
                                  />
                                  {formData.companyLogoUrl && (
                                    <a
                                      href={formData.companyLogoUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-primary hover:underline text-sm"
                                    >
                                      View Current Logo
                                    </a>
                                  )}
                                </div>
                                <div>
                                  <Label htmlFor="description">
                                    Company Description
                                  </Label>
                                  <Textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe your company"
                                    rows={4}
                                    className={
                                      errors.description ? "border-red-500" : ""
                                    }
                                  />
                                  {errors.description && (
                                    <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                      <AlertCircle className="w-4 h-4" />
                                      {errors.description}
                                    </p>
                                  )}
                                </div>
                                <div>
                                  <Label htmlFor="industry">Industry</Label>
                                  <Select
                                    onValueChange={(value) =>
                                      setFormData({
                                        ...formData,
                                        industry: value,
                                      })
                                    }
                                    defaultValue={formData.industry}
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select industry" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="it-services">
                                        IT Services & Consulting
                                      </SelectItem>
                                      <SelectItem value="banking">
                                        Banking
                                      </SelectItem>
                                      <SelectItem value="software-product">
                                        Software Product
                                      </SelectItem>
                                      <SelectItem value="financial-services">
                                        Financial Services
                                      </SelectItem>
                                      <SelectItem value="analytics">
                                        Analytics
                                      </SelectItem>
                                      <SelectItem value="marketing">
                                        Marketing
                                      </SelectItem>
                                      <SelectItem value="hr">
                                        Human Resources
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label htmlFor="size">Company Size</Label>
                                  <Select
                                    onValueChange={(value) =>
                                      setFormData({ ...formData, size: value })
                                    }
                                    defaultValue={formData.size}
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select company size" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="1-10">
                                        1-10 employees
                                      </SelectItem>
                                      <SelectItem value="11-50">
                                        11-50 employees
                                      </SelectItem>
                                      <SelectItem value="51-200">
                                        51-200 employees
                                      </SelectItem>
                                      <SelectItem value="201-500">
                                        201-500 employees
                                      </SelectItem>
                                      <SelectItem value="501+">
                                        501+ employees
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label htmlFor="tags">Company Tags</Label>
                                  <Select
                                    multiple
                                    value={formData.tags}
                                    onValueChange={(value) =>
                                      setFormData({ ...formData, tags: value })
                                    }
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select company tags" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="unicorn">
                                        Unicorn
                                      </SelectItem>
                                      <SelectItem value="mnc">MNC</SelectItem>
                                      <SelectItem value="startup">
                                        Startup
                                      </SelectItem>
                                      <SelectItem value="product-based">
                                        Product Based
                                      </SelectItem>
                                      <SelectItem value="internet">
                                        Internet
                                      </SelectItem>
                                      <SelectItem value="top">
                                        Top Companies
                                      </SelectItem>
                                      <SelectItem value="it">
                                        IT Companies
                                      </SelectItem>
                                      <SelectItem value="fintech">
                                        Fintech Companies
                                      </SelectItem>
                                      <SelectItem value="sponsored">
                                        Sponsored Companies
                                      </SelectItem>
                                      <SelectItem value="featured">
                                        Featured Companies
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </>
                            )}
                            <Button
                              className="w-full min-h-10"
                              onClick={() =>
                                handleSectionSubmit(
                                  user.role === "jobseeker"
                                    ? "personal"
                                    : "company"
                                )
                              }
                              disabled={isLoading}
                            >
                              {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                "Save Personal Info"
                              )}
                            </Button>
                          </div>
                        </div>
                      )}
                      {user.role === "jobseeker" &&
                        activeSection === "skills" && (
                          <div>
                            <h3 className="text-lg font-semibold mb-4">
                              Skills
                            </h3>
                            {formData.skills.map((skill, index) => (
                              <div
                                key={index}
                                className="flex gap-4 mb-4 items-center flex-col sm:flex-row"
                              >
                                <div className="w-full sm:w-2/3">
                                  <Input
                                    placeholder="Skill (e.g., React)"
                                    value={skill.name}
                                    onChange={(e) =>
                                      handleChange(e, "skills", index, "name")
                                    }
                                    className={
                                      errors[`skills[${index}].name`]
                                        ? "border-red-500"
                                        : ""
                                    }
                                  />
                                  {errors[`skills[${index}].name`] && (
                                    <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                      <AlertCircle className="w-4 h-4" />
                                      {errors[`skills[${index}].name`]}
                                    </p>
                                  )}
                                </div>
                                <div className="w-full sm:w-1/3">
                                  <Select
                                    value={skill.proficiency}
                                    onValueChange={(value) =>
                                      handleChange(
                                        { target: { value } },
                                        "skills",
                                        index,
                                        "proficiency"
                                      )
                                    }
                                  >
                                    <SelectTrigger
                                      className={
                                        errors[`skills[${index}].proficiency`]
                                          ? "border-red-500"
                                          : ""
                                      }
                                    >
                                      <SelectValue placeholder="Proficiency" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="Beginner">
                                        Beginner
                                      </SelectItem>
                                      <SelectItem value="Intermediate">
                                        Intermediate
                                      </SelectItem>
                                      <SelectItem value="Advanced">
                                        Advanced
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                  {errors[`skills[${index}].proficiency`] && (
                                    <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                      <AlertCircle className="w-4 h-4" />
                                      {errors[`skills[${index}].proficiency`]}
                                    </p>
                                  )}
                                </div>
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => removeEntry("skills", index)}
                                >
                                  Remove
                                </Button>
                              </div>
                            ))}
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => addEntry("skills")}
                              className="w-full sm:w-auto"
                            >
                              Add Skill
                            </Button>
                            <Button
                              className="w-full min-h-10 mt-4"
                              onClick={() => handleSectionSubmit("skills")}
                              disabled={isLoading}
                            >
                              {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                "Save Skills"
                              )}
                            </Button>
                          </div>
                        )}
                      {user.role === "jobseeker" &&
                        activeSection === "education" && (
                          <div>
                            <h3 className="text-lg font-semibold mb-4">
                              Education
                            </h3>
                            {formData.education.map((edu, index) => (
                              <div
                                key={index}
                                className="border p-4 rounded-md mb-4 space-y-2"
                              >
                                <Input
                                  placeholder="Degree (e.g., B.S. Computer Science)"
                                  value={edu.degree}
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "education",
                                      index,
                                      "degree"
                                    )
                                  }
                                  className={
                                    errors[`education[${index}].degree`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`education[${index}].degree`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`education[${index}].degree`]}
                                  </p>
                                )}
                                <Input
                                  placeholder="Institution"
                                  value={edu.institution}
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "education",
                                      index,
                                      "institution"
                                    )
                                  }
                                  className={
                                    errors[`education[${index}].institution`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`education[${index}].institution`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`education[${index}].institution`]}
                                  </p>
                                )}
                                <div className="flex items-center gap-2">
                                  <Label
                                    htmlFor={`education-startDate-${index}`}
                                  >
                                    Start Date
                                  </Label>
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <Info className="w-4 h-4 text-gray-500" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      Use YYYY-MM-DD format
                                    </TooltipContent>
                                  </Tooltip>
                                </div>
                                <Input
                                  id={`education-startDate-${index}`}
                                  type="date"
                                  placeholder="Start Date"
                                  value={
                                    edu.startDate
                                      ? edu.startDate.split("T")[0]
                                      : ""
                                  }
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "education",
                                      index,
                                      "startDate"
                                    )
                                  }
                                  className={
                                    errors[`education[${index}].startDate`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`education[${index}].startDate`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`education[${index}].startDate`]}
                                  </p>
                                )}
                                <div className="flex items-center gap-2">
                                  <Label htmlFor={`education-endDate-${index}`}>
                                    End Date
                                  </Label>
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <Info className="w-4 h-4 text-gray-500" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      Use YYYY-MM-DD format or leave blank for
                                      ongoing
                                    </TooltipContent>
                                  </Tooltip>
                                </div>
                                <Input
                                  id={`education-endDate-${index}`}
                                  type="date"
                                  placeholder="End Date"
                                  value={
                                    edu.endDate ? edu.endDate.split("T")[0] : ""
                                  }
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "education",
                                      index,
                                      "endDate"
                                    )
                                  }
                                  className={
                                    errors[`education[${index}].endDate`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`education[${index}].endDate`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`education[${index}].endDate`]}
                                  </p>
                                )}
                                <Textarea
                                  placeholder="Description (e.g., Relevant coursework)"
                                  value={edu.description}
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "education",
                                      index,
                                      "description"
                                    )
                                  }
                                  rows={3}
                                  className={
                                    errors[`education[${index}].description`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`education[${index}].description`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`education[${index}].description`]}
                                  </p>
                                )}
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  onClick={() =>
                                    removeEntry("education", index)
                                  }
                                >
                                  Remove
                                </Button>
                              </div>
                            ))}
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => addEntry("education")}
                              className="w-full sm:w-auto"
                            >
                              Add Education
                            </Button>
                            <Button
                              className="w-full min-h-10 mt-4"
                              onClick={() => handleSectionSubmit("education")}
                              disabled={isLoading}
                            >
                              {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                "Save Education"
                              )}
                            </Button>
                          </div>
                        )}
                      {user.role === "jobseeker" &&
                        activeSection === "experience" && (
                          <div>
                            <h3 className="text-lg font-semibold mb-4">
                              Experience
                            </h3>
                            {formData.experience.map((exp, index) => (
                              <div
                                key={index}
                                className="border p-4 rounded-md mb-4 space-y-2"
                              >
                                <Input
                                  placeholder="Job Title"
                                  value={exp.title}
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "experience",
                                      index,
                                      "title"
                                    )
                                  }
                                  className={
                                    errors[`experience[${index}].title`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`experience[${index}].title`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`experience[${index}].title`]}
                                  </p>
                                )}
                                <Input
                                  placeholder="Company"
                                  value={exp.company}
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "experience",
                                      index,
                                      "company"
                                    )
                                  }
                                  className={
                                    errors[`experience[${index}].company`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`experience[${index}].company`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`experience[${index}].company`]}
                                  </p>
                                )}
                                <Input
                                  placeholder="Location"
                                  value={exp.location}
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "experience",
                                      index,
                                      "location"
                                    )
                                  }
                                />
                                <div className="flex items-center gap-2">
                                  <Label
                                    htmlFor={`experience-startDate-${index}`}
                                  >
                                    Start Date
                                  </Label>
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <Info className="w-4 h-4 text-gray-500" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      Use YYYY-MM-DD format
                                    </TooltipContent>
                                  </Tooltip>
                                </div>
                                <Input
                                  id={`experience-startDate-${index}`}
                                  type="date"
                                  placeholder="Start Date"
                                  value={
                                    exp.startDate
                                      ? exp.startDate.split("T")[0]
                                      : ""
                                  }
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "experience",
                                      index,
                                      "startDate"
                                    )
                                  }
                                  className={
                                    errors[`experience[${index}].startDate`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`experience[${index}].startDate`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`experience[${index}].startDate`]}
                                  </p>
                                )}
                                <div className="flex items-center gap-2">
                                  <Label
                                    htmlFor={`experience-endDate-${index}`}
                                  >
                                    End Date
                                  </Label>
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <Info className="w-4 h-4 text-gray-500" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      Use YYYY-MM-DD format or leave blank for
                                      ongoing
                                    </TooltipContent>
                                  </Tooltip>
                                </div>
                                <Input
                                  id={`experience-endDate-${index}`}
                                  type="date"
                                  placeholder="End Date"
                                  value={
                                    exp.endDate ? exp.endDate.split("T")[0] : ""
                                  }
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "experience",
                                      index,
                                      "endDate"
                                    )
                                  }
                                  className={
                                    errors[`experience[${index}].endDate`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`experience[${index}].endDate`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`experience[${index}].endDate`]}
                                  </p>
                                )}
                                <Textarea
                                  placeholder="Description (e.g., Responsibilities and achievements)"
                                  value={exp.description}
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "experience",
                                      index,
                                      "description"
                                    )
                                  }
                                  rows={4}
                                  className={
                                    errors[`experience[${index}].description`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`experience[${index}].description`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`experience[${index}].description`]}
                                  </p>
                                )}
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  onClick={() =>
                                    removeEntry("experience", index)
                                  }
                                >
                                  Remove
                                </Button>
                              </div>
                            ))}
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => addEntry("experience")}
                              className="w-full sm:w-auto"
                            >
                              Add Experience
                            </Button>
                            <Button
                              className="w-full min-h-10 mt-4"
                              onClick={() => handleSectionSubmit("experience")}
                              disabled={isLoading}
                            >
                              {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                "Save Experience"
                              )}
                            </Button>
                          </div>
                        )}
                      {user.role === "jobseeker" &&
                        activeSection === "projects" && (
                          <div>
                            <h3 className="text-lg font-semibold mb-4">
                              Projects
                            </h3>
                            {formData.projects.map((proj, index) => (
                              <div
                                key={index}
                                className="border p-4 rounded-md mb-4 space-y-2"
                              >
                                <Input
                                  placeholder="Project Title"
                                  value={proj.title}
                                  onChange={(e) =>
                                    handleChange(e, "projects", index, "title")
                                  }
                                  className={
                                    errors[`projects[${index}].title`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`projects[${index}].title`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`projects[${index}].title`]}
                                  </p>
                                )}
                                <Input
                                  placeholder="Project Link (e.g., GitHub, live demo)"
                                  value={proj.link}
                                  onChange={(e) =>
                                    handleChange(e, "projects", index, "link")
                                  }
                                  className={
                                    errors[`projects[${index}].link`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`projects[${index}].link`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`projects[${index}].link`]}
                                  </p>
                                )}
                                <div className="flex items-center gap-2">
                                  <Label htmlFor={`project-startDate-${index}`}>
                                    Start Date
                                  </Label>
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <Info className="w-4 h-4 text-gray-500" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      Use YYYY-MM-DD format
                                    </TooltipContent>
                                  </Tooltip>
                                </div>
                                <Input
                                  id={`project-startDate-${index}`}
                                  type="date"
                                  placeholder="Start Date"
                                  value={
                                    proj.startDate
                                      ? proj.startDate.split("T")[0]
                                      : ""
                                  }
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "projects",
                                      index,
                                      "startDate"
                                    )
                                  }
                                  className={
                                    errors[`projects[${index}].startDate`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`projects[${index}].startDate`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`projects[${index}].startDate`]}
                                  </p>
                                )}
                                <div className="flex items-center gap-2">
                                  <Label htmlFor={`project-endDate-${index}`}>
                                    End Date
                                  </Label>
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <Info className="w-4 h-4 text-gray-500" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      Use YYYY-MM-DD format or leave blank for
                                      ongoing
                                    </TooltipContent>
                                  </Tooltip>
                                </div>
                                <Input
                                  id={`project-endDate-${index}`}
                                  type="date"
                                  placeholder="End Date"
                                  value={
                                    proj.endDate
                                      ? proj.endDate.split("T")[0]
                                      : ""
                                  }
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "projects",
                                      index,
                                      "endDate"
                                    )
                                  }
                                  className={
                                    errors[`projects[${index}].endDate`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`projects[${index}].endDate`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`projects[${index}].endDate`]}
                                  </p>
                                )}
                                <Textarea
                                  placeholder="Description (e.g., Technologies used, impact)"
                                  value={proj.description}
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "projects",
                                      index,
                                      "description"
                                    )
                                  }
                                  rows={4}
                                  className={
                                    errors[`projects[${index}].description`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`projects[${index}].description`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`projects[${index}].description`]}
                                  </p>
                                )}
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => removeEntry("projects", index)}
                                >
                                  Remove
                                </Button>
                              </div>
                            ))}
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => addEntry("projects")}
                              className="w-full sm:w-auto"
                            >
                              Add Project
                            </Button>
                            <Button
                              className="w-full min-h-10 mt-4"
                              onClick={() => handleSectionSubmit("projects")}
                              disabled={isLoading}
                            >
                              {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                "Save Projects"
                              )}
                            </Button>
                          </div>
                        )}
                      {user.role === "jobseeker" &&
                        activeSection === "certifications" && (
                          <div>
                            <h3 className="text-lg font-semibold mb-4">
                              Certifications
                            </h3>
                            {formData.certifications.map((cert, index) => (
                              <div
                                key={index}
                                className="border p-4 rounded-md mb-4 space-y-2"
                              >
                                <Input
                                  placeholder="Certification Name"
                                  value={cert.name}
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "certifications",
                                      index,
                                      "name"
                                    )
                                  }
                                  className={
                                    errors[`certifications[${index}].name`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`certifications[${index}].name`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`certifications[${index}].name`]}
                                  </p>
                                )}
                                <Input
                                  placeholder="Issuer"
                                  value={cert.issuer}
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "certifications",
                                      index,
                                      "issuer"
                                    )
                                  }
                                  className={
                                    errors[`certifications[${index}].issuer`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[`certifications[${index}].issuer`] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors[`certifications[${index}].issuer`]}
                                  </p>
                                )}
                                <div className="flex items-center gap-2">
                                  <Label
                                    htmlFor={`certification-issueDate-${index}`}
                                  >
                                    Issue Date
                                  </Label>
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <Info className="w-4 h-4 text-gray-500" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      Use YYYY-MM-DD format
                                    </TooltipContent>
                                  </Tooltip>
                                </div>
                                <Input
                                  id={`certification-issueDate-${index}`}
                                  type="date"
                                  placeholder="Issue Date"
                                  value={
                                    cert.issueDate
                                      ? cert.issueDate.split("T")[0]
                                      : ""
                                  }
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "certifications",
                                      index,
                                      "issueDate"
                                    )
                                  }
                                  className={
                                    errors[`certifications[${index}].issueDate`]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[
                                  `certifications[${index}].issueDate`
                                ] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {
                                      errors[
                                        `certifications[${index}].issueDate`
                                      ]
                                    }
                                  </p>
                                )}
                                <Input
                                  placeholder="Credential ID"
                                  value={cert.credentialId}
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "certifications",
                                      index,
                                      "credentialId"
                                    )
                                  }
                                />
                                <Input
                                  placeholder="Credential URL"
                                  value={cert.credentialUrl}
                                  onChange={(e) =>
                                    handleChange(
                                      e,
                                      "certifications",
                                      index,
                                      "credentialUrl"
                                    )
                                  }
                                  className={
                                    errors[
                                      `certifications[${index}].credentialUrl`
                                    ]
                                      ? "border-red-500"
                                      : ""
                                  }
                                />
                                {errors[
                                  `certifications[${index}].credentialUrl`
                                ] && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {
                                      errors[
                                        `certifications[${index}].credentialUrl`
                                      ]
                                    }
                                  </p>
                                )}
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  onClick={() =>
                                    removeEntry("certifications", index)
                                  }
                                >
                                  Remove
                                </Button>
                              </div>
                            ))}
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => addEntry("certifications")}
                              className="w-full sm:w-auto"
                            >
                              Add Certification
                            </Button>
                            <Button
                              className="w-full min-h-10 mt-4"
                              onClick={() =>
                                handleSectionSubmit("certifications")
                              }
                              disabled={isLoading}
                            >
                              {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                "Save Certifications"
                              )}
                            </Button>
                          </div>
                        )}
                      {user.role === "employer" &&
                        activeSection === "company" && (
                          <div>
                            <h3 className="text-lg font-semibold mb-4">
                              Company Details
                            </h3>
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="description">
                                  Company Description
                                </Label>
                                <Textarea
                                  id="description"
                                  name="description"
                                  value={formData.description}
                                  onChange={handleChange}
                                  placeholder="Describe your company"
                                  rows={4}
                                  className={
                                    errors.description ? "border-red-500" : ""
                                  }
                                />
                                {errors.description && (
                                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" />
                                    {errors.description}
                                  </p>
                                )}
                              </div>
                              <div>
                                <Label htmlFor="industry">Industry</Label>
                                <Select
                                  onValueChange={(value) =>
                                    setFormData({
                                      ...formData,
                                      industry: value,
                                    })
                                  }
                                  defaultValue={formData.industry}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select industry" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="it-services">
                                      IT Services & Consulting
                                    </SelectItem>
                                    <SelectItem value="banking">
                                      Banking
                                    </SelectItem>
                                    <SelectItem value="software-product">
                                      Software Product
                                    </SelectItem>
                                    <SelectItem value="financial-services">
                                      Financial Services
                                    </SelectItem>
                                    <SelectItem value="analytics">
                                      Analytics
                                    </SelectItem>
                                    <SelectItem value="marketing">
                                      Marketing
                                    </SelectItem>
                                    <SelectItem value="hr">
                                      Human Resources
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label htmlFor="size">Company Size</Label>
                                <Select
                                  onValueChange={(value) =>
                                    setFormData({ ...formData, size: value })
                                  }
                                  defaultValue={formData.size}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select company size" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="1-10">
                                      1-10 employees
                                    </SelectItem>
                                    <SelectItem value="11-50">
                                      11-50 employees
                                    </SelectItem>
                                    <SelectItem value="51-200">
                                      51-200 employees
                                    </SelectItem>
                                    <SelectItem value="201-500">
                                      201-500 employees
                                    </SelectItem>
                                    <SelectItem value="501+">
                                      501+ employees
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label htmlFor="tags">Company Tags</Label>
                                <Select
                                  multiple
                                  value={formData.tags}
                                  onValueChange={(value) =>
                                    setFormData({ ...formData, tags: value })
                                  }
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select company tags" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="unicorn">
                                      Unicorn
                                    </SelectItem>
                                    <SelectItem value="mnc">MNC</SelectItem>
                                    <SelectItem value="startup">
                                      Startup
                                    </SelectItem>
                                    <SelectItem value="product-based">
                                      Product Based
                                    </SelectItem>
                                    <SelectItem value="internet">
                                      Internet
                                    </SelectItem>
                                    <SelectItem value="top">
                                      Top Companies
                                    </SelectItem>
                                    <SelectItem value="it">
                                      IT Companies
                                    </SelectItem>
                                    <SelectItem value="fintech">
                                      Fintech Companies
                                    </SelectItem>
                                    <SelectItem value="sponsored">
                                      Sponsored Companies
                                    </SelectItem>
                                    <SelectItem value="featured">
                                      Featured Companies
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <Button
                                className="w-full min-h-10 mt-4"
                                onClick={() => handleSectionSubmit("company")}
                                disabled={isLoading}
                              >
                                {isLoading ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  "Save Company Details"
                                )}
                              </Button>
                            </div>
                          </div>
                        )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
          {/* OTP Verification Dialog */}
          {otpType && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <Card className="w-full max-w-md p-6">
                <CardHeader>
                  <CardTitle>
                    Verify{" "}
                    {otpType?.charAt(0).toUpperCase() + otpType?.slice(1)}
                  </CardTitle>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Enter the OTP sent to your {otpType} (
                    {profile[otpType] || "N/A"}).
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="otp">OTP</Label>
                      <Input
                        id="otp"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="Enter OTP"
                        className={errors.otp ? "border-red-500" : ""}
                      />
                      {errors.otp && (
                        <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {errors.otp}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={handleVerifyOtp}
                        disabled={isVerifying || !otp}
                        className="flex-1 min-h-10"
                      >
                        {isVerifying ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          "Verify"
                        )}
                      </Button>
                      <Button
                        onClick={() => handleRequestOtp(otpType)}
                        disabled={isVerifying}
                        variant="outline"
                        className="flex-1 min-h-10"
                      >
                        Resend OTP
                      </Button>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full min-h-10"
                      onClick={() => setOtpType(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </motion.div>
      </div>
    </TooltipProvider>
  );
};

export default Profile;
