import React, { useState, useEffect } from 'react';
import { Key, Plus, Copy, RefreshCw, Eye, EyeOff, Trash2, AlertCircle, Shield } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import ProtectedContent from '../../components/ProtectedContent';
import Button from '../../components/Button';

interface SecureKey {
  id: string;
  user_id: string;
  project_id: string;
  key_name: string;
  key_type: 'api_key' | 'website_login' | 'database_password' | 'ftp_credentials' | 'other';
  key_value: string;
  username: string;
  password_value: string;
  url: string;
  description: string;
  last_accessed: string;
  created_at: string;
  updated_at: string;
  project?: {
    project_name: string;
  };
}

interface Project {
  id: string;
  project_name: string;
}

const SecureKeys: React.FC = () => {
  const { user } = useAuth();
  const [keys, setKeys] = useState<SecureKey[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    key_name: '',
    key_type: 'api_key' as const,
    key_value: '',
    username: '',
    password_value: '',
    url: '',
    description: '',
    project_id: ''
  });

  useEffect(() => {
    if (user) {
      fetchKeys();
      fetchProjects();
    }
  }, [user]);

  const fetchKeys = async () => {
    try {
      setLoading(true);
      setError('');

      let query = supabase
        .from('secure_keys')
        .select(`
          *,
          project:projects(
            project_name
          )
        `)
        .order('created_at', { ascending: false });

      // If not admin, only show user's own keys
      if (user!.role !== 'admin') {
        query = query.eq('user_id', user!.id);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) {
        throw fetchError;
      }

      setKeys(data || []);
    } catch (err: any) {
      console.error('Error fetching secure keys:', err);
      setError(err.message || 'Failed to load secure keys');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      let query = supabase
        .from('projects')
        .select('id, project_name')
        .order('project_name');

      // If not admin, only show user's own projects
      if (user!.role !== 'admin') {
        query = query.eq('user_id', user!.id);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      setProjects(data || []);
    } catch (err: any) {
      console.error('Error fetching projects:', err);
    }
  };

  const sendOtpForVerification = async () => {
    setSendingOtp(true);
    setError('');

    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-verification-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ email: user!.email }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to send verification code');
      }

      alert('Verification code sent to your email!');
    } catch (err: any) {
      setError(err.message || 'Failed to send verification code');
    } finally {
      setSendingOtp(false);
    }
  };

  const verifyOtpCode = async () => {
    if (!otpCode || otpCode.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }

    setVerifyingOtp(true);
    setError('');

    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ email: user!.email, code: otpCode }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Invalid verification code');
      }

      setOtpVerified(true);
      setOtpCode('');
    } catch (err: any) {
      setError(err.message || 'Invalid verification code');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleAddKey = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { error } = await supabase
        .from('secure_keys')
        .insert({
          user_id: user!.id,
          project_id: formData.project_id || null,
          key_name: formData.key_name,
          key_type: formData.key_type,
          key_value: formData.key_value,
          username: formData.username,
          password_value: formData.password_value,
          url: formData.url,
          description: formData.description
        });

      if (error) {
        throw error;
      }

      // Reset form
      setFormData({
        key_name: '',
        key_type: 'api_key',
        key_value: '',
        username: '',
        password_value: '',
        url: '',
        description: '',
        project_id: ''
      });
      setShowAddForm(false);
      
      // Refresh keys
      await fetchKeys();
    } catch (err: any) {
      console.error('Error adding secure key:', err);
      setError(err.message || 'Failed to add secure key');
    }
  };

  const deleteKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to delete this secure key?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('secure_keys')
        .delete()
        .eq('id', keyId);

      if (error) {
        throw error;
      }

      setKeys(keys.filter(k => k.id !== keyId));
    } catch (err: any) {
      console.error('Error deleting key:', err);
      alert('Failed to delete secure key');
    }
  };

  const toggleKeyVisibility = (keyId: string) => {
    const newVisibleKeys = new Set(visibleKeys);
    if (newVisibleKeys.has(keyId)) {
      newVisibleKeys.delete(keyId);
    } else {
      newVisibleKeys.add(keyId);
    }
    setVisibleKeys(newVisibleKeys);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const getKeyTypeColor = (type: string) => {
    switch (type) {
      case 'api_key':
        return 'bg-blue-100 text-blue-800';
      case 'website_login':
        return 'bg-green-100 text-green-800';
      case 'database_password':
        return 'bg-purple-100 text-purple-800';
      case 'ftp_credentials':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <ProtectedContent requireEmailVerification={true}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </ProtectedContent>
    );
  }

  // OTP Verification Required
  if (!otpVerified) {
    return (
      <ProtectedContent requireEmailVerification={true}>
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <Shield className="mx-auto h-12 w-12 text-primary-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">Security Verification Required</h2>
            <p className="text-gray-600">
              To access secure keys and passwords, please verify your identity with an email verification code.
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-md p-4 flex items-start">
              <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-white rounded-lg shadow p-6">
            <div className="mb-4">
              <Button
                variant="primary"
                onClick={sendOtpForVerification}
                disabled={sendingOtp}
                fullWidth
              >
                {sendingOtp ? 'Sending...' : 'Send Verification Code'}
              </Button>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Verification Code
              </label>
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full border border-gray-300 rounded-md p-2 text-center tracking-widest"
                placeholder="000000"
                maxLength={6}
              />
            </div>

            <Button
              variant="primary"
              onClick={verifyOtpCode}
              disabled={verifyingOtp || otpCode.length !== 6}
              fullWidth
            >
              {verifyingOtp ? 'Verifying...' : 'Verify Code'}
            </Button>
          </div>
        </div>
      </ProtectedContent>
    );
  }

  return (
    <ProtectedContent requireEmailVerification={true}>
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Secure Keys</h2>
          <Button
            variant="primary"
            onClick={() => setShowAddForm(true)}
            className="flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Secure Key
          </Button>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-md p-4 flex items-start">
            <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Security Warning */}
        <div className="mb-6 bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                Keep your secure keys safe. Never share them or commit them to version control. All sensitive data is encrypted in our database.
              </p>
            </div>
          </div>
        </div>

        {/* Add Key Form */}
        {showAddForm && (
          <div className="mb-8 bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Add New Secure Key</h3>
            
            <form onSubmit={handleAddKey}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Key Name*
                  </label>
                  <input
                    type="text"
                    value={formData.key_name}
                    onChange={(e) => setFormData({ ...formData, key_name: e.target.value })}
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="e.g., Production API Key"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Key Type*
                  </label>
                  <select
                    value={formData.key_type}
                    onChange={(e) => setFormData({ ...formData, key_type: e.target.value as any })}
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                    required
                  >
                    <option value="api_key">API Key</option>
                    <option value="website_login">Website Login</option>
                    <option value="database_password">Database Password</option>
                    <option value="ftp_credentials">FTP Credentials</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project (Optional)
                  </label>
                  <select
                    value={formData.project_id}
                    onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">No specific project</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.project_name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="https://example.com"
                  />
                </div>
              </div>

              {formData.key_type === 'website_login' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Username*
                    </label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Password*
                    </label>
                    <input
                      type="password"
                      value={formData.password_value}
                      onChange={(e) => setFormData({ ...formData, password_value: e.target.value })}
                      className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                      required
                    />
                  </div>
                </div>
              ) : (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Key Value*
                  </label>
                  <input
                    type="password"
                    value={formData.key_value}
                    onChange={(e) => setFormData({ ...formData, key_value: e.target.value })}
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                    required
                  />
                </div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                  rows={3}
                  placeholder="Additional notes about this key..."
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Add Secure Key
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Keys List */}
        {keys.length > 0 ? (
          <div className="space-y-4">
            {keys.map((key) => (
              <div key={key.id} className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <Key className="h-5 w-5 text-primary-500 mr-2" />
                    <h3 className="text-lg font-medium">{key.key_name}</h3>
                    <span className={`ml-3 px-2 py-1 text-xs font-medium rounded-full ${getKeyTypeColor(key.key_type)}`}>
                      {key.key_type.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {(user?.role === 'admin' || key.user_id === user?.id) && (
                      <button
                        onClick={() => deleteKey(key.id)}
                        className="p-2 text-gray-400 hover:text-red-500"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {key.key_type === 'website_login' ? (
                    <>
                      <div>
                        <p className="text-sm text-gray-500">Username</p>
                        <div className="flex items-center mt-1">
                          <p className="font-mono">{key.username}</p>
                          <button
                            onClick={() => copyToClipboard(key.username)}
                            className="ml-2 p-1 text-gray-400 hover:text-gray-500"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Password</p>
                        <div className="flex items-center mt-1">
                          <p className="font-mono">
                            {visibleKeys.has(key.id) ? key.password_value : '••••••••'}
                          </p>
                          <button
                            onClick={() => toggleKeyVisibility(key.id)}
                            className="ml-2 p-1 text-gray-400 hover:text-gray-500"
                          >
                            {visibleKeys.has(key.id) ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() => copyToClipboard(key.password_value)}
                            className="ml-1 p-1 text-gray-400 hover:text-gray-500"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-500">Key Value</p>
                      <div className="flex items-center mt-1">
                        <p className="font-mono">
                          {visibleKeys.has(key.id) ? key.key_value : '••••••••••••••••••••••••••••••••'}
                        </p>
                        <button
                          onClick={() => toggleKeyVisibility(key.id)}
                          className="ml-2 p-1 text-gray-400 hover:text-gray-500"
                        >
                          {visibleKeys.has(key.id) ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button
                          onClick={() => copyToClipboard(key.key_value)}
                          className="ml-1 p-1 text-gray-400 hover:text-gray-500"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                  
                  {key.url && (
                    <div>
                      <p className="text-sm text-gray-500">URL</p>
                      <a
                        href={key.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-700 mt-1 block"
                      >
                        {key.url}
                      </a>
                    </div>
                  )}
                  
                  {key.project && (
                    <div>
                      <p className="text-sm text-gray-500">Project</p>
                      <p className="mt-1">{key.project.project_name}</p>
                    </div>
                  )}
                  
                  <div>
                    <p className="text-sm text-gray-500">Created</p>
                    <p className="mt-1">{formatDate(key.created_at)}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500">Last Accessed</p>
                    <p className="mt-1">{formatDate(key.last_accessed)}</p>
                  </div>
                </div>
                
                {key.description && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-500">Description</p>
                    <p className="mt-1 text-gray-700">{key.description}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Key className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No secure keys yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Add your first secure key to get started.
            </p>
          </div>
        )}
      </div>
    </ProtectedContent>
  );
};

export default SecureKeys;