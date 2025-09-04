import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { User, Settings, FolderKanban, Upload, Key, Package, Users, FileText, CreditCard, Calendar, FileSignature, BarChart3 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const getPaymentStatusDisplay = () => {
    if (user?.role === 'admin') {
      return {
        status: 'Admin Account',
        color: 'bg-purple-100 text-purple-800'
      };
    }

    switch (user?.paymentStatus) {
      case 'basic_launch':
        return {
          status: 'Basic Launch',
          color: 'bg-green-100 text-green-800'
        };
      case 'business_builder':
        return {
          status: 'Business Builder',
          color: 'bg-blue-100 text-blue-800'
        };
      case 'mission_critical':
        return {
          status: 'Mission Critical',
          color: 'bg-gold-100 text-gold-800'
        };
      default:
        return {
          status: 'No Active Plan',
          color: 'bg-yellow-100 text-yellow-800'
        };
    }
  };

  // Main navigation items
  const mainNavigation = [
    ...(user?.role === 'admin' ? [{ name: 'Overview', href: '/dashboard', icon: BarChart3 }] : []),
    { name: 'Profile', href: '/dashboard/profile', icon: User },
    { name: 'Projects', href: '/dashboard/projects', icon: FolderKanban },
    ...(user?.role !== 'admin' ? [{ name: 'Payments', href: '/dashboard/payments', icon: CreditCard }] : []),
    { name: 'Bookings', href: '/dashboard/bookings', icon: Calendar },
    { name: 'File Uploads', href: '/dashboard/files', icon: Upload },
    { name: 'Secure Keys', href: '/dashboard/secure-keys', icon: Key },
    ...(user?.role === 'admin' ? [
      { name: 'Statement of Work', href: '/dashboard/statement-of-work', icon: FileSignature },
      { name: 'Intake Forms', href: '/dashboard/intake-forms', icon: FileText },
      { name: 'Manage Users', href: '/dashboard/manage-users', icon: Users }
    ] : [])
  ];

  // Bottom navigation items
  const bottomNavigation = [
    { name: 'Add-Ons', href: '/dashboard/add-ons', icon: Package },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings }
  ];

  const paymentDisplay = getPaymentStatusDisplay();

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <div className="mt-2 flex items-center space-x-4 text-sm text-gray-600">
            <span>Welcome back, {user?.firstName || user?.email}</span>
            <span>•</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${paymentDisplay.color}`}>
              {paymentDisplay.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8">
          {/* Sidebar Navigation */}
          <div className="bg-white rounded-lg shadow p-4">
            <nav className="space-y-1">
              {/* Main Navigation */}
              {mainNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    end={item.href === '/dashboard'}
                    className={({ isActive }) =>
                      `flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                        isActive
                          ? 'bg-primary-50 text-primary-600'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`
                    }
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </NavLink>
                );
              })}

              {/* Divider */}
              <div className="border-t border-gray-200 my-4"></div>

              {/* Bottom Navigation */}
              {bottomNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    className={({ isActive }) =>
                      `flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                        isActive
                          ? 'bg-primary-50 text-primary-600'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`
                    }
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </NavLink>
                );
              })}
            </nav>
          </div>


          {/* Main Content Area */}
          <div className="bg-white rounded-lg shadow p-6">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;