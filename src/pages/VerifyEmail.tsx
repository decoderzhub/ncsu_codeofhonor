import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Shield, CheckCircle, Loader } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { sendVerificationOtp, verifyOtp } from '../lib/auth';
import AnimatedSection from '../components/AnimatedSection';
import Button from '../components/Button';

const VerifyEmail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [showOtpForm, setShowOtpForm] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [otpCountdown, setOtpCountdown] = useState(60);
  
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Get email from URL params or user object
  const email = searchParams.get('email') || user?.email || '';

  // OTP countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpCountdown > 0 && showOtpForm) {
      interval = setInterval(() => {
        setOtpCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpCountdown, showOtpForm]);

  useEffect(() => {
    // If user is already verified, redirect to dashboard
    if (user?.emailVerified) {
      navigate('/dashboard', { replace: true });
      return;
    }

    // Auto-send OTP when component loads for new sign-ups
    if (user && !user.emailVerified && email && !showOtpForm) {
      console.log('🔄 Auto-sending OTP for newly signed up user');
      handleSendOtp(true);
    }
  }, [user, navigate, email, showOtpForm]);

  const handleSendOtp = async (isAutoSend = false) => {
    if (!email) {
      setError('Email address is required');
      return;
    }

    setIsSendingOtp(true);
    setError('');
    
    try {
      await sendVerificationOtp(email);
      if (!isAutoSend) {
        setSuccess('Verification code sent! Check your email.');
      }
      setShowOtpForm(true);
      setOtpCountdown(60);
    } catch (err: any) {
      setError(err.message || 'Failed to send verification code');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!otpCode || otpCode.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    setIsVerifyingOtp(true);
    setError('');
    
    try {
      await verifyOtp(email, otpCode);
      setSuccess('Email verified successfully! Redirecting...');
      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Invalid verification code');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleBackToLogin = () => {
    navigate('/login', { replace: true });
  };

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
          <AnimatedSection className="mb-8 text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-primary-100 text-primary-600 p-4 rounded-full">
                <Mail size={32} />
              </div>
            </div>
            <h1 className="text-3xl font-bold mb-2">Verify Your Email</h1>
            <p className="text-gray-600">
              {showOtpForm 
                ? 'Enter the verification code we sent to your email'
                : 'We need to verify your email address to complete your account setup'
              }
            </p>
          </AnimatedSection>
          
          <AnimatedSection className="bg-white rounded-lg shadow-lg p-8">
            {/* Error/Success Messages */}
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-md p-4 flex items-start">
                <span className="text-red-500 mr-2">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 text-green-700 rounded-md p-4 flex items-start">
                <CheckCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            {!showOtpForm ? (
              /* Initial Email Verification Request */
              <div className="text-center">
                <div className="mb-6">
                  <p className="text-gray-700 mb-4">
                    Click below to send a verification code to:
                  </p>
                  <div className="bg-gray-50 p-3 rounded-md">
                    <strong className="text-primary-600">{email}</strong>
                  </div>
                </div>

                <div className="mb-6">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => handleSendOtp()}
                    disabled={isSendingOtp}
                    fullWidth
                  >
                    {isSendingOtp ? (
                      <div className="flex items-center justify-center">
                        <Loader size={20} className="animate-spin mr-2" />
                        Sending Code...
                      </div>
                    ) : (
                      <>
                        <Shield size={20} className="mr-2" />
                        Send Verification Code
                      </>
                    )}
                  </Button>
                </div>

                <div className="text-center">
                  <button
                    onClick={handleBackToLogin}
                    className="text-sm text-gray-600 hover:text-gray-700"
                  >
                    ← Back to sign in
                  </button>
                </div>
              </div>
            ) : (
              /* OTP Verification Form */
              <form onSubmit={handleVerifyOtp}>
                <div className="mb-6">
                  <div className="flex items-center justify-center mb-4">
                    <div className="bg-primary-100 text-primary-600 p-3 rounded-full">
                      <Shield size={24} />
                    </div>
                  </div>
                  <p className="text-center text-gray-600 mb-4">
                    We've sent a 6-digit verification code to <strong>{email}</strong>
                  </p>
                </div>

                <div className="mb-6">
                  <label htmlFor="otpCode" className="block text-sm font-medium text-gray-700 mb-1">
                    Verification Code
                  </label>
                  <input
                    type="text"
                    id="otpCode"
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-lg rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full px-4 py-3 text-center tracking-widest"
                    placeholder="000000"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    disabled={isVerifyingOtp}
                    maxLength={6}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1 text-center">
                    Code expires in 60 seconds
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  type="submit"
                  fullWidth
                  disabled={isVerifyingOtp || otpCode.length !== 6}
                  className="mb-4"
                >
                  {isVerifyingOtp ? (
                    <div className="flex items-center justify-center">
                      <Loader size={20} className="animate-spin mr-2" />
                      Verifying...
                    </div>
                  ) : (
                    'Verify Email'
                  )}
                </Button>

                <div className="text-center mb-4">
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    disabled={isSendingOtp || otpCountdown > 0}
                    className="text-sm text-primary-600 hover:text-primary-700 disabled:text-gray-400"
                  >
                    {isSendingOtp ? (
                      'Sending...'
                    ) : otpCountdown > 0 ? (
                      `Resend code in ${otpCountdown}s`
                    ) : (
                      'Resend verification code'
                    )}
                  </button>
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleBackToLogin}
                    className="text-sm text-gray-600 hover:text-gray-700"
                  >
                    ← Back to sign in
                  </button>
                </div>
              </form>
            )}
          </AnimatedSection>
        </div>
      </div>
    </motion.div>
  );
};

export default VerifyEmail;