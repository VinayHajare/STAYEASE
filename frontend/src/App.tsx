import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyDetailsPage } from './pages/PropertiesDetailsPage';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div className="p-8"><h1 className="text-2xl font-bold">Dashboard</h1></div>} />
          <Route path="/properties" element={<PropertiesPage />} />
          <Route path="/properties/:id" element={<PropertyDetailsPage />} />
          <Route path="/tenants" element={<div className="p-8"><h1 className="text-2xl font-bold">Tenants</h1></div>} />
          <Route path="/payments" element={<div className="p-8"><h1 className="text-2xl font-bold">Payments</h1></div>} />
          <Route path="/maintenance" element={<div className="p-8"><h1 className="text-2xl font-bold">Maintenance</h1></div>} />
        </Route>
        <Route path="/" element={<div className="p-8"><h1 className="text-2xl font-bold">Welcome to StayEase</h1><p className="mt-4">Rent and Tenant Management System</p></div>} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
