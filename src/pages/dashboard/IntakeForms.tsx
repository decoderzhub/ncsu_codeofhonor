import React, { useState, useEffect } from 'react';
import { FileText, Eye, Calendar, User, Mail, Phone, ArrowRight, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/Button';

interface IntakeForm {
  id: string;
  business_name: string;
  business_type: string;
  project_goals: string[];
  website_type: string;
  design_preferences: string[];
  color_preferences: string[];
  content_available: string;
  existing_website: string;
  special_features: string[];
  timeline: string;
  budget: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  vet_status: string;
  additional_info: string;
  status: string;
  created_at: string;
  updated_at: string;
  project_id: string;
}

const IntakeForms: React.FC = () => {
  const [forms, setForms] = useState<IntakeForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedForm, setSelectedForm] = useState<IntakeForm | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [convertingForm, setConvertingForm] = useState<IntakeForm | null>(null);
  const [projectName, setProjectName] = useState('');
  const [isConverting, setIsConverting] = useState(false);
  const { user, session } = useAuth(); // Get session from context

  useEffect(() => {
    fetchForms();
  }, []);

  const fetchForms = async () => {
    try {
      const { data, error } = await supabase
        .from('intake_forms')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching forms:', error);
      } else {
        setForms(data || []);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateFormStatus = async (formId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('intake_forms')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', formId);

      if (error) {
        console.error('Error updating status:', error);
      } else {
        setForms(forms.map(form => 
          form.id === formId ? { ...form, status: newStatus } : form
        ));
        if (selectedForm && selectedForm.id === formId) {
          setSelectedForm({ ...selectedForm, status: newStatus });
        }
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleConvertToProject = async () => {
    if (!convertingForm || !session) return;

    setIsConverting(true);

    try {
      // Call the Edge Function to convert intake to project using session from context
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/convert-intake-to-project`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          intakeFormId: convertingForm.id,
          projectName: projectName || convertingForm.business_name,
          assignedAdminId: user?.id
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to convert intake to project');
      }

      // Update local state
      setForms(forms.map(form => 
        form.id === convertingForm.id 
          ? { ...form, status: 'in_progress', project_id: result.project.id }
          : form
      ));

      // Close modals and reset state
      setShowConvertModal(false);
      setConvertingForm(null);
      setProjectName('');
      
      alert('Intake form successfully converted to project!');
    } catch (error: any) {
      console.error('Error converting to project:', error);
      alert('Error converting to project: ' + error.message);
    } finally {
      setIsConverting(false);
    }
  };

  const openConvertModal = (form: IntakeForm) => {
    setConvertingForm(form);
    setProjectName(form.business_name);
    setShowConvertModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Intake Forms</h2>
        <div className="text-sm text-gray-500">
          {forms.length} total submissions
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Business
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Budget
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submitted
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {forms.map((form) => (
                <tr key={form.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <FileText className="h-5 w-5 text-gray-400 mr-3" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {form.business_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {form.business_type}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {form.first_name} {form.last_name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {form.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {form.website_type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {form.budget}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={form.status}
                      onChange={(e) => updateFormStatus(form.id, e.target.value)}
                      className={`text-xs px-2 py-1 rounded-full border-0 ${getStatusColor(form.status)}`}
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(form.created_at)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setSelectedForm(form);
                          setShowModal(true);
                        }}
                        className="text-primary-600 hover:text-primary-900 flex items-center"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </button>
                      
                      {form.status === 'pending' && !form.project_id && (
                        <button
                          onClick={() => openConvertModal(form)}
                          className="text-green-600 hover:text-green-900 flex items-center"
                        >
                          <ArrowRight className="h-4 w-4 mr-1" />
                          Convert to Project
                        </button>
                      )}
                      
                      {form.project_id && (
                        <div className="flex items-center text-green-600">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          <span className="text-xs">Project Created</span>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Convert to Project Modal */}
      {showConvertModal && convertingForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">Convert to Project</h3>
            
            <div className="mb-4">
              <p className="text-gray-600 mb-4">
                Convert "{convertingForm.business_name}" intake form to an active project.
              </p>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter project name"
                />
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
                <p className="text-sm text-blue-800">
                  This will create a new project and update the intake form status to "In Progress".
                </p>
              </div>
            </div>
            
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowConvertModal(false);
                  setConvertingForm(null);
                  setProjectName('');
                }}
                disabled={isConverting}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleConvertToProject}
                disabled={isConverting || !projectName.trim()}
              >
                {isConverting ? 'Converting...' : 'Convert to Project'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {showModal && selectedForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">
                  {selectedForm.business_name} - Project Details
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Contact Information */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Contact Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <User className="h-4 w-4 text-gray-400 mr-2" />
                    <span>{selectedForm.first_name} {selectedForm.last_name}</span>
                  </div>
                  <div className="flex items-center">
                    <Mail className="h-4 w-4 text-gray-400 mr-2" />
                    <a href={`mailto:${selectedForm.email}`} className="text-primary-600 hover:text-primary-700">
                      {selectedForm.email}
                    </a>
                  </div>
                  {selectedForm.phone && (
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 text-gray-400 mr-2" />
                      <a href={`tel:${selectedForm.phone}`} className="text-primary-600 hover:text-primary-700">
                        {selectedForm.phone}
                      </a>
                    </div>
                  )}
                  <div className="flex items-center">
                    <span className="text-sm text-gray-500 mr-2">Veteran Status:</span>
                    <span>{selectedForm.vet_status}</span>
                  </div>
                </div>
              </div>

              {/* Business Information */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Business Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500">Business Type:</span>
                    <p>{selectedForm.business_type}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Website Type:</span>
                    <p>{selectedForm.website_type}</p>
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-sm text-gray-500">Business Goals:</span>
                    <p>{selectedForm.project_goals.join(', ')}</p>
                  </div>
                </div>
              </div>

              {/* Project Details */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Project Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500">Timeline:</span>
                    <p>{selectedForm.timeline}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Budget:</span>
                    <p>{selectedForm.budget}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Existing Website:</span>
                    <p>{selectedForm.existing_website}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Content Available:</span>
                    <p>{selectedForm.content_available}</p>
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-sm text-gray-500">Special Features:</span>
                    <p>{selectedForm.special_features.join(', ')}</p>
                  </div>
                </div>
              </div>

              {/* Design Preferences */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Design Preferences</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-500">Design Style:</span>
                    <p>{selectedForm.design_preferences.join(', ')}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">Color Preferences:</span>
                    <p>{selectedForm.color_preferences.join(', ')}</p>
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              {selectedForm.additional_info && (
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Additional Information</h4>
                  <p className="text-gray-700">{selectedForm.additional_info}</p>
                </div>
              )}

              {/* Submission Details */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>Submitted: {formatDate(selectedForm.created_at)}</span>
                  <span>ID: {selectedForm.id}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IntakeForms;