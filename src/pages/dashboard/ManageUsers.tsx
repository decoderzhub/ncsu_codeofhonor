import React, { useState, useEffect } from 'react';
import { UserPlus } from 'lucide-react';
import Button from '../../components/Button';
import UserTable from '../../components/users/UserTable';
import UserSearch from '../../components/users/UserSearch';
import AddUserModal from '../../components/users/AddUserModal';
import EditUserModal from '../../components/users/EditUserModal';
import { useUsers } from '../../hooks/useUsers';
import { useAuth } from '../../hooks/useAuth';

const ManageUsers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  
  const { user: currentUser } = useAuth();
  const {
    users,
    error,
    fetchUsers,
    addUser,
    updateUser,
    updateUserStatus,
    updateUserRole,
    updateUserPaymentStatus
  } = useUsers();

  // Close dropdown when clicking outside or on escape
  useEffect(() => {
    const handleClickOutside = () => setActiveDropdown(null);
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveDropdown(null);
    };
    
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleAddUser = async (userData: {
    email: string;
    firstName: string;
    lastName: string;
    role: 'user' | 'manager' | 'developer';
  }) => {
    try {
      await addUser(userData);
      alert('User created successfully! The user can now log in with their email address.');
    } catch (error: any) {
      console.error('Error creating user:', error);
      alert('Error creating user: ' + error.message);
      throw error; // Re-throw to prevent modal from closing
    }
  };

  const handleEditUser = async (userData: any) => {
    try {
      await updateUser(userData);
      alert('User updated successfully!');
    } catch (error: any) {
      console.error('Error updating user:', error);
      alert('Error updating user: ' + error.message);
      throw error; // Re-throw to prevent modal from closing
    }
  };

  const handleQuickStatusChange = async (userId: string, newStatus: 'active' | 'inactive' | 'suspended') => {
    try {
      await updateUserStatus(userId, newStatus);
    } catch (error: any) {
      console.error('Error updating user status:', error);
      alert('Error updating user status: ' + error.message);
    }
  };

  const handleQuickRoleChange = async (userId: string, newRole: 'admin' | 'manager' | 'user' | 'developer') => {
    try {
      await updateUserRole(userId, newRole);
    } catch (error: any) {
      console.error('Error updating user role:', error);
      alert('Error updating user role: ' + error.message);
    }
  };

  const handleQuickPaymentChange = async (userId: string, newPaymentStatus: string) => {
    try {
      await updateUserPaymentStatus(userId, newPaymentStatus);
    } catch (error: any) {
      console.error('Error updating user payment status:', error);
      alert('Error updating user payment status: ' + error.message);
    }
  };

  const openEditModal = (user: any) => {
    setEditingUser(user);
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingUser(null);
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="text-red-600 mb-4">
          <svg className="h-12 w-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Users</h3>
        <p className="text-gray-600 mb-4 text-center">{error}</p>
        <Button variant="primary" onClick={fetchUsers}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 flex-shrink-0">
        <h2 className="text-2xl font-bold">Manage Users</h2>
        <Button
          variant="primary"
          onClick={() => setShowAddUser(true)}
          className="flex items-center"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Table Container */}
      <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col min-h-0 relative">
        <UserSearch 
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />
        
        <UserTable
          users={users}
          searchTerm={searchTerm}
          activeDropdown={activeDropdown}
          setActiveDropdown={setActiveDropdown}
          onEditUser={openEditModal}
          onQuickStatusChange={handleQuickStatusChange}
          onQuickRoleChange={handleQuickRoleChange}
          onQuickPaymentChange={handleQuickPaymentChange}
          currentUserId={currentUser?.id}
        />
      </div>

      {/* Modals */}
      <AddUserModal
        isOpen={showAddUser}
        onClose={() => setShowAddUser(false)}
        onSubmit={handleAddUser}
      />

      <EditUserModal
        isOpen={showEditModal}
        user={editingUser}
        onClose={closeEditModal}
        onSubmit={handleEditUser}
        isCurrentUser={editingUser?.id === currentUser?.id}
      />
    </div>
  );
};

export default ManageUsers;