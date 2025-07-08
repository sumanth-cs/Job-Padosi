import { AuthProvider } from './contexts/AuthContext';
import AppRoutes from './routes/AppRoutes';

// Main app component with authentication context and routing
function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;