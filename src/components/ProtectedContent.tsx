import React from 'react';
import { Shield, Mail } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { sendVerificationOtp } from '../lib/auth';
import Button from './Button';

interface ProtectedContentProps {
  children: React.ReactNode;
  requireEmailVerification?: boolean;
}

const ProtectedContent: React.FC<ProtectedContentProps> = ({ 
  children, 
  requireEmailVerification = true 
}) => {
  const { user, loading, initialized } = useAuth();

  // Show loading while auth is initializing
  if (!initialized) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // If email verification is not required, show content
  if (!requireEmailVerification) {
    return <>{children}</>;
  }

  // If user is verified, show content
  if (user?.emailVerified) {
    return <>{children}</>;
  }

  // Show verification required message
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="max-w-md mx-auto text-center p-8 bg-white rounded-lg shadow-lg border border-gray-200">
        <div className="bg-yellow-100 text-yellow-600 p-4 rounded-full inline-flex items-center justify-center mb-6">
          <Shield size={32} />
        </div>
        
        <h3 className="text-xl font-bold text-gray-900 mb-4">
          Email Verification Required
        </h3>
        
        <p className="text-gray-600 mb-6">
          Please verify your email address to access this feature. We've sent a verification email to <strong>{user?.email}</strong>.
        </p>
        
        <div className="space-y-3">
          <Button
            variant="primary"
            onClick={() => sendVerificationOtp(user?.email || '')}
            className="w-full"
          >
            <Mail size={16} className="mr-2" />
            Resend Verification Email
          </Button>
          
          <p className="text-sm text-gray-500">
            Check your spam folder if you don't see the email.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProtectedContent;