import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, Loader, Check, X, Shield, AlertCircle } from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import AnimatedSection from '../components/AnimatedSection';
import Button from '../components/Button';
import { isPasswordPwned } from '../lib/pwnedCheck';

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

const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValidatingToken, setIsValidatingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [passwordValidation, setPasswordValidation] = useState(validatePasswordComplexity(''));
  const [pwnedStatus, setPwnedStatus] = useState<boolean | null>(null);
  const [checkingPwned, setCheckingPwned] = useState(false);

  // Real-time password validation
  useEffect(() => {
    setPasswordValidation(validatePasswordComplexity(password));
  }, [password]);

  // Validate the reset token on component mount
  useEffect(() => {
    const validateToken = async () => {
      const accessToken = searchParams.get('access_token');
      const type = searchParams.get('type');

      if (!accessToken || type !== 'recovery') {
        setError('Invalid or missing reset token. Please request a new password reset.');
        setIsValidatingToken(false);
        return;
      }

      try {
        // Set the session with the access token
        const { data, error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: searchParams.get('refresh_token') || ''
        });

        if (error) {
          throw error;
        }

        if (data.session) {
          setTokenValid(true);
        } else {
          throw new Error('Invalid session');
        }
      } catch (err: any) {
        console.error('Token validation error:', err);
        setError('Invalid or expired reset token. Please request a new password reset.');
      } finally {
        setIsValidatingToken(false);
      }
    };

    validateToken();
  }, [searchParams]);

  const handlePasswordBlur = async () => {
    if (!password || password.length < 8) {
      setPwnedStatus(null);
      return;
    }

    setCheckingPwned(true);
    try {
      const isPwned = await isPasswordPwned(password);
      setPwnedStatus(isPwned);
    } catch (error) {
      console.error('Error checking password:', error);
      setPwnedStatus(null);
    } finally {
      setCheckingPwned(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    const validation = validatePasswordComplexity(password);
    if (!validation.isValid) {
      setError(validation.message);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (pwnedStatus === true) {
      setError('Please choose a password that has not been found in data breaches');
      return;
    }

    setIsSubmitting(true);
    setError('');
    
    try {
      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) {
        throw error;
      }

      setSuccess('Password updated successfully! Redirecting to login...');
      
      // Sign out the user and redirect to login after a short delay
      setTimeout(async () => {
        await supabase.auth.signOut();
        navigate('/login', { replace: true });
      }, 2000);

    } catch (err: any) {
      console.error('Password update error:', err);
      setError(err.message || 'Failed to update password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const RequirementItem: React.FC<{ met: boolean; text: string }> = ({ met, text }) => (
    <div className={`flex items-center text-sm ${met ? 'text-green-600' : 'text-gray-500'}`}>
      {met ? (
        <Check className="h-4 w-4 mr-2 flex-shrink-0" />
      ) : (
        <X className="h-4 w-4 mr-2 flex-shrink-0" />
      )}
      <span>{text}</span>
    </div>
  );

  if (isValidatingToken) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex flex-col justify-center">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Validating reset token...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!tokenValid) {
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
            <AnimatedSection className="text-center mb-8">
              <div className="bg-red-100 text-red-600 p-4 rounded-full inline-flex items-center justify-center mb-4">
                <AlertCircle size={32} />
              </div>
              <h1 className="text-3xl font-bold mb-2">Invalid Reset Link</h1>
              <p className="text-gray-600">{error}</p>
            </AnimatedSection>
            
            <AnimatedSection className="bg-white rounded-lg shadow-lg p-8 text-center">
              <p className="text-gray-600 mb-6">
                The password reset link is invalid or has expired. Please request a new password reset.
              </p>
              <Button variant="primary" to="/login">
                Back to Login
              </Button>
            </AnimatedSection>
          </div>
        </div>
      </motion.div>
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
          <AnimatedSection className="text-center mb-8">
            <div className="bg-primary-100 text-primary-600 p-4 rounded-full inline-flex items-center justify-center mb-4">
              <Shield size={32} />
            </div>
            <h1 className="text-3xl font-bold mb-2">Reset Your Password</h1>
            <p className="text-gray-600">Enter your new password below</p>
          </AnimatedSection>
          
          <AnimatedSection className="bg-white rounded-lg shadow-lg p-8">
            {/* Error/Success Messages */}
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-md p-4 flex items-start">
                <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 text-green-700 rounded-md p-4 flex items-start">
                <Check size={20} className="flex-shrink-0 mr-2 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            {!success && (
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    New Password*
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-500">
                      <Lock size={18} />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 pr-12 py-3"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={handlePasswordBlur}
                      disabled={isSubmitting}
                      required
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isSubmitting}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  
                  {/* Pwned Password Check */}
                  {checkingPwned && (
                    <div className="mt-2 flex items-center text-sm text-blue-600">
                      <Loader className="h-4 w-4 mr-2 animate-spin" />
                      <span>Checking password security...</span>
                    </div>
                  )}
                  
                  {pwnedStatus === true && (
                    <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
                      <div className="flex items-start">
                        <X className="h-4 w-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-red-800">Password found in data breaches</p>
                          <p className="text-xs text-red-700 mt-1">
                            This password has been exposed in known data breaches. Please choose a different password for your security.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {pwnedStatus === false && password && (
                    <div className="mt-2 flex items-center text-sm text-green-600">
                      <Check className="h-4 w-4 mr-2" />
                      <span>Password not found in known breaches</span>
                    </div>
                  )}
                  
                  {/* Real-time password validation feedback */}
                  {password && (
                    <div className="mt-2 p-3 bg-gray-50 rounded-md border">
                      <div className="text-sm font-medium text-gray-700 mb-2">Password Requirements:</div>
                      <div className="space-y-1">
                        <RequirementItem 
                          met={passwordValidation.hasMinLength} 
                          text="At least 16 characters" 
                        />
                        <RequirementItem 
                          met={passwordValidation.hasLowercase} 
                          text="Lowercase letters (a-z)" 
                        />
                        <RequirementItem 
                          met={passwordValidation.hasUppercase} 
                          text="Uppercase letters (A-Z)" 
                        />
                        <RequirementItem 
                          met={passwordValidation.hasNumber} 
                          text="Numbers (0-9)" 
                        />
                        <RequirementItem 
                          met={passwordValidation.hasSymbol} 
                          text="Symbols (!@#$%^&*)" 
                        />
                      </div>
                      <div className="mt-2 pt-2 border-t border-gray-200">
                        <div className={`text-sm font-medium ${
                          passwordValidation.categoriesMet >= 3 ? 'text-green-600' : 'text-gray-600'
                        }`}>
                          Character categories: {passwordValidation.categoriesMet}/4 
                          <span className="text-gray-500 font-normal"> (need at least 3)</span>
                        </div>
                      </div>
                      {passwordValidation.isValid && (
                        <div className="mt-2 flex items-center text-green-600">
                          <Check className="h-4 w-4 mr-1" />
                          <span className="text-sm font-medium">Password meets all requirements!</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="mb-6">
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm New Password*
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-500">
                      <Lock size={18} />
                    </div>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 pr-12 py-3"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={isSubmitting}
                      required
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      disabled={isSubmitting}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  
                  {/* Password match indicator */}
                  {confirmPassword && (
                    <div className={`mt-1 text-sm flex items-center ${
                      password === confirmPassword ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {password === confirmPassword ? (
                        <>
                          <Check className="h-4 w-4 mr-1" />
                          Passwords match
                        </>
                      ) : (
                        <>
                          <X className="h-4 w-4 mr-1" />
                          Passwords do not match
                        </>
                      )}
                    </div>
                  )}
                </div>
                
                <Button
                  variant="primary"
                  size="lg"
                  type="submit"
                  fullWidth
                  disabled={isSubmitting || !passwordValidation.isValid || password !== confirmPassword || pwnedStatus === true}
                  className="mb-4"
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center">
                      <Loader size={20} className="animate-spin mr-2" />
                      Updating Password...
                    </div>
                  ) : (
                    'Update Password'
                  )}
                </Button>

                <div className="text-center">
                  <Button variant="outline" to="/login">
                    Back to Login
                  </Button>
                </div>
              </form>
            )}
          </AnimatedSection>
        </div>
      </div>
    </motion.div>
  );
};

export default ResetPassword;