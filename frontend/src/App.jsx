// import { GoogleOAuthProvider } from "@react-oauth/google";
import { Toaster } from "@/components/ui/sonner";
import AppRoutes from "@/routes/AppRoutes";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ScrollToTop from "@/components/common/ScrollToTop";
import { AuthProvider } from "@/contexts/AuthContext";
import ErrorBoundary from "@/components/common/ErrorBoundary";
// import WhatsAppChat from "./components/common/WhatsappChat";
import SocialMediaWidget from "./components/common/SocialMediaWidget";
import { WebsiteSettingsProvider } from '@/contexts/WebsiteSettingsContext';

function App() {
  return (
    // <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
    <AuthProvider>
      <WebsiteSettingsProvider>
        <ErrorBoundary>
          {/* <WhatsAppChat /> */}
          <SocialMediaWidget />
          <ScrollToTop />
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1">
              <AppRoutes />
            </main>
            <Footer />
          </div>
          <Toaster position="top-right" richColors />
        </ErrorBoundary>
      </WebsiteSettingsProvider>
    </AuthProvider>
    // </GoogleOAuthProvider>
  );
}

export default App;
