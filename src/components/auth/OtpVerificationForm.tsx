import React, { useState, useEffect } from 'react';
import { Shield, Loader } from 'lucide-react';
import Button from '../Button';

interface OtpVerificationFormProps {
  email: string;
  otpCode: string;
  onOtpCodeChange: (code: string) => void;
  onVerifyOtp: (e: React.FormEvent) => void;
  onSendOtp: () => void;
  onBackToLogin: () => void;
  isVerifyingOtp: boolean;
  isSendingOtp: boolean;
}

const OtpVerificationForm: React.FC<OtpVerificationFormProps> = ({
  email,
  otpCode,
  onOtpCodeChange,
  onVerifyOtp,
  onSendOtp,
  onBackToLogin,
  isVerifyingOtp,
  isSendingOtp
}) => {
  const [otpCountdown, setOtpCountdown] = useState(60);

  // OTP countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpCountdown > 0) {
      interval = setInterval(() => {
        setOtpCountdown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpCountdown]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onVerifyOtp(e);
  };

  const handleSendOtp = () => {
    onSendOtp();
    setOtpCountdown(60);
  };

  return (
    <form onSubmit={handleSubmit}>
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
          onChange={(e) => onOtpCodeChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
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
          onClick={handleSendOtp}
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
          onClick={onBackToLogin}
          className="text-sm text-gray-600 hover:text-gray-700"
        >
          ← Back to sign in
        </button>
      </div>
    </form>
  );
};

export default OtpVerificationForm;