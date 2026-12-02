import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import MainLayout from '../layouts/MainLayout';
import DashboardLayout from '../layouts/DashboardLayout';

// Pages
import LandingPage from '../pages/LandingPage';
import DashboardPage from '../pages/DashboardPage';
import MedicinePage from '../pages/MedicinePage';
import ScannerPage from '../pages/ScannerPage';
import ReportsPage from '../pages/ReportsPage';
import EmergencyPage from '../pages/EmergencyPage';
import SettingsPage from '../pages/SettingsPage';
import AssistantPage from '../pages/AssistantPage';
import NotFoundPage from '../pages/NotFoundPage';
import LoginPage from '../pages/Login.jsx';
import RegisterPage from '../pages/Register.jsx';
import ForgotPasswordPage from '../pages/ForgotPassword.jsx';
import ProfilePage from '../pages/Profile.jsx';
import ProtectedRoute from '../components/common/ProtectedRoute';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes under MainLayout */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<LandingPage />} />
      </Route>

      {/* Application Workspace Routes under DashboardLayout (protected) */}
      <Route path="/app" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/app/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="medicine" element={<MedicinePage />} />
        <Route path="assistant" element={<AssistantPage />} />
        <Route path="scanner" element={<ScannerPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="emergency" element={<EmergencyPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Auth Pages */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Wildcard Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
