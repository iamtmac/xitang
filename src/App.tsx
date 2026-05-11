import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/context/AuthContext';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Assets } from './pages/Assets';
import { Projects } from './pages/Projects';
import { Investment, SupplyChain, Office } from './pages/Modules';
import { AIQuery } from './pages/AIQuery';
import { LoginPage } from './pages/LoginPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Simplified for functional verification as per user request
  return <Layout>{children}</Layout>;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/assets" element={<ProtectedRoute><Assets /></ProtectedRoute>} />
          <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
          <Route path="/investment" element={<ProtectedRoute><Investment /></ProtectedRoute>} />
          <Route path="/supply-chain" element={<ProtectedRoute><SupplyChain /></ProtectedRoute>} />
          <Route path="/office" element={<ProtectedRoute><Office /></ProtectedRoute>} />
          <Route path="/ai-query" element={<ProtectedRoute><AIQuery /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
