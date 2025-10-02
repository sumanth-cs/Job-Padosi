import { Link, NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import {
  Menu,
  X,
  Home,
  Briefcase,
  FileText,
  User,
  LogOut,
  MessageSquare,
  Building,
  ChevronDown,
  Info,
  Mail,
  Phone,
  BarChart3,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { getConversations } from "@/api/messages";
import logo from "@/assets/logo-JP.png";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import {
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin,
  FaYoutube,
} from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { useWebsiteSettings } from "@/contexts/WebsiteSettingsContext";

const navLinks = {
  public: [
    { to: "/", label: "Home", icon: Home },
    {
      to: "/jobs",
      label: "Jobs",
      icon: Briefcase,
      dropdown: [
        {
          label: "Popular Categories",
          items: [
            { to: "/jobs?department=it-security", label: "IT Jobs" },
            { to: "/jobs?department=sales", label: "Sales Jobs" },
            { to: "/jobs?department=marketing", label: "Marketing Jobs" },
            { to: "/jobs?department=data-science", label: "Data Science Jobs" },
            { to: "/jobs?department=hr", label: "HR Jobs" },
            {
              to: "/jobs?department=engineering-software",
              label: "Engineering Jobs",
            },
          ],
        },
        {
          label: "Jobs in Demand",
          items: [
            { to: "/jobs?experienceLevels=entry", label: "Fresher Jobs" },
            {
              to: "/jobs?companyType=foreign-mnc,indian-mnc",
              label: "MNC Jobs",
            },
            { to: "/jobs?workMode=remote", label: "Remote Jobs" },
            { to: "/jobs?workMode=temp-wfh", label: "Work from Home Jobs" },
            { to: "/jobs?jobTypes=contract", label: "Walk-in Jobs" },
            { to: "/jobs?jobTypes=part-time", label: "Part-time Jobs" },
          ],
        },
        {
          label: "Jobs by Location",
          items: [
            { to: "/jobs?location=Delhi", label: "Jobs in Delhi" },
            { to: "/jobs?location=Mumbai", label: "Jobs in Mumbai" },
            { to: "/jobs?location=Bangalore", label: "Jobs in Bangalore" },
            { to: "/jobs?location=Hyderabad", label: "Jobs in Hyderabad" },
            { to: "/jobs?location=Chennai", label: "Jobs in Chennai" },
            { to: "/jobs?location=Pune", label: "Jobs in Pune" },
          ],
        },
      ],
    },
    {
      to: "/companies",
      label: "Companies",
      icon: Building,
      dropdown: [
        {
          label: "Explore Categories",
          items: [
            { to: "/companies?tags=unicorn", label: "Unicorn" },
            { to: "/companies?tags=mnc", label: "MNC" },
            { to: "/companies?tags=startup", label: "Startup" },
            { to: "/companies?tags=product-based", label: "Product Based" },
            { to: "/companies?tags=internet", label: "Internet" },
          ],
        },
        {
          label: "Explore Collections",
          items: [
            { to: "/companies?tags=top", label: "Top Companies" },
            { to: "/companies?tags=it", label: "IT Companies" },
            { to: "/companies?tags=fintech", label: "Fintech Companies" },
            { to: "/companies?tags=sponsored", label: "Sponsored Companies" },
            { to: "/companies?tags=featured", label: "Featured Companies" },
          ],
        },
      ],
    },
    {
      to: "/services",
      label: "Services",
      icon: FileText,
      dropdown: [
        {
          label: "Career Services",
          items: [
            { to: "/services/resume-maker", label: "Resume Maker" },
            { to: "/services/training", label: "Training" },
            { to: "/services/interview-preparation", label: "Interview Preparation" },
            { to: "/services/internship", label: "Internship" },
          ],
        },
      ],
    },
  ],
  jobseeker: [
    { to: "/profile", label: "Profile", icon: User },
    { to: "/applications", label: "Applications", icon: FileText },
    { to: "/messages", label: "Messages", icon: MessageSquare },
  ],
  employer: [
    { to: "/post-job", label: "Post Job", icon: FileText },
    { to: "/applications", label: "Applications", icon: FileText },
    { to: "/messages", label: "Messages", icon: MessageSquare },
    { to: "/employer/dashboard", label: "Dashboard", icon: BarChart3 },
  ],
  admin: [{ to: "/admin", label: "Dashboard", icon: Home }],
};

export default function Header() {
  const { user, logout, token } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const { settings, loading } = useWebsiteSettings();

  const toggleDropdown = (label) => {
    setOpenDropdown(openDropdown === label ? null : label);
  };

  useEffect(() => {
    if (user && token) {
      const fetchUnreadCount = async () => {
        try {
          const response = await getConversations(token);
          const totalUnread = response.conversations.reduce(
            (sum, conv) => sum + (conv.unreadCount || 0),
            0
          );
          setUnreadCount(totalUnread);
        } catch (error) {
          console.error("Error fetching unread messages:", error);
        }
      };
      fetchUnreadCount();
    }
  }, [user, token]);

  // const settings = {
  //   contactEmail: "info@jobpadosi.com",
  //   contactPhone: "+91 123 456 7890",
  //   socialMedia: {
  //     facebook: "https://facebook.com/jobpadosi",
  //     twitter: "https://twitter.com/jobpadosi",
  //     instagram: "https://instagram.com/jobpadosi",
  //     linkedin: "https://linkedin.com/company/jobpadosi",
  //     youtube: "https://youtube.com/channel/jobpadosi",
  //   },
  // };

  return (
    <>
      <div className="bg-primary/95 text-white py-2 px-4 z-50">
        <div className="container mx-auto flex justify-between items-center flex-wrap">
          {!loading && settings?.headerSettings?.showContactInfo && (
            <div className="hidden sm:flex items-center gap-2 text-sm">
              <MdEmail className="w-5 h-5 hover:scale-110 transition-all duration-300" />
              <span>{settings.contactEmail}</span>
              <span className="mx-2 hidden sm:inline">||</span>
              <Phone className="w-4 h-4 hover:scale-110 transition-all duration-300" />
              <span>{settings.contactPhone}</span>
            </div>
          )}
          {!loading && settings?.headerSettings?.showSocialMedia && (
            <div className="flex items-center gap-3">
              {settings.socialMedia.facebook && (
                <a
                  href={settings.socialMedia.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#3b5998] hover:scale-110 transition-all duration-300"
                >
                  <FaFacebook className="w-5 h-5" />
                </a>
              )}
              {settings.socialMedia.twitter && (
                <a
                  href={settings.socialMedia.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1da1f2] hover:scale-110 transition-all duration-300"
                >
                  <FaTwitter className="w-5 h-5" />
                </a>
              )}

              {settings.socialMedia.instagram && (
                <a
                  href={settings.socialMedia.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#c32aa3] hover:scale-110 transition-all duration-300"
                >
                  <FaInstagram className="w-5 h-5" />
                </a>
              )}
              {settings.socialMedia.linkedin && (
                <a
                  href={settings.socialMedia.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0077b5] hover:scale-110 transition-all duration-300"
                >
                  <FaLinkedin className="w-5 h-5" />
                </a>
              )}
              {settings.socialMedia.youtube && (
                <a
                  href={settings.socialMedia.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#ff0000] hover:scale-110 transition-all duration-300"
                >
                  <FaYoutube className="w-5 h-5" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="hidden md:flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-2 font-bold text-xl">
              <img
                src={logo}
                alt="Job Padosi Logo"
                className="h-12 w-auto sm:h-16"
              />
              <span className="text-primary">JOB</span>
              <span className="text-foreground">PADOSI</span>
            </Link>
            <nav className="flex items-center gap-2 lg:gap-5">
              {navLinks.public.map((link) => (
                <div key={link.to} className="relative">
                  {link.dropdown ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary"
                        >
                          {link.label}
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-64 bg-background shadow-lg rounded-lg">
                        {link.dropdown.map((group, idx) => (
                          <div key={idx} className="py-2">
                            {group.label && (
                              <h4 className="px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                {group.label}
                              </h4>
                            )}
                            {group.items?.map((item) => (
                              <DropdownMenuItem key={item.to} asChild>
                                <Link
                                  to={item.to}
                                  className="text-sm hover:bg-accent rounded-md px-3 py-2"
                                >
                                  {item.label}
                                </Link>
                              </DropdownMenuItem>
                            ))}
                            {group.to && (
                              <DropdownMenuItem asChild>
                                <Link
                                  to={group.to}
                                  className="text-sm hover:bg-accent rounded-md px-3 py-2"
                                >
                                  {group.label}
                                </Link>
                              </DropdownMenuItem>
                            )}
                          </div>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <NavLink
                      to={link.to}
                      className={({ isActive }) =>
                        `text-sm font-medium transition-colors hover:text-primary ${
                          isActive
                            ? "text-primary font-semibold"
                            : "text-muted-foreground"
                        }`
                      }
                    >
                      {link.label}
                    </NavLink>
                  )}
                </div>
              ))}
              {user &&
                navLinks[user.role]?.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      `text-sm font-medium transition-colors hover:text-primary relative ${
                        isActive
                          ? "text-primary font-semibold"
                          : "text-muted-foreground"
                      }`
                    }
                  >
                    <div className="flex items-center gap-1">
                      {link.label}
                      {link.label === "Messages" && unreadCount > 0 && (
                        <Badge
                          variant="destructive"
                          className="absolute -top-2 -right-2 text-xs"
                        >
                          {unreadCount}
                        </Badge>
                      )}
                    </div>
                  </NavLink>
                ))}
            </nav>
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <Button variant="outline" size="sm" onClick={logout}>
                    Logout
                  </Button>
                  <Link to="/profile">
                    <Avatar className="h-8 w-8 sm:h-9 sm:w-9">
                      <AvatarImage
                        src={user.profilePhotoUrl || user.companyLogoUrl}
                      />
                      <AvatarFallback className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                        {user.name?.charAt(0).toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                </>
              ) : (
                <>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/login">Login</Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/signup">Sign Up</Link>
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="flex md:hidden h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-2 font-bold text-xl">
              <img src={logo} alt="Job Padosi Logo" className="h-12 w-auto" />
              <span className="text-primary">JOB</span>
              <span className="text-foreground">PADOSI</span>
            </Link>
            <div className="flex items-center gap-1">
              {user && (
                <Link to="/profile" className="mr-2">
                  <Avatar className="h-8 w-8 sm:h-9 sm:w-9">
                    <AvatarImage
                      src={user.profilePhotoUrl || user.companyLogoUrl}
                    />
                    <AvatarFallback className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                      {user.name?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Link>
              )}
              {!user && (
                <>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/login">Login</Link>
                  </Button>
                  <Button asChild variant="default" size="sm">
                    <Link to="/signup">Signup</Link>
                  </Button>
                </>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileSidebarOpen(true)}
                className="h-10 w-10"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", ease: "easeInOut", duration: 0.3 }}
              className="fixed top-0 left-0 h-full w-80 bg-background z-50 shadow-xl"
            >
              <div className="flex flex-col h-full p-4">
                <div className="flex justify-between items-center mb-6 p-2">
                  <Link
                    to="/"
                    className="flex items-center gap-2 font-bold text-xl"
                    onClick={() => setMobileSidebarOpen(false)}
                  >
                    <span className="text-primary">JOB</span>
                    <span className="text-foreground">PADOSI</span>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setMobileSidebarOpen(false)}
                    className="h-9 w-9"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <nav className="flex-1 space-y-2 overflow-y-auto">
                  {navLinks.public.map(
                    ({ to, label, icon: Icon, dropdown }) => (
                      <div key={to}>
                        {dropdown ? (
                          <>
                            <div
                              className="flex items-center justify-between px-3 py-3 rounded-lg text-base font-medium hover:bg-accent cursor-pointer"
                              onClick={() => toggleDropdown(label)}
                            >
                              <div className="flex items-center gap-3">
                                <Icon className="h-5 w-5" />
                                {label}
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 transition-transform ${
                                  openDropdown === label ? "rotate-180" : ""
                                }`}
                              />
                            </div>
                            {openDropdown === label && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="pl-8 space-y-1"
                              >
                                {dropdown.map((group, idx) => (
                                  <div key={idx} className="py-2">
                                    {group.label && (
                                      <h4 className="px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                        {group.label}
                                      </h4>
                                    )}
                                    {group.items?.map((item) => (
                                      <NavLink
                                        key={item.to}
                                        to={item.to}
                                        className={({ isActive }) =>
                                          `block px-3 py-2 text-sm hover:bg-accent rounded-md ${
                                            isActive
                                              ? "text-primary font-medium"
                                              : "text-foreground"
                                          }`
                                        }
                                        onClick={() =>
                                          setMobileSidebarOpen(false)
                                        }
                                      >
                                        {item.label}
                                      </NavLink>
                                    ))}
                                    {group.to && (
                                      <NavLink
                                        to={group.to}
                                        className={({ isActive }) =>
                                          `block px-3 py-2 text-sm hover:bg-accent rounded-md ${
                                            isActive
                                              ? "text-primary font-medium"
                                              : "text-foreground"
                                          }`
                                        }
                                        onClick={() =>
                                          setMobileSidebarOpen(false)
                                        }
                                      >
                                        {group.label}
                                      </NavLink>
                                    )}
                                  </div>
                                ))}
                              </motion.div>
                            )}
                          </>
                        ) : (
                          <NavLink
                            to={to}
                            className={({ isActive }) =>
                              `flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium hover:bg-accent ${
                                isActive
                                  ? "text-primary bg-accent"
                                  : "text-foreground"
                              }`
                            }
                            onClick={() => setMobileSidebarOpen(false)}
                          >
                            <Icon className="h-5 w-5" />
                            {label}
                          </NavLink>
                        )}
                      </div>
                    )
                  )}
                  {user &&
                    navLinks[user.role]?.map(({ to, label, icon: Icon }) => (
                      <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium hover:bg-accent relative ${
                            isActive
                              ? "text-primary bg-accent"
                              : "text-foreground"
                          }`
                        }
                        onClick={() => setMobileSidebarOpen(false)}
                      >
                        <Icon className="h-5 w-5" />
                        {label}
                        {label === "Messages" && unreadCount > 0 && (
                          <Badge
                            variant="destructive"
                            className="absolute top-2 right-2 text-xs"
                          >
                            {unreadCount}
                          </Badge>
                        )}
                      </NavLink>
                    ))}
                  <div className="pt-4">
                    {user ? (
                      <Button
                        variant="outline"
                        className="w-full flex items-center gap-3"
                        onClick={() => {
                          logout();
                          setMobileSidebarOpen(false);
                        }}
                      >
                        <LogOut className="h-5 w-5" />
                        Logout
                      </Button>
                    ) : (
                      <>
                        <Button
                          asChild
                          variant="outline"
                          className="w-full mb-2"
                        >
                          <Link
                            to="/login"
                            onClick={() => setMobileSidebarOpen(false)}
                          >
                            Login
                          </Link>
                        </Button>
                        <Button asChild variant="default" className="w-full">
                          <Link
                            to="/signup"
                            onClick={() => setMobileSidebarOpen(false)}
                          >
                            Sign Up
                          </Link>
                        </Button>
                      </>
                    )}
                  </div>
                </nav>
                <div className="border-t pt-4 p-4 text-sm text-muted-foreground">
                  <p>© {new Date().getFullYear()} Job Padosi</p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
