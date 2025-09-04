import React from 'react';
import { Edit, Check } from 'lucide-react';

interface UserProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'admin' | 'manager' | 'user' | 'developer';
  status: 'active' | 'inactive' | 'suspended';
  payment_status: string;
  created_at: string;
  updated_at: string;
}

interface UserActionsDropdownProps {
  user: UserProfile;
  onEditUser: (user: UserProfile) => void;
  onQuickStatusChange: (userId: string, status: 'active' | 'inactive' | 'suspended') => void;
  onQuickRoleChange: (userId: string, role: 'admin' | 'manager' | 'user' | 'developer') => void;
  onQuickPaymentChange: (userId: string, paymentStatus: string) => void;
  isCurrentUser: boolean;
}

const UserActionsDropdown: React.FC<UserActionsDropdownProps> = ({
  user,
  onEditUser,
  onQuickStatusChange,
  onQuickRoleChange,
  onQuickPaymentChange,
  isCurrentUser
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="fixed inset-0 z-50">
      {/* Invisible backdrop to catch clicks */}
      <div className="absolute inset-0" />
      
      {/* Dropdown menu positioned relative to trigger */}
      <div 
        className="absolute bg-white rounded-md shadow-lg border border-gray-200 min-w-56 max-w-xs"
        onClick={handleClick}
        style={{
          top: 'var(--dropdown-top, 0px)',
          left: 'var(--dropdown-left, 0px)',
          transform: 'translateX(-100%)'
        }}
      >
        <div className="py-1">
          <button
            onClick={() => onEditUser(user)}
            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit User
          </button>
          
          {!isCurrentUser && (
            <>
              <div className="border-t border-gray-100 my-1"></div>
              <div className="px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Quick Status Change
              </div>
              <button
                onClick={() => onQuickStatusChange(user.id, 'active')}
                className={`flex items-center px-4 py-2 text-sm w-full text-left ${
                  user.status === 'active' ? 'text-green-600 bg-green-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {user.status === 'active' && <Check className="h-4 w-4 mr-2" />}
                <span className={user.status !== 'active' ? 'ml-6' : ''}>Active</span>
              </button>
              <button
                onClick={() => onQuickStatusChange(user.id, 'inactive')}
                className={`flex items-center px-4 py-2 text-sm w-full text-left ${
                  user.status === 'inactive' ? 'text-gray-600 bg-gray-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {user.status === 'inactive' && <Check className="h-4 w-4 mr-2" />}
                <span className={user.status !== 'inactive' ? 'ml-6' : ''}>Inactive</span>
              </button>
              <button
                onClick={() => onQuickStatusChange(user.id, 'suspended')}
                className={`flex items-center px-4 py-2 text-sm w-full text-left ${
                  user.status === 'suspended' ? 'text-red-600 bg-red-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {user.status === 'suspended' && <Check className="h-4 w-4 mr-2" />}
                <span className={user.status !== 'suspended' ? 'ml-6' : ''}>Suspended</span>
              </button>
              
              <div className="border-t border-gray-100 my-1"></div>
              <div className="px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Quick Role Change
              </div>
              <button
                onClick={() => onQuickRoleChange(user.id, 'user')}
                className={`flex items-center px-4 py-2 text-sm w-full text-left ${
                  user.role === 'user' ? 'text-gray-600 bg-gray-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {user.role === 'user' && <Check className="h-4 w-4 mr-2" />}
                <span className={user.role !== 'user' ? 'ml-6' : ''}>User</span>
              </button>
              <button
                onClick={() => onQuickRoleChange(user.id, 'manager')}
                className={`flex items-center px-4 py-2 text-sm w-full text-left ${
                  user.role === 'manager' ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {user.role === 'manager' && <Check className="h-4 w-4 mr-2" />}
                <span className={user.role !== 'manager' ? 'ml-6' : ''}>Manager</span>
              </button>
              <button
                onClick={() => onQuickRoleChange(user.id, 'developer')}
                className={`flex items-center px-4 py-2 text-sm w-full text-left ${
                  user.role === 'developer' ? 'text-green-600 bg-green-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {user.role === 'developer' && <Check className="h-4 w-4 mr-2" />}
                <span className={user.role !== 'developer' ? 'ml-6' : ''}>Developer</span>
              </button>
              <button
                onClick={() => onQuickRoleChange(user.id, 'admin')}
                className={`flex items-center px-4 py-2 text-sm w-full text-left ${
                  user.role === 'admin' ? 'text-purple-600 bg-purple-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {user.role === 'admin' && <Check className="h-4 w-4 mr-2" />}
                <span className={user.role !== 'admin' ? 'ml-6' : ''}>Admin</span>
              </button>
              
              <div className="border-t border-gray-100 my-1"></div>
              <div className="px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
                Quick Payment Status
              </div>
              <button
                onClick={() => onQuickPaymentChange(user.id, 'free_plan')}
                className={`flex items-center px-4 py-2 text-sm w-full text-left ${
                  user.payment_status === 'free_plan' ? 'text-emerald-600 bg-emerald-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {user.payment_status === 'free_plan' && <Check className="h-4 w-4 mr-2" />}
                <span className={user.payment_status !== 'free_plan' ? 'ml-6' : ''}>Free Plan</span>
              </button>
              <button
                onClick={() => onQuickPaymentChange(user.id, 'basic_launch')}
                className={`flex items-center px-4 py-2 text-sm w-full text-left ${
                  user.payment_status === 'basic_launch' ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {user.payment_status === 'basic_launch' && <Check className="h-4 w-4 mr-2" />}
                <span className={user.payment_status !== 'basic_launch' ? 'ml-6' : ''}>Basic Launch</span>
              </button>
              <button
                onClick={() => onQuickPaymentChange(user.id, 'business_builder')}
                className={`flex items-center px-4 py-2 text-sm w-full text-left ${
                  user.payment_status === 'business_builder' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {user.payment_status === 'business_builder' && <Check className="h-4 w-4 mr-2" />}
                <span className={user.payment_status !== 'business_builder' ? 'ml-6' : ''}>Business Builder</span>
              </button>
              <button
                onClick={() => onQuickPaymentChange(user.id, 'mission_critical')}
                className={`flex items-center px-4 py-2 text-sm w-full text-left ${
                  user.payment_status === 'mission_critical' ? 'text-gold-600 bg-gold-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {user.payment_status === 'mission_critical' && <Check className="h-4 w-4 mr-2" />}
                <span className={user.payment_status !== 'mission_critical' ? 'ml-6' : ''}>Mission Critical</span>
              </button>
              <button
                onClick={() => onQuickPaymentChange(user.id, 'unpaid')}
                className={`flex items-center px-4 py-2 text-sm w-full text-left ${
                  user.payment_status === 'unpaid' ? 'text-gray-600 bg-gray-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {user.payment_status === 'unpaid' && <Check className="h-4 w-4 mr-2" />}
                <span className={user.payment_status !== 'unpaid' ? 'ml-6' : ''}>No Payment</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserActionsDropdown;