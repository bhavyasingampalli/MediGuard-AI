import React from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '../../hooks/useApp';

const ProtectedRoute = ({ children }) => {
  const { token, user, authStatus } = useApp();
  if (authStatus === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950" role="status">
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Checking your secure session...</p>
      </div>
    );
  }
  if (!token || !user || authStatus !== 'authenticated') {
    return <Navigate to="/login" replace state={{ reason: authStatus === 'error' ? 'offline' : undefined }} />;
  }
  return children;
};

export default ProtectedRoute;
