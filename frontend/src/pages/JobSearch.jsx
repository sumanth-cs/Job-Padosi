// // frontend/src/pages/JobSearch.jsx
// import { useEffect, useState } from "react";
// import { useSearchParams } from "react-router-dom";
// import { motion } from "framer-motion";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// import {
//   Pagination,
//   PaginationContent,
//   PaginationItem,
//   PaginationPrevious,
//   PaginationLink,
//   PaginationNext,
// } from "@/components/ui/pagination";
// import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
// import { X, Filter } from "lucide-react";
// import JobList from "@/components/jobseeker/JobList";
// import { useQuery } from "@tanstack/react-query";
// import { searchJobs } from "@/api/jobs";
// import { toast } from "@/components/ui/sonner";

// const filtersConfig = {
//   industry: [
//     { value: "it-non-it", label: "IT & Non-IT Sectors" },
//     { value: "retail-sales", label: "Retail & Sales" },
//     { value: "telecalling-bpo", label: "Telecalling & BPO" },
//     { value: "delivery-logistics", label: "Delivery & Logistics" },
//     { value: "hospitality-hotel", label: "Hospitality & Hotel" },
//     { value: "office-assistant", label: "Office Assistant Roles" },
//     { value: "house-help", label: "House Help & Domestic Workers" },
//     { value: "small-business", label: "Small Business Staffing" },
//     { value: "internships-entry", label: "Internships & Entry-level" },
//   ],
//   workMode: [
//     { value: "office", label: "Work from Office" },
//     { value: "hybrid", label: "Hybrid" },
//     { value: "remote", label: "Remote" },
//   ],
//   experience: [
//     { value: "any", label: "Any" },
//     { value: "0-2", label: "0-2 Years" },
//     { value: "2-5", label: "2-5 Years" },
//     { value: "5-10", label: "5-10 Years" },
//     { value: "10+", label: "10+ Years" },
//   ],
//   location: [
//     { value: "Bengaluru", label: "Bengaluru" },
//     { value: "Hyderabad", label: "Hyderabad" },
//     { value: "Pune", label: "Pune" },
//     { value: "Chennai", label: "Chennai" },
//     { value: "Delhi", label: "Delhi" },
//     { value: "Mumbai", label: "Mumbai" },
//   ],
//   salary: [
//     { value: "0-3", label: "0-3 Lakhs" },
//     { value: "3-6", label: "3-6 Lakhs" },
//     { value: "6-10", label: "6-10 Lakhs" },
//     { value: "10-15", label: "10-15 Lakhs" },
//     { value: "15+", label: "15+ Lakhs" },
//   ],
// };

// const JobSearch = () => {
//   const [searchParams, setSearchParams] = useSearchParams();
//   const [filters, setFilters] = useState({
//     query: searchParams.get("query") || "",
//     location: searchParams.get("location") || "",
//     jobType: searchParams.get("jobType") || "all",
//     industry: searchParams.get("industry")?.split(",").filter(Boolean) || [],
//     workMode: searchParams.get("workMode")?.split(",").filter(Boolean) || [],
//     experience: searchParams.get("experience")?.split(",").filter(Boolean) || [],
//     salary: searchParams.get("salary")?.split(",").filter(Boolean) || [],
//     page: parseInt(searchParams.get("page")) || 1,
//   });
//   const [showMore, setShowMore] = useState({});
//   const [isFilterOpen, setIsFilterOpen] = useState(false);

//   const selectedFilterCount = Object.keys(filtersConfig).reduce(
//     (count, key) =>
//       count + (Array.isArray(filters[key]) ? filters[key].length : 0),
//     0
//   );

//   const { data, isLoading, error } = useQuery({
//     queryKey: ["jobs", filters],
//     queryFn: () =>
//       searchJobs({
//         keywords: filters.query || undefined,
//         location: filters.location || undefined,
//         jobType: filters.jobType !== "all" ? filters.jobType : undefined,
//         industry: filters.industry.length > 0 ? filters.industry.join(",") : undefined,
//         workMode: filters.workMode.length > 0 ? filters.workMode.join(",") : undefined,
//         experience: filters.experience.length > 0 ? filters.experience.join(",") : undefined,
//         salary: filters.salary.length > 0 ? filters.salary.join(",") : undefined,
//         page: filters.page,
//         limit: 10,
//       }),
//     keepPreviousData: true,
//     retry: 1,
//     onError: (error) => {
//       console.error('Error fetching jobs:', error); // Debug: Log API errors
//       toast.error(error.message || "Failed to load jobs.");
//     },
//     onSuccess: (data) => {
//       ////console.log('Fetched jobs data:', data); // Debug: Log successful response
//     },
//   });

//   const handleSearch = (e) => {
//     e.preventDefault();
//     const params = new URLSearchParams();
//     if (filters.query) params.set("query", filters.query);
//     if (filters.location) params.set("location", filters.location);
//     if (filters.jobType !== "all") params.set("jobType", filters.jobType);
//     Object.keys(filtersConfig).forEach((key) => {
//       if (Array.isArray(filters[key]) && filters[key].length > 0) {
//         params.set(key, filters[key].join(","));
//       }
//     });
//     params.set("page", "1");
//     setSearchParams(params);
//     setFilters({ ...filters, page: 1 });
//     setIsFilterOpen(false);
//   };

//   const handleCheckboxChange = (type, value, checked) => {
//     setFilters((prev) => {
//       const updatedArray = checked
//         ? [...prev[type], value]
//         : prev[type].filter((item) => item !== value);
//       return { ...prev, [type]: updatedArray, page: 1 };
//     });
//   };

//   const toggleShowMore = (filter) => {
//     setShowMore((prev) => ({ ...prev, [filter]: !prev[filter] }));
//   };

//   const handleClearFilters = () => {
//     const defaultFilters = {
//       query: "",
//       location: "",
//       jobType: "all",
//       industry: [],
//       workMode: [],
//       experience: [],
//       salary: [],
//       page: 1,
//     };
//     setFilters(defaultFilters);
//     setShowMore({});
//     setSearchParams({});
//     setIsFilterOpen(false);
//   };

//   useEffect(() => {
//     if (error) {
//       console.error('UseQuery error:', error); // Debug: Log query error
//       toast.error(error.message || "Failed to load jobs.", {
//         action: { label: "Close", onClick: () => {} },
//       });
//     }
//   }, [error]);

//   const jobs = data?.jobs || [];
//   const totalPages = data?.totalPages || 1;

//   return (
//     <div className="container py-8 px-4 sm:px-6 lg:px-8">
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.5 }}
//         className="space-y-8"
//       >
//         <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
//           <CardHeader>
//             <CardTitle className="text-xl sm:text-2xl text-gray-900 dark:text-white">
//               Find Your Dream Job
//             </CardTitle>
//           </CardHeader>
//           <CardContent>
//             <form
//               onSubmit={handleSearch}
//               className="grid gap-4 grid-cols-1 sm:grid-cols-12"
//             >
//               <div className="sm:col-span-5">
//                 <Input
//                   placeholder="Job title, keywords, or company"
//                   value={filters.query}
//                   onChange={(e) =>
//                     setFilters({ ...filters, query: e.target.value })
//                   }
//                   className="rounded-lg border-gray-200 dark:border-gray-700"
//                 />
//               </div>
//               <div className="sm:col-span-4">
//                 <Input
//                   placeholder="Location (e.g., Delhi)"
//                   value={filters.location}
//                   onChange={(e) =>
//                     setFilters({ ...filters, location: e.target.value })
//                   }
//                   className="rounded-lg border-gray-200 dark:border-gray-700"
//                   list="location-suggestions"
//                 />
//                 <datalist id="location-suggestions">
//                   {filtersConfig.location.map((loc) => (
//                     <option key={loc.value} value={loc.value} />
//                   ))}
//                 </datalist>
//               </div>
//               <div className="sm:col-span-2">
//                 <Select
//                   value={filters.jobType}
//                   onValueChange={(value) =>
//                     setFilters({ ...filters, jobType: value })
//                   }
//                 >
//                   <SelectTrigger className="rounded-lg border-gray-200 dark:border-gray-700">
//                     <SelectValue placeholder="Job Type" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="all">All Types</SelectItem>
//                     <SelectItem value="full-time">Full-time</SelectItem>
//                     <SelectItem value="part-time">Part-time</SelectItem>
//                     <SelectItem value="internship">Internship</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>
//               <div className="sm:col-span-1">
//                 <Button
//                   type="submit"
//                   className="w-full bg-primary hover:bg-primary/90 text-white rounded-lg"
//                 >
//                   Search
//                 </Button>
//               </div>
//               <div className="sm:col-span-12 block lg:hidden">
//                 <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
//                   <DialogTrigger asChild>
//                     <Button
//                       variant="outline"
//                       size="sm"
//                       className="w-full border-primary text-primary hover:bg-primary hover:text-white relative"
//                     >
//                       <Filter className="h-4 w-4 mr-2" />
//                       Filters
//                       {selectedFilterCount > 0 && (
//                         <span className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
//                           {selectedFilterCount}
//                         </span>
//                       )}
//                     </Button>
//                   </DialogTrigger>
//                   <DialogContent className="sm:max-w-[425px] max-h-[80vh] p-0 bg-white dark:bg-gray-800 rounded-t-2xl bottom-0 translate-y-0 data-[state=open]:animate-slideUp data-[state=closed]:animate-slideDown">
//                     <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
//                       <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
//                         Filters
//                       </h2>
//                       <Button
//                         variant="ghost"
//                         size="sm"
//                         onClick={() => setIsFilterOpen(false)}
//                         className="text-gray-600 dark:text-gray-300 hover:text-primary"
//                       >
//                         <X className="h-5 w-5" />
//                       </Button>
//                     </div>
//                     <div className="p-4 overflow-y-auto max-h-[60vh]">
//                       <motion.div
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         transition={{ duration: 0.3 }}
//                         className="space-y-6"
//                       >
//                         {Object.keys(filtersConfig).map((key) => (
//                           <div key={key}>
//                             <h3 className="font-medium mb-2 text-gray-900 dark:text-white capitalize">
//                               {key}
//                             </h3>
//                             <motion.div
//                               initial={{ height: 0, opacity: 0 }}
//                               animate={{ height: "auto", opacity: 1 }}
//                               transition={{ duration: 0.2 }}
//                               className="space-y-2"
//                             >
//                               {(showMore[key]
//                                 ? filtersConfig[key]
//                                 : filtersConfig[key].slice(0, 4)
//                               ).map((option) => (
//                                 <div
//                                   key={option.value}
//                                   className="flex items-center gap-2"
//                                 >
//                                   <Checkbox
//                                     id={`${key}-${option.value}`}
//                                     checked={filters[key].includes(
//                                       option.value
//                                     )}
//                                     onCheckedChange={(checked) =>
//                                       handleCheckboxChange(
//                                         key,
//                                         option.value,
//                                         checked
//                                       )
//                                     }
//                                     className="h-5 w-5"
//                                   />
//                                   <label
//                                     htmlFor={`${key}-${option.value}`}
//                                     className="text-sm text-gray-600 dark:text-gray-300 flex-1"
//                                   >
//                                     {option.label}
//                                   </label>
//                                 </div>
//                               ))}
//                               {filtersConfig[key].length > 4 && (
//                                 <Button
//                                   variant="link"
//                                   size="sm"
//                                   onClick={() => toggleShowMore(key)}
//                                   className="text-primary pl-0"
//                                 >
//                                   {showMore[key] ? "View Less" : "View More"}
//                                 </Button>
//                               )}
//                             </motion.div>
//                           </div>
//                         ))}
//                       </motion.div>
//                     </div>
//                     <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 sticky bottom-0">
//                       <div className="flex gap-2">
//                         <Button
//                           onClick={handleClearFilters}
//                           className="w-full border-primary text-primary hover:bg-primary hover:text-white rounded-lg"
//                           variant="outline"
//                         >
//                           Clear Filters
//                         </Button>
//                         <Button
//                           onClick={handleSearch}
//                           className="w-full bg-primary hover:bg-primary/90 text-white rounded-lg"
//                         >
//                           Apply Filters{" "}
//                           {selectedFilterCount > 0 &&
//                             `(${selectedFilterCount})`}
//                         </Button>
//                       </div>
//                     </div>
//                   </DialogContent>
//                 </Dialog>
//               </div>
//             </form>
//           </CardContent>
//         </Card>
//         <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
//           <div className="hidden lg:block lg:col-span-1">
//             <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
//               <CardHeader className="flex flex-row items-center justify-between">
//                 <CardTitle className="text-lg sm:text-xl text-gray-900 dark:text-white">
//                   Filters
//                 </CardTitle>
//                 <Button
//                   variant="outline"
//                   size="sm"
//                   onClick={handleClearFilters}
//                   className="text-primary border-primary hover:bg-primary hover:text-white"
//                 >
//                   Clear Filters
//                 </Button>
//               </CardHeader>
//               <CardContent className="space-y-6">
//                 {Object.keys(filtersConfig).map((key) => (
//                   <div key={key}>
//                     <h3 className="font-medium mb-2 text-gray-900 dark:text-white capitalize">
//                       {key}
//                     </h3>
//                     <div className="space-y-2">
//                       {(showMore[key]
//                         ? filtersConfig[key]
//                         : filtersConfig[key].slice(0, 4)
//                       ).map((option) => (
//                         <div
//                           key={option.value}
//                           className="flex items-center gap-2"
//                         >
//                           <Checkbox
//                             id={`${key}-${option.value}`}
//                             checked={filters[key].includes(option.value)}
//                             onCheckedChange={(checked) =>
//                               handleCheckboxChange(key, option.value, checked)
//                             }
//                             className="h-5 w-5"
//                           />
//                           <label
//                             htmlFor={`${key}-${option.value}`}
//                             className="text-sm text-gray-600 dark:text-gray-300"
//                           >
//                             {option.label}
//                           </label>
//                         </div>
//                       ))}
//                       {filtersConfig[key].length > 4 && (
//                         <Button
//                           variant="link"
//                           size="sm"
//                           onClick={() => toggleShowMore(key)}
//                           className="text-primary pl-0"
//                         >
//                           {showMore[key] ? "View Less" : "View More"}
//                         </Button>
//                       )}
//                     </div>
//                   </div>
//                 ))}
//               </CardContent>
//             </Card>
//           </div>
//           <div className="lg:col-span-3">
//             {isLoading ? (
//               <div className="space-y-4 sm:space-y-6">
//                 {[...Array(5)].map((_, i) => (
//                   <div
//                     key={i}
//                     className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"
//                   />
//                 ))}
//               </div>
//             ) : jobs.length === 0 ? (
//               <div className="text-center py-12">
//                 <h3 className="text-xl font-medium text-gray-900 dark:text-white">
//                   No jobs found
//                 </h3>
//                 <p className="text-gray-600 dark:text-gray-300 mt-2">
//                   Try adjusting your search filters or clearing them to view all jobs.
//                 </p>
//                 <Button
//                   onClick={handleClearFilters}
//                   className="mt-4 bg-primary hover:bg-primary/90 text-white"
//                 >
//                   Clear Filters
//                 </Button>
//               </div>
//             ) : (
//               <>
//                 <JobList jobs={jobs} />
//                 {totalPages > 1 && (
//                   <Pagination className="mt-6">
//                     <PaginationContent>
//                       <PaginationItem>
//                         <PaginationPrevious
//                           href="#"
//                           onClick={(e) => {
//                             e.preventDefault();
//                             if (filters.page > 1) {
//                               setFilters({
//                                 ...filters,
//                                 page: filters.page - 1,
//                               });
//                             }
//                           }}
//                           disabled={filters.page === 1}
//                           className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary"
//                         />
//                       </PaginationItem>
//                       {[...Array(totalPages)].map((_, i) => (
//                         <PaginationItem key={i}>
//                           <PaginationLink
//                             href="#"
//                             onClick={(e) => {
//                               e.preventDefault();
//                               setFilters({ ...filters, page: i + 1 });
//                             }}
//                             isActive={filters.page === i + 1}
//                             className={`${
//                               filters.page === i + 1
//                                 ? "bg-primary text-white"
//                                 : "text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary"
//                             }`}
//                           >
//                             {i + 1}
//                           </PaginationLink>
//                         </PaginationItem>
//                       ))}
//                       <PaginationItem>
//                         <PaginationNext
//                           href="#"
//                           onClick={(e) => {
//                             e.preventDefault();
//                             if (filters.page < totalPages) {
//                               setFilters({
//                                 ...filters,
//                                 page: filters.page + 1,
//                               });
//                             }
//                           }}
//                           disabled={filters.page === totalPages}
//                           className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary"
//                         />
//                       </PaginationItem>
//                     </PaginationContent>
//                   </Pagination>
//                 )}
//               </>
//             )}
//           </div>
//         </div>
//       </motion.div>
//     </div>
//   );
// };

// export default JobSearch;

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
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
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationLink,
  PaginationNext,
} from "@/components/ui/pagination";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { X, Filter } from "lucide-react";
import JobList from "@/components/jobseeker/JobList";
import { useQuery } from "@tanstack/react-query";
import { searchJobs } from "@/api/jobs";
import { toast } from "@/components/ui/sonner";

const filtersConfig = {
  industry: [
    { value: "it-non-it", label: "IT & Non-IT Sectors" },
    { value: "retail-sales", label: "Retail & Sales" },
    { value: "telecalling-bpo", label: "Telecalling & BPO" },
    { value: "delivery-logistics", label: "Delivery & Logistics" },
    { value: "hospitality-hotel", label: "Hospitality & Hotel" },
    { value: "office-assistant", label: "Office Assistant Roles" },
    { value: "house-help", label: "House Help & Domestic Workers" },
    { value: "small-business", label: "Small Business Staffing" },
    { value: "internships-entry", label: "Internships & Entry-level" },
  ],
  workMode: [
    { value: "office", label: "Work from Office" },
    { value: "hybrid", label: "Hybrid" },
    { value: "remote", label: "Remote" },
  ],
  experienceLevel: [ // Updated to match backend enum
    { value: "entry", label: "Entry (0-2 Years)" },
    { value: "mid", label: "Mid (2-5 Years)" },
    { value: "senior", label: "Senior (5+ Years)" },
  ],
  location: [
    { value: "Bengaluru", label: "Bengaluru" },
    { value: "Hyderabad", label: "Hyderabad" },
    { value: "Pune", label: "Pune" },
    { value: "Chennai", label: "Chennai" },
    { value: "Delhi", label: "Delhi" },
    { value: "Mumbai", label: "Mumbai" },
  ],
  salary: [
    { value: "0-3", label: "0-3 Lakhs" },
    { value: "3-6", label: "3-6 Lakhs" },
    { value: "6-10", label: "6-10 Lakhs" },
    { value: "10-15", label: "10-15 Lakhs" },
    { value: "15+", label: "15+ Lakhs" },
  ],
};

const JobSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    query: searchParams.get("query") || "",
    location: searchParams.get("location") || "",
    jobType: searchParams.get("jobType") || "all",
    industry: searchParams.get("industry")?.split(",").filter(Boolean) || [],
    workMode: searchParams.get("workMode")?.split(",").filter(Boolean) || [],
    experienceLevel: searchParams.get("experienceLevel")?.split(",").filter(Boolean) || [], // Updated key
    salary: searchParams.get("salary")?.split(",").filter(Boolean) || [],
    page: parseInt(searchParams.get("page")) || 1,
  });
  const [showMore, setShowMore] = useState({});
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const selectedFilterCount = Object.keys(filtersConfig).reduce(
    (count, key) =>
      count + (Array.isArray(filters[key]) ? filters[key].length : 0),
    0
  );

  const { data, isLoading, error } = useQuery({
    queryKey: ["jobs", filters],
    queryFn: () =>
      searchJobs({
        keywords: filters.query || undefined,
        location: filters.location || undefined,
        jobType: filters.jobType !== "all" ? filters.jobType : undefined,
        industry: filters.industry.length > 0 ? filters.industry : undefined,
        workMode: filters.workMode.length > 0 ? filters.workMode : undefined,
        experienceLevel: filters.experienceLevel.length > 0 ? filters.experienceLevel : undefined, // Updated key
        salary: filters.salary.length > 0 ? filters.salary : undefined,
        page: filters.page,
        limit: 10,
      }),
    keepPreviousData: true,
    retry: 1,
    onError: (error) => {
      console.error('Error fetching jobs:', error); // Debug: Log API errors
      toast.error(error.message || "Failed to load jobs.");
    },
    onSuccess: (data) => {
      ////console.log('Fetched jobs data:', data); // Debug: Log successful response
    },
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (filters.query) params.set("query", filters.query);
    if (filters.location) params.set("location", filters.location);
    if (filters.jobType !== "all") params.set("jobType", filters.jobType);
    Object.keys(filtersConfig).forEach((key) => {
      if (Array.isArray(filters[key]) && filters[key].length > 0) {
        params.set(key, filters[key].join(","));
      }
    });
    params.set("page", "1");
    setSearchParams(params);
    setFilters({ ...filters, page: 1 });
    setIsFilterOpen(false);
  };

  const handleCheckboxChange = (type, value, checked) => {
    setFilters((prev) => {
      const updatedArray = checked
        ? [...prev[type], value]
        : prev[type].filter((item) => item !== value);
      return { ...prev, [type]: updatedArray, page: 1 };
    });
  };

  const toggleShowMore = (filter) => {
    setShowMore((prev) => ({ ...prev, [filter]: !prev[filter] }));
  };

  const handleClearFilters = () => {
    const defaultFilters = {
      query: "",
      location: "",
      jobType: "all",
      industry: [],
      workMode: [],
      experienceLevel: [], // Updated key
      salary: [],
      page: 1,
    };
    setFilters(defaultFilters);
    setShowMore({});
    setSearchParams({});
    setIsFilterOpen(false);
  };

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.query) params.set("query", filters.query);
    if (filters.location) params.set("location", filters.location);
    if (filters.jobType !== "all") params.set("jobType", filters.jobType);
    Object.keys(filtersConfig).forEach((key) => {
      if (Array.isArray(filters[key]) && filters[key].length > 0) {
        params.set(key, filters[key].join(","));
      }
    });
    params.set("page", filters.page.toString());
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const jobs = data?.jobs || [];
  const totalPages = data?.totalPages || 1;

  return (
    <div className="container py-8 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
          <CardHeader>
            <CardTitle className="text-xl sm:text-2xl text-gray-900 dark:text-white">
              Find Your Dream Job
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSearch}
              className="grid gap-4 grid-cols-1 sm:grid-cols-12"
            >
              <div className="sm:col-span-5">
                <Input
                  placeholder="Job title, keywords, or company"
                  value={filters.query}
                  onChange={(e) =>
                    setFilters({ ...filters, query: e.target.value })
                  }
                  className="rounded-lg border-gray-200 dark:border-gray-700"
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  placeholder="Location (e.g., Delhi)"
                  value={filters.location}
                  onChange={(e) =>
                    setFilters({ ...filters, location: e.target.value })
                  }
                  className="rounded-lg border-gray-200 dark:border-gray-700"
                  list="location-suggestions"
                />
                <datalist id="location-suggestions">
                  {filtersConfig.location.map((loc) => (
                    <option key={loc.value} value={loc.value} />
                  ))}
                </datalist>
              </div>
              <div className="sm:col-span-2">
                <Select
                  value={filters.jobType}
                  onValueChange={(value) =>
                    setFilters({ ...filters, jobType: value })
                  }
                >
                  <SelectTrigger className="rounded-lg border-gray-200 dark:border-gray-700">
                    <SelectValue placeholder="Job Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="internship">Internship</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:col-span-1">
                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-white rounded-lg"
                >
                  Search
                </Button>
              </div>
              <div className="sm:col-span-12 block lg:hidden">
                <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full border-primary text-primary hover:bg-primary hover:text-white relative"
                    >
                      <Filter className="h-4 w-4 mr-2" />
                      Filters
                      {selectedFilterCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                          {selectedFilterCount}
                        </span>
                      )}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px] max-h-[80vh] p-0 bg-white dark:bg-gray-800 rounded-t-2xl bottom-0 translate-y-0 data-[state=open]:animate-slideUp data-[state=closed]:animate-slideDown">
                    <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Filters
                      </h2>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsFilterOpen(false)}
                        className="text-gray-600 dark:text-gray-300 hover:text-primary"
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    </div>
                    <div className="p-4 overflow-y-auto max-h-[60vh]">
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-6"
                      >
                        {Object.keys(filtersConfig).map((key) => (
                          <div key={key}>
                            <h3 className="font-medium mb-2 text-gray-900 dark:text-white capitalize">
                              {key}
                            </h3>
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              transition={{ duration: 0.2 }}
                              className="space-y-2"
                            >
                              {(showMore[key]
                                ? filtersConfig[key]
                                : filtersConfig[key].slice(0, 4)
                              ).map((option) => (
                                <div
                                  key={option.value}
                                  className="flex items-center gap-2"
                                >
                                  <Checkbox
                                    id={`${key}-${option.value}`}
                                    checked={filters[key].includes(
                                      option.value
                                    )}
                                    onCheckedChange={(checked) =>
                                      handleCheckboxChange(
                                        key,
                                        option.value,
                                        checked
                                      )
                                    }
                                    className="h-5 w-5"
                                  />
                                  <label
                                    htmlFor={`${key}-${option.value}`}
                                    className="text-sm text-gray-600 dark:text-gray-300 flex-1"
                                  >
                                    {option.label}
                                  </label>
                                </div>
                              ))}
                              {filtersConfig[key].length > 4 && (
                                <Button
                                  variant="link"
                                  size="sm"
                                  onClick={() => toggleShowMore(key)}
                                  className="text-primary pl-0"
                                >
                                  {showMore[key] ? "View Less" : "View More"}
                                </Button>
                              )}
                            </motion.div>
                          </div>
                        ))}
                      </motion.div>
                    </div>
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 sticky bottom-0">
                      <div className="flex gap-2">
                        <Button
                          onClick={handleClearFilters}
                          className="w-full border-primary text-primary hover:bg-primary hover:text-white rounded-lg"
                          variant="outline"
                        >
                          Clear Filters
                        </Button>
                        <Button
                          onClick={handleSearch}
                          className="w-full bg-primary hover:bg-primary/90 text-white rounded-lg"
                        >
                          Apply Filters{" "}
                          {selectedFilterCount > 0 &&
                            `(${selectedFilterCount})`}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </form>
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
          <div className="hidden lg:block lg:col-span-1">
            <Card className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg sm:text-xl text-gray-900 dark:text-white">
                  Filters
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearFilters}
                  className="text-primary border-primary hover:bg-primary hover:text-white"
                >
                  Clear Filters
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                {Object.keys(filtersConfig).map((key) => (
                  <div key={key}>
                    <h3 className="font-medium mb-2 text-gray-900 dark:text-white capitalize">
                      {key}
                    </h3>
                    <div className="space-y-2">
                      {(showMore[key]
                        ? filtersConfig[key]
                        : filtersConfig[key].slice(0, 4)
                      ).map((option) => (
                        <div
                          key={option.value}
                          className="flex items-center gap-2"
                        >
                          <Checkbox
                            id={`${key}-${option.value}`}
                            checked={filters[key].includes(option.value)}
                            onCheckedChange={(checked) =>
                              handleCheckboxChange(key, option.value, checked)
                            }
                            className="h-5 w-5"
                          />
                          <label
                            htmlFor={`${key}-${option.value}`}
                            className="text-sm text-gray-600 dark:text-gray-300"
                          >
                            {option.label}
                          </label>
                        </div>
                      ))}
                      {filtersConfig[key].length > 4 && (
                        <Button
                          variant="link"
                          size="sm"
                          onClick={() => toggleShowMore(key)}
                          className="text-primary pl-0"
                        >
                          {showMore[key] ? "View Less" : "View More"}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="space-y-4 sm:space-y-6">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"
                  />
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-xl font-medium text-gray-900 dark:text-white">
                  No jobs found
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mt-2">
                  Try adjusting your search filters or clearing them to view all jobs.
                </p>
                <Button
                  onClick={handleClearFilters}
                  className="mt-4 bg-primary hover:bg-primary/90 text-white"
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <>
                <JobList jobs={jobs} totalPages={totalPages} currentPage={filters.page} onPageChange={(page) => setFilters({ ...filters, page })} />
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default JobSearch;