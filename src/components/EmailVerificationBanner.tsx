import React, { useState } from 'react';
import { AlertTriangle, Mail, X, Loader } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { sendVerificationOtp } from '../lib/auth';
import Button from './Button';

const EmailVerificationBanner: React.FC = () => {
  const { user } = useAuth();
  const [isSending, setIsSending] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [message, setMessage] = useState('');

  // Don't show banner if user is verified or banner is dismissed
  if (!user || user.emailVerified || isDismissed) {
    return null;
  }

  const handleSendVerification = async () => {
    setIsSending(true);
    setMessage('');
    
    try {
      await sendVerificationOtp(user.email);
      setMessage('Verification code sent! Check your email.');
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center">
          <AlertTriangle className="h-5 w-5 text-yellow-600 mr-3" />
          <div>
            <p className="text-sm font-medium text-yellow-800">
              Please verify your email address to access all features
            </p>
            {message && (
              <p className={`text-xs mt-1 ${message.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
                {message}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSendVerification}
            disabled={isSending}
            className="text-yellow-800 border-yellow-300 hover:bg-yellow-100"
          >
            {isSending ? (
              <>
                <Loader size={16} className="animate-spin mr-2" />
                Sending...
              </>
            ) : (
              <>
                <Mail size={16} className="mr-2" />
                Send Code
              </>
            )}
          </Button>
          
          <button
            onClick={() => setIsDismissed(true)}
            className="text-yellow-600 hover:text-yellow-800"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationBanner;