import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

interface UserProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'admin' | 'manager' | 'user' | 'developer';
  status: 'active' | 'inactive' | 'suspended';
  email_verified: boolean;
  payment_status: string;
  stripe_customer_id: string;
  stripe_customer?: { customer_id: string };
  subscription?: { subscription_status: string; price_id: string };
  created_at: string;
  updated_at: string;
}

export const useUsers = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [error, setError] = useState<string>('');
  const { session, user, isAuthenticated } = useAuth(); // Get authentication state

  const fetchUsers = async () => {
    // Only fetch if we have an authenticated user
    if (!isAuthenticated || !user || !session) {
      console.log('🔄 Skipping user fetch - not authenticated');
      return;
    }

    try {
      console.log('🔄 Fetching users...');
      setError('');
      
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Error fetching users:', error);
        setError(`Failed to fetch users: ${error.message}`);
      } else {
        console.log('✅ Successfully fetched users:', data?.length || 0);
        setUsers(data || []);
      }
    } catch (error: any) {
      console.error('❌ Unexpected error:', error);
      setError(`Unexpected error: ${error.message}`);
    }
  };

  const addUser = async (userData: {
    email: string;
    firstName: string;
    lastName: string;
    role: 'user' | 'manager' | 'developer';
  }) => {
    if (!session) {
      throw new Error('No active session');
    }

    // Call the Edge Function to create the user using session from context
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Failed to create user');
    }

    // Refresh the users list
    await fetchUsers();
  };

  const updateUser = async (userData: UserProfile) => {
    const { error } = await supabase
      .from('user_profiles')
      .update({
        first_name: userData.first_name,
        last_name: userData.last_name,
        role: userData.role,
        status: userData.status,
        updated_at: new Date().toISOString()
      })
      .eq('id', userData.id);

    if (error) {
      throw error;
    }

    // Update local state
    setUsers(users.map(user => 
      user.id === userData.id ? userData : user
    ));
  };

  const updateUserStatus = async (userId: string, newStatus: 'active' | 'inactive' | 'suspended') => {
    const { error } = await supabase
      .from('user_profiles')
      .update({ 
        status: newStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);

    if (error) {
      throw error;
    }

    // Update local state
    setUsers(users.map(user => 
      user.id === userId ? { ...user, status: newStatus } : user
    ));
  };

  const updateUserRole = async (userId: string, newRole: 'admin' | 'manager' | 'user' | 'developer') => {
    const { error } = await supabase
      .from('user_profiles')
      .update({ 
        role: newRole,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);

    if (error) {
      throw error;
    }

    // Update local state
    setUsers(users.map(user => 
      user.id === userId ? { ...user, role: newRole } : user
    ));
  };

  const updateUserPaymentStatus = async (userId: string, newPaymentStatus: string) => {
    const { error } = await supabase
      .from('user_profiles')
      .update({ 
        payment_status: newPaymentStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);

    if (error) {
      throw error;
    }

    // Update local state
    setUsers(users.map(user => 
      user.id === userId ? { ...user, payment_status: newPaymentStatus } : user
    ));
  };
  useEffect(() => {
    // Fetch users whenever authentication state changes to true
    if (isAuthenticated && user && session) {
      fetchUsers();
    } else if (!isAuthenticated) {
      // Clear users when not authenticated
      setUsers([]);
      setError('');
    }
  }, [isAuthenticated, user, session]); // Re-run when authentication state changes

  return {
    users,
    error,
    fetchUsers,
    addUser,
    updateUser,
    updateUserStatus,
    updateUserRole,
    updateUserPaymentStatus
  };
};