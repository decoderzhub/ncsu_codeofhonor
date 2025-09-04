import React, { useRef } from 'react';
import { User, MoreVertical, CheckCircle, XCircle } from 'lucide-react';
import UserActionsDropdown from './UserActionsDropdown';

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

interface UserTableProps {
  users: UserProfile[];
  searchTerm: string;
  activeDropdown: string | null;
  setActiveDropdown: (id: string | null) => void;
  onEditUser: (user: UserProfile) => void;
  onQuickStatusChange: (userId: string, status: 'active' | 'inactive' | 'suspended') => void;
  onQuickRoleChange: (userId: string, role: 'admin' | 'manager' | 'user' | 'developer') => void;
  onQuickPaymentChange: (userId: string, paymentStatus: string) => Promise<void>;
  currentUserId?: string;
}

const UserTable: React.FC<UserTableProps> = ({
  users,
  searchTerm,
  activeDropdown,
  setActiveDropdown,
  onEditUser,
  onQuickStatusChange,
  onQuickRoleChange,
  onQuickPaymentChange,
  currentUserId
}) => {
  const dropdownRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `${user.first_name} ${user.last_name}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800';
      case 'manager': return 'bg-blue-100 text-blue-800';
      case 'developer': return 'bg-green-100 text-green-800';
      case 'user': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentPlanDisplay = (user: UserProfile) => {
    // Admin accounts don't need payment plans
    if (user.role === 'admin') {
      return {
        text: 'Admin Account',
        color: 'bg-purple-100 text-purple-800'
      };
    }

    // Check for active subscription first
    if (user.subscription?.subscription_status === 'active') {
      const planName = getPlanNameFromPriceId(user.subscription.price_id);
      return {
        text: `${planName} (Subscription)`,
        color: 'bg-green-100 text-green-800'
      };
    }

    // Check one-time payment status
    switch (user.payment_status) {
     case 'free_plan':
       return {
         text: 'Free Plan',
         color: 'bg-emerald-100 text-emerald-800'
       };
      case 'basic_launch':
        return {
          text: 'Basic Launch',
          color: 'bg-blue-100 text-blue-800'
        };
      case 'business_builder':
        return {
          text: 'Business Builder',
          color: 'bg-indigo-100 text-indigo-800'
        };
      case 'mission_critical':
        return {
          text: 'Mission Critical',
          color: 'bg-gold-100 text-gold-800'
        };
      default:
        return {
          text: 'No Payment',
          color: 'bg-gray-100 text-gray-800'
        };
    }
  };

  const getPlanNameFromPriceId = (priceId: string) => {
    const priceMap: { [key: string]: string } = {
      'price_1Rge20Q5mqf5daDJr3EOkGWM': 'No Site Left Behind',
      // Add other subscription price IDs here as needed
    };
    return priceMap[priceId] || 'Unknown Plan';
  };
  const handleDropdownClick = (userId: string, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    
    if (activeDropdown === userId) {
      setActiveDropdown(null);
      return;
    }

    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    
    // Set CSS custom properties for dropdown positioning
    document.documentElement.style.setProperty('--dropdown-top', `${rect.bottom + window.scrollY}px`);
    document.documentElement.style.setProperty('--dropdown-left', `${rect.right + window.scrollX}px`);
    
    setActiveDropdown(userId);
  };

  return (
    <div className="flex-1 overflow-auto">
      <table className="w-full">
        <thead className="bg-gray-50 sticky top-0">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Plan</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email Verified</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {filteredUsers.map((user) => (
            <tr key={user.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <User className="h-8 w-8 rounded-full bg-gray-100 p-1" />
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">
                      {user.first_name} {user.last_name}
                    </div>
                    <div className="text-sm text-gray-500">{user.email}</div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`px-2 py-1 text-xs leading-5 font-semibold rounded-full ${getRoleColor(user.role)}`}>
                  {user.role}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`px-2 py-1 text-xs leading-5 font-semibold rounded-full ${getStatusColor(user.status)}`}>
                  {user.status}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {(() => {
                  const paymentDisplay = getPaymentPlanDisplay(user);
                  return (
                    <div>
                      <span className={`px-2 py-1 text-xs leading-5 font-semibold rounded-full ${paymentDisplay.color}`}>
                        {paymentDisplay.text}
                      </span>
                      {user.stripe_customer?.customer_id && (
                        <div className="text-xs text-gray-500 mt-1">
                          Stripe: {user.stripe_customer.customer_id.substring(0, 12)}...
                        </div>
                      )}
                    </div>
                  );
                })()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  {user.email_verified ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                  <span className={`ml-2 text-sm ${user.email_verified ? 'text-green-700' : 'text-red-700'}`}>
                    {user.email_verified ? 'Verified' : 'Unverified'}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(user.created_at).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button 
                  ref={(el) => dropdownRefs.current[user.id] = el}
                  className="text-gray-400 hover:text-gray-500 p-1"
                  onClick={(e) => handleDropdownClick(user.id, e)}
                >
                  <MoreVertical className="h-5 w-5" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* Dropdown Portal */}
      {activeDropdown && (
        <UserActionsDropdown
          user={filteredUsers.find(u => u.id === activeDropdown)!}
          onEditUser={(user) => {
            onEditUser(user);
            setActiveDropdown(null);
          }}
          onQuickStatusChange={(userId, status) => {
            onQuickStatusChange(userId, status);
            setActiveDropdown(null);
          }}
          onQuickRoleChange={(userId, role) => {
            onQuickRoleChange(userId, role);
            setActiveDropdown(null);
          }}
          onQuickPaymentChange={onQuickPaymentChange}
          isCurrentUser={activeDropdown === currentUserId}
        />
      )}
      
      {/* Empty state */}
      {filteredUsers.length === 0 && (
        <div className="text-center py-12">
          <User className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No users found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm ? 'Try adjusting your search terms.' : 'Get started by adding a new user.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default UserTable;