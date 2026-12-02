import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import Button from '../components/common/Button';

const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 space-y-6">
      <div className="p-4 bg-rose-500/10 rounded-full text-rose-500">
        <AlertCircle className="w-12 h-12" />
      </div>
      
      <div className="space-y-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">404 — Page Not Found</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          The health directory you are trying to view does not exist or has been relocated by administrators.
        </p>
      </div>

      <Link to="/app/dashboard">
        <Button variant="primary" icon={ArrowLeft}>
          Return to Dashboard
        </Button>
      </Link>
    </div>
  );
};

export default NotFoundPage;
