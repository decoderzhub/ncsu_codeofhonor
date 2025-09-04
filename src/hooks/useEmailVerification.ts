import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { useNavigate } from 'react-router-dom';

export const useEmailVerification = () => {
  const { user, initialized } = useAuth(); // ← Make sure your useAuth exposes this
  const navigate = useNavigate();
  const [isCheckingVerification, setIsCheckingVerification] = useState(true);

  useEffect(() => {
    const checkEmailVerification = async () => {
      if (!user) return;

      console.log('🔍 Checking email verification for:', user.email);

      if (!user.emailVerified) {
        console.warn('❌ Not verified, redirecting...');
        navigate(`/verify-email?email=${encodeURIComponent(user.email)}`, { replace: true });
      } else {
        console.log('✅ Email verified');
      }

      setIsCheckingVerification(false);
    };

    if (initialized && user) {
      checkEmailVerification();
    } else if (initialized && !user) {
      // No user to check
      setIsCheckingVerification(false);
    }
  }, [initialized, user, navigate]);

  return {
    isCheckingVerification,
    isEmailVerified: user?.emailVerified || false
  };
};
