import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Loader, Check, X } from 'lucide-react';
import Button from '../Button';
import { isPasswordPwned } from '../../lib/pwnedCheck';

interface PasswordValidation {
  isValid: boolean;
  message: string;
  hasMinLength: boolean;
  hasLowercase: boolean;
  hasUppercase: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
  categoriesMet: number;
}

interface SignUpFormProps {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  passwordValidation: PasswordValidation;
  emailAvailabilityStatus: 'idle' | 'checking' | 'available' | 'taken';
  onEmailChange: (email: string) => void;
  onPasswordChange: (password: string) => void;
  onConfirmPasswordChange: (password: string) => void;
  onFirstNameChange: (name: string) => void;
  onLastNameChange: (name: string) => void;
  onCheckEmailAvailability: (email: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onToggleMode: () => void;
  isSubmitting: boolean;
}

const SignUpForm: React.FC<SignUpFormProps> = ({
  email,
  password,
  confirmPassword,
  firstName,
  lastName,
  passwordValidation,
  emailAvailabilityStatus,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onFirstNameChange,
  onLastNameChange,
  onCheckEmailAvailability,
  onSubmit,
  onToggleMode,
  isSubmitting
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [pwnedStatus, setPwnedStatus] = useState<boolean | null>(null);
  const [checkingPwned, setCheckingPwned] = useState(false);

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

  return (
    <form onSubmit={onSubmit}>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
            First Name
          </label>
          <input
            type="text"
            id="firstName"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full px-3 py-3"
            placeholder="John"
            value={firstName}
            onChange={(e) => onFirstNameChange(e.target.value)}
            disabled={isSubmitting}
          />
        </div>
        <div>
          <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
            Last Name
          </label>
          <input
            type="text"
            id="lastName"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full px-3 py-3"
            placeholder="Doe"
            value={lastName}
            onChange={(e) => onLastNameChange(e.target.value)}
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
          Email Address*
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-500">
            <Mail size={18} />
          </div>
          <input
            type="email"
            id="email"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 pr-4 py-3"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            onBlur={(e) => onCheckEmailAvailability(e.target.value)}
            disabled={isSubmitting}
            required
          />
        </div>
        
        {/* Email availability feedback */}
        {emailAvailabilityStatus === 'checking' && (
          <div className="mt-2 flex items-center text-sm text-blue-600">
            <Loader className="h-4 w-4 mr-2 animate-spin" />
            <span>Checking email availability...</span>
          </div>
        )}
        
        {emailAvailabilityStatus === 'available' && email && (
          <div className="mt-2 flex items-center text-sm text-green-600">
            <Check className="h-4 w-4 mr-2" />
            <span>Email available</span>
          </div>
        )}
        
        {emailAvailabilityStatus === 'taken' && (
          <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
            <div className="flex items-start">
              <X className="h-4 w-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-800">Email already registered</p>
                <p className="text-xs text-red-700 mt-1">
                  This email is already associated with an account. Please use a different email or sign in instead.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mb-4">
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
          Password*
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
            onChange={(e) => onPasswordChange(e.target.value)}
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
          Confirm Password*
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
            onChange={(e) => onConfirmPasswordChange(e.target.value)}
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
      </div>
      
      <Button
        variant="primary"
        size="lg"
        type="submit"
        fullWidth
        disabled={isSubmitting || pwnedStatus === true || emailAvailabilityStatus === 'taken' || emailAvailabilityStatus === 'checking'}
        className="mb-4"
      >
        {isSubmitting ? (
          <div className="flex items-center justify-center">
            <Loader size={20} className="animate-spin mr-2" />
            Creating Account...
          </div>
        ) : (
          'Create Account'
        )}
      </Button>

      <div className="text-center">
        <span className="text-sm text-gray-600">
          Already have an account?
        </span>
        <button
          type="button"
          onClick={onToggleMode}
          className="ml-1 text-sm text-primary-600 hover:text-primary-700 font-medium"
          disabled={isSubmitting}
        >
          Sign In
        </button>
      </div>
    </form>
  );
};

export default SignUpForm;