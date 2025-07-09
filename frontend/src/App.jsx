import AppRoutes from "./routes/AppRoutes";
import Header from "./components/common/Header";
import Footer from "./components/common/Footer";
import ScrollToTop from "./components/common/ScrollToTop";
import { AuthProvider } from "./contexts/AuthContext";

function App() {
  return (
    <AuthProvider>
      <ScrollToTop />
      <Header />
      <main className="min-h-screen">
        <AppRoutes />
      </main>
      <Footer />
    </AuthProvider>
  );
}

export default App;
