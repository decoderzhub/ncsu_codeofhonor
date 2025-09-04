import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

interface RevenueData {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  revenueByMonth: { month: string; revenue: number }[];
}

export const useRevenue = () => {
  const [revenueData, setRevenueData] = useState<RevenueData>({
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
    revenueByMonth: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    // Only fetch revenue data for admin users
    if (isAuthenticated && user?.role === 'admin') {
      fetchRevenueData();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  const fetchRevenueData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all completed orders
      const { data: orders, error: ordersError } = await supabase
        .from('stripe_orders')
        .select('amount_total, currency, payment_status, status, created_at')
        .eq('status', 'completed')
        .eq('payment_status', 'paid')
        .order('created_at', { ascending: false });

      if (ordersError) {
        throw ordersError;
      }

      if (!orders || orders.length === 0) {
        setRevenueData({
          totalRevenue: 0,
          totalOrders: 0,
          averageOrderValue: 0,
          revenueByMonth: []
        });
        return;
      }

      // Calculate total revenue (amounts are in cents, so divide by 100)
      const totalRevenue = orders.reduce((sum, order) => sum + (order.amount_total / 100), 0);
      const totalOrders = orders.length;
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      // Calculate revenue by month for the last 6 months
      const monthlyRevenue = new Map<string, number>();
      const now = new Date();
      
      // Initialize last 6 months
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthKey = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        monthlyRevenue.set(monthKey, 0);
      }

      // Aggregate revenue by month
      orders.forEach(order => {
        const orderDate = new Date(order.created_at);
        const monthKey = orderDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        const currentRevenue = monthlyRevenue.get(monthKey) || 0;
        monthlyRevenue.set(monthKey, currentRevenue + (order.amount_total / 100));
      });

      const revenueByMonth = Array.from(monthlyRevenue.entries()).map(([month, revenue]) => ({
        month,
        revenue
      }));

      setRevenueData({
        totalRevenue,
        totalOrders,
        averageOrderValue,
        revenueByMonth
      });

    } catch (err: any) {
      console.error('Error fetching revenue data:', err);
      setError(err.message || 'Failed to fetch revenue data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return {
    revenueData,
    loading,
    error,
    formatCurrency,
    refetch: fetchRevenueData,
  };
};