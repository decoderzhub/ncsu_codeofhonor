import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import ProtectedContent from '../../components/ProtectedContent';

const Profile: React.FC = () => {
  const { user } = useAuth();

  const getPaymentStatusDisplay = () => {
    if (user?.role === 'admin') {
      return {
        status: 'Admin Account',
        color: 'bg-purple-100 text-purple-800',
        description: 'Full access to all features'
      };
    }

    switch (user?.paymentStatus) {
      case 'free_plan':
        return {
          status: 'Free Plan',
          color: 'bg-emerald-100 text-emerald-800',
          description: 'Full access to all features'
        };
      case 'basic_launch':
        return {
          status: 'Basic Launch',
          color: 'bg-green-100 text-green-800',
          description: 'Active plan'
        };
      case 'business_builder':
        return {
          status: 'Business Builder',
          color: 'bg-blue-100 text-blue-800',
          description: 'Active plan'
        };
      case 'mission_critical':
        return {
          status: 'Mission Critical',
          color: 'bg-gold-100 text-gold-800',
          description: 'Active plan'
        };
      default:
        return {
          status: 'No Active Plan',
          color: 'bg-yellow-100 text-yellow-800',
          description: 'Select a payment plan to activate features'
        };
    }
  };

  const paymentDisplay = getPaymentStatusDisplay();

  return (
    <ProtectedContent requireEmailVerification={true}>
      <div>
        <h2 className="text-2xl font-bold mb-6">Profile</h2>
        {user && (
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <p className="text-gray-900">{user.firstName || 'Not provided'}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <p className="text-gray-900">{user.lastName || 'Not provided'}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <p className="text-gray-900">{user.email}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role
                </label>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                  user.role === 'manager' ? 'bg-blue-100 text-blue-800' :
                  user.role === 'developer' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {user.role}
                </span>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Verification Status
                </label>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  user.emailVerified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {user.emailVerified ? '✓ Verified' : '✗ Not Verified'}
                </span>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Plan Status
                </label>
                <div>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${paymentDisplay.color}`}>
                    {paymentDisplay.status}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">{paymentDisplay.description}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedContent>
  );
};

export default Profile;