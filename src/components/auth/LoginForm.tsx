import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Loader } from 'lucide-react';
import Button from '../Button';

interface LoginFormProps {
  email: string;
  password: string;
  onEmailChange: (email: string) => void;
  onPasswordChange: (password: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onForgotPassword: () => void;
  onToggleMode: () => void;
  isSubmitting: boolean;
  isSignUp: boolean;
}

const LoginForm: React.FC<LoginFormProps> = ({
  email,
  password,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  onForgotPassword,
  onToggleMode,
  isSubmitting,
  isSignUp
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form onSubmit={onSubmit}>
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
            disabled={isSubmitting}
            required
          />
        </div>
      </div>

      <div className="mb-6">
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
      </div>
      
      <Button
        variant="primary"
        size="lg"
        type="submit"
        fullWidth
        disabled={isSubmitting}
        className="mb-4"
      >
        {isSubmitting ? (
          <div className="flex items-center justify-center">
            <Loader size={20} className="animate-spin mr-2" />
            Signing In...
          </div>
        ) : (
          'Sign In'
        )}
      </Button>

      <div className="text-center mb-4">
        <button
          type="button"
          onClick={onForgotPassword}
          className="text-sm text-primary-600 hover:text-primary-700"
          disabled={isSubmitting}
        >
          Forgot your password?
        </button>
      </div>

      <div className="text-center">
        <span className="text-sm text-gray-600">
          Don't have an account?
        </span>
        <button
          type="button"
          onClick={onToggleMode}
          className="ml-1 text-sm text-primary-600 hover:text-primary-700 font-medium"
          disabled={isSubmitting}
        >
          Sign Up
        </button>
      </div>
    </form>
  );
};

export default LoginForm;