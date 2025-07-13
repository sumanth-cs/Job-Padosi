import AppRoutes from "./routes/AppRoutes";
import Header from "./components/common/Header";
import Footer from "./components/common/Footer";
import ScrollToTop from "./components/common/ScrollToTop";
import { AuthProvider } from "./contexts/AuthContext";
import ErrorBoundary from "./components/common/ErrorBoundary";

function App() {
  return (
    <AuthProvider>
      <ErrorBoundary>
        <ScrollToTop />
        <Header />
        <main className="min-h-screen">
          <AppRoutes />
        </main>
        <Footer />
      </ErrorBoundary>
    </AuthProvider>
  );
}

export default App;
