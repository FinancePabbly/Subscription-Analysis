import React from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Subscribers from './components/Subscribers';
import Plans from './components/Plans';
import BillingIntegration from './components/BillingIntegration';
import TestDashboard from './components/TestDashboard';
import Login from './components/Login';
import Signup from './components/Signup';
import ForgotPassword from './components/ForgotPassword';
import { AuthProvider } from './context/AuthContext';

// Layout for Authenticated Routes
const PrivateLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-600 selection:bg-indigo-100 selection:text-indigo-700">
      <Sidebar />
      <main className="pl-72 transition-all duration-300 ease-in-out">
        <div className="max-w-[1600px] mx-auto p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected Routes */}
        <Route element={<PrivateLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/subscribers" element={<Subscribers />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/integration" element={<BillingIntegration />} />
          <Route path="/diagnostics" element={<TestDashboard />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
};

export default App;