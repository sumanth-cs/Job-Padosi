import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/sonner";
import { createJob, updateJob, getJobById } from "@/api/jobs";
import { useAuth } from "@/hooks/useAuth";

const industries = [
  { value: "it-non-it", label: "IT & Non-IT Sectors" },
  { value: "retail-sales", label: "Retail & Sales" },
  { value: "telecalling-bpo", label: "Telecalling & BPO" },
  { value: "delivery-logistics", label: "Delivery & Logistics" },
  { value: "hospitality-hotel", label: "Hospitality & Hotel" },
  { value: "office-assistant", label: "Office Assistant Roles" },
  { value: "house-help", label: "House Help & Domestic Workers" },
  { value: "small-business", label: "Small Business Staffing" },
  { value: "internships-entry", label: "Internships & Entry-level" },
];
const workModes = [
  { value: "office", label: "Work from Office" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote", label: "Remote" },
];
const experienceLevels = [
  { value: "entry", label: "Entry Level" },
  { value: "mid", label: "Mid Level" },
  { value: "senior", label: "Senior Level" },
];

const JobPostForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user, token } = useAuth();
  const isEditMode = !!id;
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    salary: "",
    jobType: "full-time",
    workMode: [],
    industry: [],
    experienceLevel: [],
    skills: "",
    expiresAt: "",
  });
  const [errors, setErrors] = useState({});
  const fieldRefs = {
    title: useRef(null),
    description: useRef(null),
    location: useRef(null),
    salary: useRef(null),
    jobType: useRef(null),
    workMode: useRef(null),
    industry: useRef(null),
    experienceLevel: useRef(null),
    skills: useRef(null),
    expiresAt: useRef(null),
  };

  const { data: job, isLoading: isJobLoading } = useQuery({
    queryKey: ["job", id],
    queryFn: () => getJobById(id),
    enabled: isEditMode,
  });

  useEffect(() => {
    if (isEditMode && job) {
      setFormData({
        title: job.title || "",
        description: job.description || "",
        location: job.location || "",
        salary: job.salary ? job.salary.toString() : "",
        jobType: job.jobType || "full-time",
        workMode: job.workMode || [],
        industry: job.industry || [],
        experienceLevel: job.experienceLevel || [],
        skills: job.skills ? job.skills.join(", ") : "",
        expiresAt: job.expiresAt
          ? new Date(job.expiresAt).toISOString().split("T")[0]
          : "",
      });
    }
  }, [job, isEditMode]);

  // Add this useEffect to prevent scroll from changing number input values
  useEffect(() => {
    const handleWheel = (e) => {
      if (document.activeElement.type === "number") {
        document.activeElement.blur();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      window.removeEventListener("wheel", handleWheel);
    };
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Job title is required";
    if (!formData.description.trim())
      newErrors.description = "Description is required";
    if (!formData.location.trim()) newErrors.location = "Location is required";
    if (!formData.salary || parseFloat(formData.salary) <= 0)
      newErrors.salary = "Salary must be a positive number";
    if (!formData.workMode.length)
      newErrors.workMode = "At least one work mode is required";
    if (!formData.industry.length)
      newErrors.industry = "At least one industry is required";
    if (!formData.experienceLevel.length)
      newErrors.experienceLevel = "At least one experience level is required";
    if (!formData.skills.trim()) newErrors.skills = "Skills are required";
    if (!formData.expiresAt)
      newErrors.expiresAt = "Expiration date is required";
    else {
      const expiresAtDate = new Date(formData.expiresAt);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (expiresAtDate < today)
        newErrors.expiresAt = "Expiration date must be today or in the future";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const createMutation = useMutation({
    mutationFn: (data) => createJob(data, token),
    onSuccess: () => {
      toast.success("Job posted successfully");
      navigate("/employer/dashboard");
    },
    onError: (error) => {
      console.error("Create job error:", error);
      toast.error("Failed to post job", {
        description:
          error.response?.data?.message ||
          "Please check your input and try again.",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data) => updateJob(id, data, token),
    onSuccess: () => {
      toast.success("Job updated successfully");
      navigate("/employer/dashboard");
    },
    onError: (error) => {
      console.error("Update job error:", error);
      toast.error("Failed to update job", {
        description:
          error.response?.data?.message ||
          "Please check your input and try again.",
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) {
      const firstErrorField = Object.keys(errors)[0];
      fieldRefs[firstErrorField]?.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      toast.error("Please fix the following errors:", {
        description: Object.values(errors).join(", "),
      });
      return;
    }
    const payload = {
      ...formData,
      salary: parseFloat(formData.salary) || 0,
      skills: formData.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    if (isEditMode) {
      updateMutation.mutate(payload);
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleCheckboxChange = (type, value, checked) => {
    setFormData((prev) => {
      const updatedArray = checked
        ? [...prev[type], value]
        : prev[type].filter((item) => item !== value);
      return { ...prev, [type]: updatedArray };
    });
  };

  if (!user || user.role !== "employer") {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-600 dark:text-gray-300">
        Unauthorized: Only employers can post jobs.
      </div>
    );
  }

  if (isEditMode && isJobLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-primary text-lg font-medium">
        Loading...
      </div>
    );
  }

  return (
    <div className="container p-4">
      <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-900 dark:text-white">
            {isEditMode ? "Edit Job Posting" : "Post a New Job"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="title" className="text-gray-900 dark:text-white">
                Job Title
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Enter job title"
                className={`mt-1 rounded-lg border-gray-200 dark:border-gray-700 ${
                  errors.title ? "border-red-500" : ""
                }`}
                required
                ref={fieldRefs.title}
              />
              {errors.title && (
                <p className="text-red-500 text-sm mt-1">{errors.title}</p>
              )}
            </div>
            <div>
              <Label
                htmlFor="description"
                className="text-gray-900 dark:text-white"
              >
                Description
              </Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Enter job description"
                className={`mt-1 rounded-lg border-gray-200 dark:border-gray-700 ${
                  errors.description ? "border-red-500" : ""
                }`}
                required
                ref={fieldRefs.description}
              />
              {errors.description && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.description}
                </p>
              )}
            </div>
            <div>
              <Label
                htmlFor="location"
                className="text-gray-900 dark:text-white"
              >
                Location
              </Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                placeholder="Enter location (e.g., Bengaluru)"
                className={`mt-1 rounded-lg border-gray-200 dark:border-gray-700 ${
                  errors.location ? "border-red-500" : ""
                }`}
                required
                ref={fieldRefs.location}
              />
              {errors.location && (
                <p className="text-red-500 text-sm mt-1">{errors.location}</p>
              )}
            </div>
            <div>
              <Label htmlFor="salary" className="text-gray-900 dark:text-white">
                Salary (in Lakhs)
              </Label>
              <Input
                id="salary"
                type="number"
                value={formData.salary}
                onChange={(e) =>
                  setFormData({ ...formData, salary: e.target.value })
                }
                placeholder="Enter salary in lakhs (e.g., 5, 10)"
                className={`mt-1 rounded-lg border-gray-200 dark:border-gray-700 ${
                  errors.salary ? "border-red-500" : ""
                }`}
                style={{
                  MozAppearance: "textfield",
                  WebkitAppearance: "none",
                  margin: 0,
                }}
                required
                ref={fieldRefs.salary}
              />
              {errors.salary && (
                <p className="text-red-500 text-sm mt-1">{errors.salary}</p>
              )}
            </div>
            <div>
              <Label
                htmlFor="jobType"
                className="text-gray-900 dark:text-white"
              >
                Job Type
              </Label>
              <Select
                value={formData.jobType}
                onValueChange={(value) =>
                  setFormData({ ...formData, jobType: value })
                }
                ref={fieldRefs.jobType}
              >
                <SelectTrigger
                  className={`mt-1 rounded-lg border-gray-200 dark:border-gray-700 ${
                    errors.jobType ? "border-red-500" : ""
                  }`}
                >
                  <SelectValue placeholder="Select job type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                  <SelectItem value="internship">Internship</SelectItem>
                </SelectContent>
              </Select>
              {errors.jobType && (
                <p className="text-red-500 text-sm mt-1">{errors.jobType}</p>
              )}
            </div>
            <div ref={fieldRefs.workMode}>
              <Label className="text-gray-900 dark:text-white">Work Mode</Label>
              <div className="mt-2 space-y-2">
                {workModes.map((mode) => (
                  <div key={mode.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`workMode-${mode.value}`}
                      checked={formData.workMode.includes(mode.value)}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange("workMode", mode.value, checked)
                      }
                    />
                    <Label
                      htmlFor={`workMode-${mode.value}`}
                      className="text-gray-600 dark:text-gray-300"
                    >
                      {mode.label}
                    </Label>
                  </div>
                ))}
              </div>
              {errors.workMode && (
                <p className="text-red-500 text-sm mt-1">{errors.workMode}</p>
              )}
            </div>
            <div ref={fieldRefs.industry}>
              <Label className="text-gray-900 dark:text-white">Industry</Label>
              <div className="mt-2 space-y-2">
                {industries.map((industry) => (
                  <div key={industry.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`industry-${industry.value}`}
                      checked={formData.industry.includes(industry.value)}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange(
                          "industry",
                          industry.value,
                          checked
                        )
                      }
                    />
                    <Label
                      htmlFor={`industry-${industry.value}`}
                      className="text-gray-600 dark:text-gray-300"
                    >
                      {industry.label}
                    </Label>
                  </div>
                ))}
              </div>
              {errors.industry && (
                <p className="text-red-500 text-sm mt-1">{errors.industry}</p>
              )}
            </div>
            <div ref={fieldRefs.experienceLevel}>
              <Label className="text-gray-900 dark:text-white">
                Experience Level
              </Label>
              <div className="mt-2 space-y-2">
                {experienceLevels.map((level) => (
                  <div key={level.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`experienceLevel-${level.value}`}
                      checked={formData.experienceLevel.includes(level.value)}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange(
                          "experienceLevel",
                          level.value,
                          checked
                        )
                      }
                    />
                    <Label
                      htmlFor={`experienceLevel-${level.value}`}
                      className="text-gray-600 dark:text-gray-300"
                    >
                      {level.label}
                    </Label>
                  </div>
                ))}
              </div>
              {errors.experienceLevel && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.experienceLevel}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="skills" className="text-gray-900 dark:text-white">
                Skills (comma-separated)
              </Label>
              <Input
                id="skills"
                value={formData.skills}
                onChange={(e) =>
                  setFormData({ ...formData, skills: e.target.value })
                }
                placeholder="Enter skills (e.g., JavaScript, Python)"
                className={`mt-1 rounded-lg border-gray-200 dark:border-gray-700 ${
                  errors.skills ? "border-red-500" : ""
                }`}
                required
                ref={fieldRefs.skills}
              />
              {errors.skills && (
                <p className="text-red-500 text-sm mt-1">{errors.skills}</p>
              )}
            </div>
            <div>
              <Label
                htmlFor="expiresAt"
                className="text-gray-900 dark:text-white"
              >
                Expiration Date
              </Label>
              <Input
                id="expiresAt"
                type="date"
                value={formData.expiresAt}
                onChange={(e) =>
                  setFormData({ ...formData, expiresAt: e.target.value })
                }
                className={`mt-1 rounded-lg border-gray-200 dark:border-gray-700 ${
                  errors.expiresAt ? "border-red-500" : ""
                }`}
                required
                ref={fieldRefs.expiresAt}
              />
              {errors.expiresAt && (
                <p className="text-red-500 text-sm mt-1">{errors.expiresAt}</p>
              )}
            </div>
            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/employer/dashboard")}
                className="rounded-lg border-gray-200 dark:border-gray-700"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-primary hover:bg-primary/90 text-white rounded-lg"
                disabled={createMutation.isLoading || updateMutation.isLoading}
              >
                {isEditMode ? "Update Job" : "Post Job"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default JobPostForm;
