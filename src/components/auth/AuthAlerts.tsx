import React from 'react';
import { AlertCircle } from 'lucide-react';

interface AuthAlertsProps {
  error?: string;
  success?: string;
}

const AuthAlerts: React.FC<AuthAlertsProps> = ({ error, success }) => {
  if (!error && !success) return null;

  return (
    <>
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-md p-4 flex items-start">
          <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 rounded-md p-4 flex items-start">
          <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
          <span>{success}</span>
        </div>
      )}
    </>
  );
};

export default AuthAlerts;