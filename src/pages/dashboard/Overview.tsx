import React from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ShoppingCart, TrendingUp } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useRevenue } from '../../hooks/useRevenue';

const Overview: React.FC = () => {
  const { user } = useAuth();
  const { revenueData, loading: revenueLoading, formatCurrency } = useRevenue();

  // Only show revenue data for admin users
  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome to your Dashboard</h2>
        <p className="text-gray-600">
          Use the navigation menu to access your projects, bookings, and account settings.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Revenue Overview</h2>
        <p className="text-gray-600">Track your business performance and revenue metrics.</p>
      </div>

      {revenueLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6 border">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Total Revenue */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(revenueData.totalRevenue)}
                </p>
              </div>
            </div>
          </div>

          {/* Total Orders */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ShoppingCart className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">
                  {revenueData.totalOrders.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Average Order Value */}
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Average Order Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(revenueData.averageOrderValue)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Monthly Revenue Chart */}
      {!revenueLoading && revenueData.revenueByMonth.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6 border">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Revenue by Month (Last 6 Months)</h3>
          <div className="grid grid-cols-6 gap-4">
            {revenueData.revenueByMonth.map((monthData, index) => {
              const maxRevenue = Math.max(...revenueData.revenueByMonth.map(m => m.revenue));
              const heightPercentage = maxRevenue > 0 ? (monthData.revenue / maxRevenue) * 100 : 0;
              
              return (
                <div key={index} className="text-center">
                  <div className="mb-2 flex items-end justify-center h-32">
                    <div 
                      className="bg-primary-500 rounded-t w-8 transition-all duration-300 hover:bg-primary-600"
                      style={{ height: `${Math.max(heightPercentage, 5)}%` }}
                      title={`${monthData.month}: ${formatCurrency(monthData.revenue)}`}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-600 font-medium">{monthData.month}</p>
                  <p className="text-xs text-gray-500">{formatCurrency(monthData.revenue)}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Actions for Admins */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4 border">
          <h4 className="font-medium text-gray-900 mb-2">Quick Actions</h4>
          <div className="space-y-2">
            <Link to="/dashboard/manage-users" className="block text-sm text-primary-600 hover:text-primary-700">
              Manage Users
            </Link>
            <Link to="/dashboard/intake-forms" className="block text-sm text-primary-600 hover:text-primary-700">
              View Intake Forms
            </Link>
            <Link to="/dashboard/projects" className="block text-sm text-primary-600 hover:text-primary-700">
              All Projects
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;