import { jwtDecode } from "jwt-decode";
import { supabase } from './supabase';
import { useAuthStore } from '../stores/authStore';

interface JwtPayload {
  exp?: number;
}

export const setupTokenExpirationHandler = (token: string) => {
  try {
    const decoded = jwtDecode<JwtPayload>(token);
    if (!decoded.exp) return;

    const expiresIn = decoded.exp * 1000 - Date.now();
    if (expiresIn <= 0) {
      handleLogout();
      return;
    }

    // Set up periodic token check (every minute)
    const checkInterval = setInterval(() => {
      const currentTime = Date.now();
      const timeLeft = decoded.exp! * 1000 - currentTime;
      
      if (timeLeft <= 0) {
        clearInterval(checkInterval);
        handleLogout();
      }
    }, 60000);

    // Clear interval on page unload
    window.addEventListener('unload', () => clearInterval(checkInterval));

    // Set up final timeout for actual expiration
    setTimeout(() => {
      clearInterval(checkInterval);
      handleLogout();
    }, expiresIn);
  } catch (error) {
    console.error('Error decoding token:', error);
    handleLogout();
  }
};

export const refreshSession = async () => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    
    if (session?.access_token) {
      setupTokenExpirationHandler(session.access_token);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error refreshing session:', error);
    return false;
  }
};

export const handleLogout = async () => {
  try {
    await supabase.auth.signOut();
  } catch (error) {
    console.error('Error signing out:', error);
  }
  
  window.location.href = '/';
};

export const handleIDmeCallback = async (code: string) => {
  try {
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/auth`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ code })
    });

    if (!response.ok) {
      throw new Error('Failed to authenticate with ID.me');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error handling ID.me callback:', error);
    throw error;
  }
};

export const signUp = async (email: string, password: string, userData?: { firstName?: string; lastName?: string }) => {
  console.log('📝 Starting sign up process for:', email);
  
  try {
    // Step 1: Create auth user with email confirmation DISABLED
    console.log('🔄 Creating auth user...');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData,
        emailRedirectTo: undefined // Disable Supabase's email confirmation
      }
    });

    if (error) {
      console.error('❌ Auth sign up failed:', error);
      throw error;
    }

    if (!data.user) {
      throw new Error('Failed to create user account');
    }

    console.log('✅ Auth user created, ID:', data.user.id);
    return data;

  } catch (error) {
    console.error('❌ Sign up error:', error);
    throw error;
  }
};

export const signIn = async (email: string, password: string) => {
  console.log('🔄 Starting sign in process for:', email);
  
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.error('❌ Sign in failed:', error);
      throw error;
    }

    console.log('✅ Sign in successful');
    
    // Force immediate auth state update
    if (data.session) {
      const authStore = useAuthStore.getState();
      await authStore.handleUser(data.user);
      authStore.setSession(data.session);
    }
    
    return data;
  } catch (error) {
    console.error('❌ Sign in error:', error);
    throw error;
  }
};

export const signOut = async () => {
  try {
    console.log('🔄 Signing out...');
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('❌ Sign out error:', error);
      throw error;
    }
    
    console.log('✅ Sign out successful');
  } catch (error) {
    console.error('❌ Sign out error:', error);
    throw error;
  }
};

export const resetPassword = async (email: string) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`
  });

  if (error) {
    throw error;
  }
};

export const requestPasswordReset = async (email: string) => {
  console.log('📧 Requesting password reset for:', email);
  
  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/request-password-reset`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({ email }),
  });

  const result = await response.json();

  if (!response.ok) {
    console.error('❌ Failed to request password reset:', result.error);
    throw new Error(result.error || 'Failed to send password reset email');
  }

  console.log('✅ Password reset email sent successfully');
  return result;
};

export const updatePasswordWithToken = async (email: string, token: string, newPassword: string) => {
  console.log('🔄 Updating password with token for:', email);
  
  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-reset-token-and-update-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({ email, token, newPassword }),
  });

  const result = await response.json();

  if (!response.ok) {
    console.error('❌ Password reset failed:', result.error);
    throw new Error(result.error || 'Failed to reset password');
  }

  console.log('✅ Password reset successful');
  return result;
};

export const sendVerificationOtp = async (email: string) => {
  console.log('📧 Sending verification OTP to:', email);
  
  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-verification-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({ email }),
  });

  const result = await response.json();

  if (!response.ok) {
    console.error('❌ Failed to send OTP:', result.error);
    throw new Error(result.error || 'Failed to send verification code');
  }

  console.log('✅ OTP sent successfully');
  return result;
};

export const verifyOtp = async (email: string, code: string) => {
  console.log('🔍 Verifying OTP for:', email);
  
  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({ email, code }),
  });

  const result = await response.json();

  if (!response.ok) {
    console.error('❌ OTP verification failed:', result.error);
    throw new Error(result.error || 'Failed to verify code');
  }

  console.log('✅ OTP verified successfully');
  return result;
};