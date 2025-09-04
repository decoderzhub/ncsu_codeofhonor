import React from 'react';
import { Bell, Lock, Globe, Palette } from 'lucide-react';
import ProtectedContent from '../../components/ProtectedContent';

const Settings: React.FC = () => {
  return (
    <ProtectedContent requireEmailVerification={true}>
      <div>
        <h2 className="text-2xl font-bold mb-6">Settings</h2>
        
        <div className="space-y-6">
          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-medium mb-4 flex items-center">
              <Bell className="mr-2 h-5 w-5 text-primary-500" />
              Notification Preferences
            </h3>
            <div className="space-y-4">
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                <span className="ml-2">Email notifications</span>
              </label>
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                <span className="ml-2">Browser notifications</span>
              </label>
            </div>
          </div>

          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-medium mb-4 flex items-center">
              <Lock className="mr-2 h-5 w-5 text-primary-500" />
              Security Settings
            </h3>
            <div className="space-y-4">
              <button className="text-primary-600 hover:text-primary-700">
                Change Password
              </button>
              <div>
                <label className="flex items-center">
                  <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                  <span className="ml-2">Two-factor authentication</span>
                </label>
              </div>
            </div>
          </div>

          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-medium mb-4 flex items-center">
              <Globe className="mr-2 h-5 w-5 text-primary-500" />
              Language & Region
            </h3>
            <div className="space-y-4">
              <select className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 rounded-md">
                <option>English (US)</option>
                <option>Spanish</option>
                <option>French</option>
              </select>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium mb-4 flex items-center">
              <Palette className="mr-2 h-5 w-5 text-primary-500" />
              Appearance
            </h3>
            <div className="space-y-4">
              <select className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 rounded-md">
                <option>Light</option>
                <option>Dark</option>
                <option>System</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </ProtectedContent>
  );
};

export default Settings;