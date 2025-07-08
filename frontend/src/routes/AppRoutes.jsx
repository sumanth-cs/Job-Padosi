import { Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import Signup from '../pages/Signup';

// Route configuration for Job Padosi
function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<div>Welcome to Job Padosi</div>} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
    </Routes>
  );
}

export default AppRoutes;