import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Loader } from 'lucide-react';
import { supabase } from '../lib/supabase';
import AnimatedSection from '../components/AnimatedSection';
import SignUpForm from '../components/auth/SignUpForm';
import LoginForm from '../components/auth/LoginForm';
import AuthHeader from '../components/auth/AuthHeader';
import AuthAlerts from '../components/auth/AuthAlerts';
import { useAuth } from '../hooks/useAuth';
import { signUp, signIn, requestPasswordReset } from '../lib/auth';
import { useNavigate } from 'react-router-dom';
import { useSearchParams } from 'react-router-dom';

// Microsoft password complexity validation
const validatePasswordComplexity = (password: string) => {
  const hasMinLength = password.length >= 16;
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  
  const categories = [hasLowercase, hasUppercase, hasNumber, hasSymbol];
  const categoriesMet = categories.filter(Boolean).length;
  
  const isValid = hasMinLength && categoriesMet >= 3;
  
  if (!hasMinLength) {
    return {
      isValid: false,
      message: 'Password must be at least 16 characters long',
      hasMinLength,
      hasLowercase,
      hasUppercase,
      hasNumber,
      hasSymbol,
      categoriesMet
    };
  }

  if (categoriesMet < 3) {
    return {
      isValid: false,
      message: 'Password must contain characters from at least 3 of these categories: uppercase letters, lowercase letters, numbers, and symbols',
      hasMinLength,
      hasLowercase,
      hasUppercase,
      hasNumber,
      hasSymbol,
      categoriesMet
    };
  }

  return {
    isValid: true,
    message: '',
    hasMinLength,
    hasLowercase,
    hasUppercase,
    hasNumber,
    hasSymbol,
    categoriesMet
  };
};

const Login: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordValidation, setPasswordValidation] = useState(validatePasswordComplexity(''));
  const [emailAvailabilityStatus, setEmailAvailabilityStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  
  const { loading, user, initialized } = useAuth();
  const navigate = useNavigate();

  // Check if we should start in signup mode
  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode === 'signup') {
      setIsSignUp(true);
    }
  }, [searchParams]);

  // Real-time password validation
  useEffect(() => {
    if (isSignUp) {
      setPasswordValidation(validatePasswordComplexity(password));
    }
  }, [password, isSignUp]);

  useEffect(() => {
    // Only redirect if auth is initialized and we have a user
    if (initialized && !loading && user) {
      console.log('👤 User found in login page:', user.email, 'Verified:', user.emailVerified);
      
      // Check if user needs email verification
      if (!user.emailVerified) {
        console.log('📧 User needs email verification, redirecting...');
        navigate(`/verify-email?email=${encodeURIComponent(user.email)}`, { replace: true });
      } else {
        console.log('✅ User verified, redirecting to dashboard...');
        navigate('/dashboard', { replace: true });
      }
    }
  }, [user, loading, navigate, initialized]);

  const checkEmailAvailability = async (emailToCheck: string) => {
    if (!emailToCheck || !emailToCheck.includes('@')) {
      setEmailAvailabilityStatus('idle');
      return;
    }

    setEmailAvailabilityStatus('checking');
    setError(''); // Clear any previous errors

    try {
      console.log('🔍 Checking email availability for:', emailToCheck);
      
      // Use Edge Function to bypass RLS policies
      const { data, error } = await supabase.functions.invoke('check-email-availability', {
        body: { email: emailToCheck }
      });

      if (error) {
        console.error('❌ Error checking email availability:', error);
        setEmailAvailabilityStatus('idle');
        return;
      }

      if (data.available) {
        console.log('✅ Email is available:', emailToCheck);
        setEmailAvailabilityStatus('available');
      } else {
        console.log('❌ Email already exists:', emailToCheck);
        setEmailAvailabilityStatus('taken');
      }
    } catch (err) {
      console.error('Unexpected error checking email:', err);
      setEmailAvailabilityStatus('idle');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Please fill in all required fields');
      return;
    }

    if (isSignUp && emailAvailabilityStatus === 'taken') {
      setError('This email is already registered. Please use a different email or sign in instead.');
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (isSignUp) {
      const passwordValidation = validatePasswordComplexity(password);
      if (!passwordValidation.isValid) {
        setError(passwordValidation.message);
        return;
      }
    }

    if (isSignUp && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setIsSubmitting(true);
    setError('');
    setSuccess('');
    
    try {
      if (isSignUp) {
        console.log('📝 Starting sign up process...');
        await signUp(email, password, { firstName, lastName });
        // Navigation to verification page is handled in signUp function
        navigate(`/verify-email?email=${encodeURIComponent(email)}`, { replace: true });
      } else {
        console.log('🔑 Starting sign in process...');
        const result = await signIn(email, password);
        
        if (result.user) {
          setSuccess('Sign in successful! Redirecting...');
          
          // Small delay to show success message, then navigate
          setTimeout(() => {
            if (result.user.email_confirmed_at) {
              navigate('/dashboard', { replace: true });
            } else {
              navigate(`/verify-email?email=${encodeURIComponent(email)}`, { replace: true });
            }
          }, 500);
        }
      }
    } catch (err: any) {
      console.error('❌ Authentication error:', err);
      
      // Provide more user-friendly error messages
      let errorMessage = 'An error occurred. Please try again.';
      
      if (err.message?.includes('Invalid login credentials')) {
        errorMessage = 'Invalid email or password. Please check your credentials and try again.';
      } else if (err.message?.includes('Email not confirmed')) {
        errorMessage = 'Please check your email and click the verification link before signing in.';
      } else if (err.message?.includes('User already registered')) {
        errorMessage = 'An account with this email already exists. Please sign in instead.';
      } else if (err.message?.includes('Invalid email')) {
        errorMessage = 'Please enter a valid email address.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Please enter your email address first');
      return;
    }

    setIsSubmitting(true);
    setError('');
    
    try {
      await requestPasswordReset(email);
      setSuccess('If an account with this email exists, a password reset link has been sent. Check your inbox.');
    } catch (err: any) {
      setError(err.message || 'Failed to send password reset email');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setError('');
    setSuccess('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFirstName('');
    setLastName('');
    setEmailAvailabilityStatus('idle');
  };

  // Show loading spinner while auth context is initializing
  if (!initialized) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex flex-col justify-center">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen pt-24 pb-12 flex flex-col justify-center"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-md mx-auto">
          <AuthHeader
            title={isSignUp ? 'Create Account' : 'Welcome Back'}
            subtitle={isSignUp 
              ? 'Join CodeOfHonor.ai to start building your website'
              : 'Sign in to your CodeOfHonor.ai account'
            }
          />
          
          <AnimatedSection className="bg-white rounded-lg shadow-lg p-8">
            <AuthAlerts error={error} success={success} />
            
            {isSignUp ? (
              <SignUpForm
                email={email}
                password={password}
                confirmPassword={confirmPassword}
                firstName={firstName}
                lastName={lastName}
                passwordValidation={passwordValidation}
                emailAvailabilityStatus={emailAvailabilityStatus}
                onEmailChange={setEmail}
                onPasswordChange={setPassword}
                onConfirmPasswordChange={setConfirmPassword}
                onFirstNameChange={setFirstName}
                onLastNameChange={setLastName}
                onCheckEmailAvailability={checkEmailAvailability}
                onSubmit={handleSubmit}
                onToggleMode={toggleMode}
                isSubmitting={isSubmitting}
              />
            ) : (
              <LoginForm
                email={email}
                password={password}
                onEmailChange={setEmail}
                onPasswordChange={setPassword}
                onSubmit={handleSubmit}
                onForgotPassword={handleForgotPassword}
                onToggleMode={toggleMode}
                isSubmitting={isSubmitting}
                isSignUp={isSignUp}
              />
            )}
          </AnimatedSection>
        </div>
      </div>
    </motion.div>
  );
};

export default Login;