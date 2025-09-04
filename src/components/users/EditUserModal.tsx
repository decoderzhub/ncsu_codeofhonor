import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import Button from '../Button';

interface UserProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'admin' | 'manager' | 'user' | 'developer';
  status: 'active' | 'inactive' | 'suspended';
  email_verified: boolean;
  created_at: string;
  updated_at: string;
}

interface EditUserModalProps {
  isOpen: boolean;
  user: UserProfile | null;
  onClose: () => void;
  onSubmit: (userData: UserProfile) => Promise<void>;
  isCurrentUser: boolean;
}

const EditUserModal: React.FC<EditUserModalProps> = ({ 
  isOpen, 
  user, 
  onClose, 
  onSubmit, 
  isCurrentUser 
}) => {
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setEditingUser({ ...user });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingUser) return;

    setIsSubmitting(true);
    
    try {
      await onSubmit(editingUser);
      onClose();
    } catch (error) {
      // Error handling is done in parent component
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !editingUser) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Edit User</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500"
            disabled={isSubmitting}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                value={editingUser.first_name}
                onChange={(e) => setEditingUser({ ...editingUser, first_name: e.target.value })}
                disabled={isSubmitting}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                value={editingUser.last_name}
                onChange={(e) => setEditingUser({ ...editingUser, last_name: e.target.value })}
                disabled={isSubmitting}
                required
              />
            </div>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              className="w-full border border-gray-300 rounded-md p-2 bg-gray-50"
              value={editingUser.email}
              disabled
            />
            <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <select
              className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
              value={editingUser.role}
              onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as any })}
              disabled={isCurrentUser || isSubmitting}
            >
              <option value="user">User</option>
              <option value="manager">Manager</option>
              <option value="developer">Developer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
              value={editingUser.status}
              onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as any })}
              disabled={isCurrentUser || isSubmitting}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Verification Status
            </label>
            <div className="flex items-center p-2 bg-gray-50 rounded-md">
              <span className={`text-sm ${editingUser.email_verified ? 'text-green-700' : 'text-red-700'}`}>
                {editingUser.email_verified ? '✓ Email Verified' : '✗ Email Not Verified'}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Email verification status is managed automatically
            </p>
          </div>
          
          {isCurrentUser && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
              <p className="text-sm text-blue-800">
                You cannot change your own role or status.
              </p>
            </div>
          )}
          
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserModal;