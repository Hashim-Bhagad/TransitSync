import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import Landing from './pages/Landing';
import DriverLogin from './pages/driver/DriverLogin';
import UserLogin from './pages/user/UserLogin';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import DriverDashboard from './pages/driver/DriverDashboard';
import UserDashboard from './pages/user/UserDashboard';
import RouteSearch from './pages/user/RouteSearch';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/driver-login" element={<DriverLogin />} />
      <Route path="/user-login" element={<UserLogin />} />
      <Route path="/admin-login" element={<AdminLogin />} />
      
      <Route path="/driver" element={
        <ProtectedRoute allowedRole="driver">
          <DriverDashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/user" element={
        <ProtectedRoute allowedRole="user">
          <UserDashboard />
        </ProtectedRoute>
      } />

      <Route path="/user/schedule" element={
        <ProtectedRoute allowedRole="user">
          <RouteSearch />
        </ProtectedRoute>
      } />

      <Route path="/admin" element={
        <ProtectedRoute allowedRole="admin">
          <AdminDashboard />
        </ProtectedRoute>
      } />
    </Routes>
  );
}

export default App;
