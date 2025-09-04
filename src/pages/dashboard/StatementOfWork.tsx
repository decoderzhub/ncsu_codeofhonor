import React, { useState, useEffect } from 'react';
import { FileText, Download, Plus, Edit, Eye, AlertCircle, Loader, Send, Copy } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import Button from '../../components/Button';

interface Project {
  id: string;
  project_name: string;
  project_type: string;
  status: string;
  intake_form?: {
    business_name: string;
    business_type: string;
    website_type: string;
    project_goals: string[];
    design_preferences: string[];
    special_features: string[];
    timeline: string;
    budget: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    additional_info: string;
  };
}

interface StatementOfWork {
  id: string;
  project_id: string;
  document_type: 'sow' | 'change_order';
  title: string;
  content: string;
  status: 'draft' | 'sent' | 'approved' | 'rejected';
  version: number;
  parent_sow_id?: string;
  meeting_notes?: string;
  additional_context?: string;
  created_at: string;
  updated_at: string;
  project?: Project;
}

const StatementOfWork: React.FC = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [sows, setSows] = useState<StatementOfWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [documentType, setDocumentType] = useState<'sow' | 'change_order'>('sow');
  const [parentSowId, setParentSowId] = useState<string>('');
  const [meetingNotes, setMeetingNotes] = useState('');
  const [additionalContext, setAdditionalContext] = useState('');
  const [showGenerator, setShowGenerator] = useState(false);
  const [viewingSow, setViewingSow] = useState<StatementOfWork | null>(null);
  const [showViewer, setShowViewer] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchProjects();
      fetchSows();
    }
  }, [user]);

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          intake_form:intake_forms(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (err: any) {
      console.error('Error fetching projects:', err);
      setError(err.message);
    }
  };

  const fetchSows = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('statements_of_work')
        .select(`
          *,
          project:projects(
            project_name,
            project_type,
            status
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSows(data || []);
    } catch (err: any) {
      console.error('Error fetching SOWs:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateSow = async () => {
    if (!selectedProject) {
      setError('Please select a project');
      return;
    }

    if (documentType === 'change_order' && !parentSowId) {
      setError('Please select a parent SOW for the change order');
      return;
    }

    setGenerating(true);
    setError('');

    try {
      // Get project details
      const project = projects.find(p => p.id === selectedProject);
      if (!project) {
        throw new Error('Project not found');
      }

      // Prepare context for AI generation
      const context = {
        project: {
          name: project.project_name,
          type: project.project_type,
          status: project.status
        },
        client: project.intake_form ? {
          name: `${project.intake_form.first_name} ${project.intake_form.last_name}`,
          business: project.intake_form.business_name,
          email: project.intake_form.email,
          phone: project.intake_form.phone
        } : null,
        requirements: project.intake_form ? {
          businessType: project.intake_form.business_type,
          websiteType: project.intake_form.website_type,
          goals: project.intake_form.project_goals,
          designPreferences: project.intake_form.design_preferences,
          features: project.intake_form.special_features,
          timeline: project.intake_form.timeline,
          budget: project.intake_form.budget,
          additionalInfo: project.intake_form.additional_info
        } : null,
        meetingNotes: meetingNotes,
        additionalContext: additionalContext,
        documentType: documentType
      };

      // Get parent SOW content if this is a change order
      let parentSowContent = '';
      if (documentType === 'change_order' && parentSowId) {
        const parentSow = sows.find(s => s.id === parentSowId);
        if (parentSow) {
          parentSowContent = parentSow.content;
        }
      }

      // Call OpenAI API
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-sow`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          context,
          parentSowContent,
          documentType
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to generate SOW');
      }

      // Save to database
      const { data: newSow, error: saveError } = await supabase
        .from('statements_of_work')
        .insert({
          project_id: selectedProject,
          document_type: documentType,
          title: result.title,
          content: result.content,
          status: 'draft',
          version: documentType === 'change_order' ? 1 : await getNextVersion(selectedProject),
          parent_sow_id: documentType === 'change_order' ? parentSowId : null,
          meeting_notes: meetingNotes || null,
          additional_context: additionalContext || null
        })
        .select()
        .single();

      if (saveError) throw saveError;

      // Reset form and refresh
      setSelectedProject('');
      setDocumentType('sow');
      setParentSowId('');
      setMeetingNotes('');
      setAdditionalContext('');
      setShowGenerator(false);
      
      await fetchSows();
      
      // Show the generated SOW
      setViewingSow(newSow);
      setShowViewer(true);

    } catch (err: any) {
      console.error('Error generating SOW:', err);
      setError(err.message || 'Failed to generate SOW');
    } finally {
      setGenerating(false);
    }
  };

  const getNextVersion = async (projectId: string): Promise<number> => {
    const projectSows = sows.filter(s => s.project_id === projectId && s.document_type === 'sow');
    return projectSows.length + 1;
  };

  const exportToPdf = async (sow: StatementOfWork) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/export-sow-pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          sowId: sow.id,
          content: sow.content,
          title: sow.title,
          documentType: sow.document_type
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate PDF');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${sow.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('Error exporting PDF:', err);
      alert('Failed to export PDF: ' + err.message);
    }
  };

  const updateSowStatus = async (sowId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('statements_of_work')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', sowId);

      if (error) throw error;

      setSows(sows.map(sow => 
        sow.id === sowId ? { ...sow, status: newStatus as any } : sow
      ));
    } catch (err: any) {
      console.error('Error updating SOW status:', err);
      alert('Failed to update status');
    }
  };

  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content);
    alert('Content copied to clipboard!');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'sent': return 'bg-blue-100 text-blue-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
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

  // Redirect non-admin users
  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <FileText className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-lg font-medium text-gray-900">Admin Access Required</h3>
        <p className="mt-1 text-sm text-gray-500">
          Only administrators can access the Statement of Work generation system.
        </p>
      </div>
    );
  }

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
        <div>
          <h2 className="text-2xl font-bold">Statement of Work Generator</h2>
          <p className="text-gray-600">Generate AI-powered SOWs and change orders for projects</p>
        </div>
        <Button
          variant="primary"
          onClick={() => setShowGenerator(true)}
          className="flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Generate New SOW
        </Button>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-md p-4 flex items-start">
          <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* OpenAI Integration Notice */}
      <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 rounded-md p-4">
        <div className="flex items-start">
          <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
          <div>
            <h3 className="font-medium">AI-Powered Document Generation</h3>
            <p className="text-sm mt-1">
              This system uses OpenAI GPT-4 to generate professional statements of work and change orders based on project requirements and meeting notes.
            </p>
          </div>
        </div>
      </div>

      {/* Generator Modal */}
      {showGenerator && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Generate Statement of Work</h3>
                <button
                  onClick={() => setShowGenerator(false)}
                  className="text-gray-400 hover:text-gray-500"
                  disabled={generating}
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Document Type*
                </label>
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value as any)}
                  className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                  disabled={generating}
                >
                  <option value="sow">Statement of Work</option>
                  <option value="change_order">Change Order</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project*
                </label>
                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                  disabled={generating}
                >
                  <option value="">Select a project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.project_name} ({project.project_type})
                    </option>
                  ))}
                </select>
              </div>

              {documentType === 'change_order' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Parent SOW*
                  </label>
                  <select
                    value={parentSowId}
                    onChange={(e) => setParentSowId(e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                    disabled={generating}
                  >
                    <option value="">Select parent SOW</option>
                    {sows
                      .filter(s => s.document_type === 'sow' && s.project_id === selectedProject)
                      .map((sow) => (
                        <option key={sow.id} value={sow.id}>
                          {sow.title} (v{sow.version})
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Meeting Notes
                </label>
                <textarea
                  value={meetingNotes}
                  onChange={(e) => setMeetingNotes(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                  rows={4}
                  placeholder="Add any meeting notes or discussions that should be included in the SOW..."
                  disabled={generating}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Additional Context
                </label>
                <textarea
                  value={additionalContext}
                  onChange={(e) => setAdditionalContext(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                  rows={3}
                  placeholder="Any additional context, special requirements, or modifications..."
                  disabled={generating}
                />
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> The AI will generate a professional SOW based on the project requirements, 
                  intake form data, and any additional context you provide. Review the generated content before sending to clients.
                </p>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowGenerator(false)}
                disabled={generating}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={generateSow}
                disabled={generating || !selectedProject}
                className="flex items-center"
              >
                {generating ? (
                  <>
                    <Loader size={16} className="animate-spin mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Send size={16} className="mr-2" />
                    Generate {documentType === 'sow' ? 'SOW' : 'Change Order'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* SOW Viewer Modal */}
      {showViewer && viewingSow && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold">{viewingSow.title}</h3>
                  <p className="text-sm text-gray-600">
                    {viewingSow.document_type === 'sow' ? 'Statement of Work' : 'Change Order'} • 
                    Version {viewingSow.version} • 
                    {formatDate(viewingSow.created_at)}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => copyToClipboard(viewingSow.content)}
                    className="text-gray-400 hover:text-gray-600 p-1"
                    title="Copy to clipboard"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => exportToPdf(viewingSow)}
                    className="text-gray-400 hover:text-gray-600 p-1"
                    title="Export to PDF"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setShowViewer(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    ×
                  </button>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="prose max-w-none">
                <div 
                  className="whitespace-pre-wrap text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: viewingSow.content.replace(/\n/g, '<br>') }}
                />
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Status:</span>
                <select
                  value={viewingSow.status}
                  onChange={(e) => updateSowStatus(viewingSow.id, e.target.value)}
                  className={`text-xs px-2 py-1 rounded-full border-0 ${getStatusColor(viewingSow.status)}`}
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <Button
                variant="primary"
                onClick={() => exportToPdf(viewingSow)}
                className="flex items-center"
              >
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* SOWs List */}
      {sows.length > 0 ? (
        <div className="space-y-4">
          {sows.map((sow) => (
            <div key={sow.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="bg-primary-100 text-primary-600 p-3 rounded-lg">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-semibold">{sow.title}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(sow.status)}`}>
                        {sow.status.charAt(0).toUpperCase() + sow.status.slice(1)}
                      </span>
                      {sow.document_type === 'change_order' && (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-800">
                          Change Order
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 text-sm mb-2">
                      {sow.project?.project_name} • Version {sow.version}
                    </p>
                    <p className="text-gray-500 text-xs">
                      Created: {formatDate(sow.created_at)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setViewingSow(sow);
                      setShowViewer(true);
                    }}
                    className="text-gray-400 hover:text-primary-600 p-1"
                    title="View"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => exportToPdf(sow)}
                    className="text-gray-400 hover:text-green-600 p-1"
                    title="Export PDF"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No SOWs generated yet</h3>
          <p className="mt-1 text-sm text-gray-500">
            Generate your first Statement of Work using AI.
          </p>
        </div>
      )}
    </div>
  );
};

export default StatementOfWork;