// src/stores/authStore.ts
import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';

interface AuthUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  emailVerified: boolean;
  productType?: string;
  paymentStatus?: string;
}

interface AuthStore {
  user: AuthUser | null;
  session: Session | null;
  initialized: boolean;
  isAuthenticated: boolean;
  loading: boolean;
  showChatbot: boolean;
  initialize: () => void;
  logout: () => void;
  clear: () => void;
  handleUser: (supabaseUser: any) => Promise<void>;
  setSession: (session: Session | null) => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  session: null,
  initialized: false,
  isAuthenticated: false,
  loading: true,
  showChatbot: false,

  initialize: async () => {
    console.log('[Auth] Initializing...');
    set({ loading: true });
    
    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session) {
      console.warn('[Auth] No valid session');
      get().clear();
    } else {
      const { user } = data.session;
      console.log('[Auth] Valid session for', user.email);
      console.log('[Auth] User', user);

      // Set session first
      set({ session: data.session });
      
      // Then fetch complete user profile
      await get().handleUser(user);
    }

    set({ initialized: true, loading: false });
  },

  logout: async () => {
    await supabase.auth.signOut();
    get().clear();
  },

  handleUser: async (supabaseUser) => {
    try {
      console.log('🔄 Processing user:', supabaseUser.email);

      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', supabaseUser.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('❌ Error fetching user profile:', error);
        throw error;
      }

      console.log('📋 Fetched profile:', profile);
      if (!profile) {
        console.warn('⚠️ No profile found. Creating basic user object.');
        const basicUser: AuthUser = {
          id: supabaseUser.id,
          email: supabaseUser.email!,
          role: 'user',
          emailVerified: !!supabaseUser.email_confirmed_at,
          productType: 'basic',
          paymentStatus: 'unpaid'
        };
        
        set({ 
          user: basicUser, 
          isAuthenticated: true, 
          showChatbot: true 
        });
        
        console.log('✅ Basic user state set:', basicUser);
        return;
      }

      console.log('✅ Found existing user profile with role:', profile.role);

      const newAuthUser: AuthUser = {
        id: supabaseUser.id,
        email: supabaseUser.email!,
        firstName: profile.first_name,
        lastName: profile.last_name,
        role: profile.role || 'user',
        emailVerified: !!supabaseUser.email_confirmed_at || profile.email_verified,
        productType: profile.product_type || 'basic',
        paymentStatus: profile.payment_status || 'unpaid'
      };

      console.log('👤 Complete user object:', newAuthUser);
      set({ 
        user: newAuthUser, 
        isAuthenticated: true, 
        showChatbot: true 
      });

      console.log('✅ User state updated with role:', newAuthUser.role);

    } catch (error) {
      console.error('❌ Error in handleUser:', error);
      get().clear();
    }
  },

  setSession: (session) => {
    set({ session });
  },

  clear: () => {
    console.log('[Auth] Clearing state');
    set({
      user: null,
      session: null,
      isAuthenticated: false,
      showChatbot: false,
      initialized: true,
      loading: false,
    });
  }
}));