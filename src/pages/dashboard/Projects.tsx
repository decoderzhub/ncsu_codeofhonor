import React, { useState, useEffect } from 'react';
import { FolderOpen, Plus, Eye, Calendar, User, AlertCircle, Clock, CheckCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import ProtectedContent from '../../components/ProtectedContent';
import ProjectTimeline from '../../components/ProjectTimeline';
import Button from '../../components/Button';

interface Milestone {
  id: string;
  milestone_order: number;
  title: string;
  description: string;
  day_label: string;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  start_date: string;
  target_date: string;
  completion_date: string;
  notes: string;
}

interface Project {
  id: string;
  project_name: string;
  project_type: string;
  status: 'active' | 'completed' | 'on_hold' | 'cancelled';
  progress_percentage: number;
  current_milestone: number;
  total_milestones: number;
  start_date: string;
  target_completion_date: string;
  actual_completion_date: string;
  project_url: string;
  staging_url: string;
  created_at: string;
  updated_at: string;
  intake_form_id: string;
  user_id: string;
  assigned_admin_id: string;
  milestones?: Milestone[];
}

interface IntakeForm {
  id: string;
  business_name: string;
  business_type: string;
  website_type: string;
  timeline: string;
  budget: string;
  status: string;
  created_at: string;
  project_id: string;
  email: string;
}

const Projects: React.FC = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [intakeForms, setIntakeForms] = useState<IntakeForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showTimeline, setShowTimeline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch projects with milestones
      let projectsQuery;
      
      if (user!.role === 'admin') {
        // Admin sees all projects
        projectsQuery = supabase
          .from('projects')
          .select(`
            *,
            milestones:project_milestones(*, files(*))
          `)
          .order('created_at', { ascending: false });
      } else {
        // For regular users, we'll fetch projects and then filter
        projectsQuery = supabase
          .from('projects')
          .select(`
            *,
            milestones:project_milestones(*, files(*))
          `)
          .order('created_at', { ascending: false });
      }

      const { data: projectsData, error: projectsError } = await projectsQuery;

      if (projectsError) {
        console.error('Projects query error:', projectsError);
        throw projectsError;
      }

      console.log('📊 Raw projects data:', projectsData);

      // For non-admin users, filter projects by user association
      let userProjects = projectsData || [];
      
      if (user!.role !== 'admin') {
        // Get intake forms for this user to find associated projects
        const { data: userIntakeForms } = await supabase
          .from('intake_forms')
          .select('id, project_id')
          .eq('email', user!.email);

        const userProjectIds = new Set([
          // Projects directly assigned to user
          ...userProjects.filter(p => p.user_id === user!.id).map(p => p.id),
          // Projects linked to user's intake forms
          ...userIntakeForms?.filter(f => f.project_id).map(f => f.project_id) || []
        ]);

        userProjects = userProjects.filter(p => userProjectIds.has(p.id));
      }

      // Sort milestones by order
      userProjects.forEach(project => {
        if (project.milestones) {
          project.milestones.sort((a: Milestone, b: Milestone) => a.milestone_order - b.milestone_order);
        }
      });

      console.log('📊 Filtered projects for user:', userProjects);

      // For regular users, also fetch intake forms that haven't been converted yet
      let intakeData: IntakeForm[] = [];
      if (user!.role !== 'admin') {
        const { data: intakeFormsData, error: intakeError } = await supabase
          .from('intake_forms')
          .select('*')
          .eq('email', user!.email)
          .is('project_id', null)
          .order('created_at', { ascending: false });

        if (intakeError) {
          console.error('Intake forms query error:', intakeError);
          throw intakeError;
        }

        intakeData = intakeFormsData || [];
      }

      console.log('📋 Intake forms data:', intakeData);

      setProjects(userProjects);
      setIntakeForms(intakeData);

      // Refresh selectedProject reference with fresh data
      if (selectedProject) {
        const updated = userProjects.find(p => p.id === selectedProject.id);
        if (updated) {
          setSelectedProject(updated);
        }
      }
    } catch (err: any) {
      console.error('Error fetching user data:', err);
      setError(err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMilestone = async (milestoneId: string, updates: Partial<Milestone>) => {
    try {
      const { error } = await supabase
        .from('project_milestones')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', milestoneId);

      if (error) {
        throw error;
      }

      // Refresh projects to get updated data
      await fetchUserData();
    } catch (error) {
      console.error('Error updating milestone:', error);
      throw error;
    }
  };

  const handleRefreshProject = async (projectId: string) => {
    setRefreshing(true);
    try {
      // Call the function to create/update milestones for this project
      const { error } = await supabase.rpc('create_default_milestones', {
        project_id_param: projectId
      });

      if (error) {
        throw error;
      }

      // Refresh the data
      await fetchUserData();
      
      alert('Project milestones have been refreshed!');
    } catch (error: any) {
      console.error('Error refreshing project:', error);
      alert('Failed to refresh project: ' + error.message);
    } finally {
      setRefreshing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'on_hold':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString();
  };

  const shouldShowPaymentWarning = () => {
    // Check if user has any valid payment status
    const validPaymentStatuses = ['free_plan', 'basic_launch', 'business_builder', 'mission_critical'];
    return user?.role !== 'admin' && !validPaymentStatuses.includes(user?.paymentStatus || '');
  };

  const getCurrentMilestoneInfo = (project: Project) => {
    if (!project.milestones || project.milestones.length === 0) {
      return { title: 'No milestones', status: 'pending' };
    }

    const currentMilestone = project.milestones.find(m => m.milestone_order === project.current_milestone);
    if (currentMilestone) {
      return { title: currentMilestone.title, status: currentMilestone.status };
    }

    // If current milestone is beyond the last milestone, project is complete
    if (project.current_milestone > project.milestones.length) {
      return { title: 'Project Complete', status: 'completed' };
    }

    return { title: 'Unknown', status: 'pending' };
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

  return (
    <ProtectedContent requireEmailVerification={true}>
      <div>
        {showTimeline && selectedProject ? (
          // Timeline View
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">{selectedProject.project_name}</h2>
                <p className="text-gray-600">Project Timeline & Milestones</p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setShowTimeline(false);
                  setSelectedProject(null);
                }}
              >
                ← Back to Projects
              </Button>
            </div>

            <ProjectTimeline
              projectId={selectedProject.id}
              milestones={selectedProject.milestones || []}
              currentMilestone={selectedProject.current_milestone}
              onUpdateMilestone={handleUpdateMilestone}
              onRefresh={fetchUserData}
              isEditable={true}
            />
          </div>
        ) : (
          // Projects List View
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">
                {user?.role === 'admin' ? 'All Projects' : 'My Projects'}
              </h2>
              <Button
                variant="primary"
                to="/intake"
                className="flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Project Request
              </Button>
            </div>

            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-md p-4 flex items-start">
                <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Payment Status Warning - Only for non-admin users */}
            {shouldShowPaymentWarning() && (
              <div className="mb-6 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-md p-4">
                <div className="flex items-start">
                  <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
                  <div>
                    <h3 className="font-medium">Payment Required</h3>
                    <p className="text-sm mt-1">
                      To activate your projects and access full features, please select a payment plan.
                    </p>
                    <Button
                      variant="primary"
                      size="sm"
                      to="/dashboard/payments"
                      className="mt-2"
                    >
                      View Payment Plans
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Active Projects */}
            {projects.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4">
                  {user?.role === 'admin' ? 'All Projects' : 'Active Projects'}
                </h3>
                <div className="grid gap-6">
                  {projects.map((project) => {
                    const currentMilestoneInfo = getCurrentMilestoneInfo(project);
                    const hasMilestones = project.milestones && project.milestones.length > 0;
                    
                    return (
                      <div
                        key={project.id}
                        className={`border border-gray-200 rounded-lg p-6 transition-shadow bg-white ${
                          shouldShowPaymentWarning() 
                            ? 'opacity-60 hover:shadow-sm' 
                            : 'hover:shadow-md'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center">
                            <FolderOpen className={`h-6 w-6 mr-3 ${
                              shouldShowPaymentWarning() ? 'text-gray-400' : 'text-primary-500'
                            }`} />
                            <div>
                              <h4 className={`text-lg font-medium ${
                                shouldShowPaymentWarning() ? 'text-gray-600' : 'text-gray-900'
                              }`}>
                                {project.project_name}
                              </h4>
                              <p className="text-sm text-gray-500">
                                {project.project_type} • Started {formatDate(project.start_date)}
                              </p>
                              {user?.role === 'admin' && project.user_id && (
                                <p className="text-sm text-gray-500">
                                  User ID: {project.user_id}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(project.status)}`}>
                              {project.status.replace('_', ' ')}
                            </span>
                            
                            {user?.role === 'admin' && !hasMilestones && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleRefreshProject(project.id)}
                                disabled={refreshing}
                                className="flex items-center"
                              >
                                <RefreshCw className={`h-4 w-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
                                Setup Milestones
                              </Button>
                            )}
                            
                            {!shouldShowPaymentWarning() && hasMilestones && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedProject(project);
                                  setShowTimeline(true);
                                }}
                                className="flex items-center"
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                Timeline
                              </Button>
                            )}
                          </div>
                        </div>

                        {shouldShowPaymentWarning() && (
                          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                            <div className="flex items-start">
                              <AlertCircle size={16} className="text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                              <p className="text-sm text-yellow-800">
                                This project is disabled until payment is completed. Select a payment plan to activate all features.
                              </p>
                            </div>
                          </div>
                        )}

                        {!shouldShowPaymentWarning() && hasMilestones && (
                          <>
                            {/* Current Milestone */}
                            <div className="mt-4 flex items-center justify-between">
                              <div className="flex items-center">
                                <div className="flex items-center mr-4">
                                  {currentMilestoneInfo.status === 'completed' ? (
                                    <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                                  ) : currentMilestoneInfo.status === 'in_progress' ? (
                                    <Clock className="h-5 w-5 text-blue-500 mr-2" />
                                  ) : (
                                    <div className="h-5 w-5 rounded-full border-2 border-gray-300 mr-2"></div>
                                  )}
                                  <span className="text-sm text-gray-600">
                                    Current: {currentMilestoneInfo.title}
                                  </span>
                                </div>
                                <span className="text-sm text-gray-500">
                                  ({project.current_milestone} of {project.total_milestones})
                                </span>
                              </div>
                              <span className="text-sm font-medium">{project.progress_percentage}%</span>
                            </div>

                            {/* Progress Bar */}
                            <div className="mt-2">
                              <div className="bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-primary-600 rounded-full h-2 transition-all duration-300"
                                  style={{ width: `${project.progress_percentage}%` }}
                                ></div>
                              </div>
                            </div>
                          </>
                        )}

                        {!shouldShowPaymentWarning() && !hasMilestones && (
                          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                            <div className="flex items-start">
                              <AlertCircle size={16} className="text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                              <p className="text-sm text-blue-800">
                                Milestones are being set up for this project. 
                                {user?.role === 'admin' && ' Click "Setup Milestones" to initialize them.'}
                              </p>
                            </div>
                          </div>
                        )}

                        {project.target_completion_date && (
                          <div className="mt-4 flex items-center text-sm text-gray-600">
                            <Calendar className="h-4 w-4 mr-2" />
                            Target completion: {formatDate(project.target_completion_date)}
                          </div>
                        )}

                        {(project.project_url || project.staging_url) && (
                          <div className="mt-4 flex gap-2">
                            {project.staging_url && (
                              <a
                                href={project.staging_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-primary-600 hover:text-primary-700"
                              >
                                View Staging Site →
                              </a>
                            )}
                            {project.project_url && (
                              <a
                                href={project.project_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-green-600 hover:text-green-700"
                              >
                                View Live Site →
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pending Intake Forms - Only for regular users */}
            {user?.role !== 'admin' && intakeForms.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4">Pending Project Requests</h3>
                <div className="grid gap-6">
                  {intakeForms.map((form) => (
                    <div
                      key={form.id}
                      className={`border border-gray-200 rounded-lg p-6 transition-all ${
                        form.status === 'pending' 
                          ? 'bg-gray-50 opacity-75' 
                          : 'bg-white hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center">
                          <div className={`p-2 rounded-lg mr-3 ${
                            form.status === 'pending' ? 'bg-gray-300' : 'bg-primary-100'
                          }`}>
                            <FolderOpen className={`h-5 w-5 ${
                              form.status === 'pending' ? 'text-gray-500' : 'text-primary-500'
                            }`} />
                          </div>
                          <div>
                            <h4 className={`text-lg font-medium ${
                              form.status === 'pending' ? 'text-gray-600' : 'text-gray-900'
                            }`}>
                              {form.business_name}
                            </h4>
                            <p className={`text-sm ${
                              form.status === 'pending' ? 'text-gray-400' : 'text-gray-500'
                            }`}>
                              {form.website_type} • Submitted {formatDate(form.created_at)}
                            </p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(form.status)}`}>
                          {form.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div className={`mt-4 grid grid-cols-2 gap-4 text-sm ${
                        form.status === 'pending' ? 'text-gray-500' : 'text-gray-600'
                      }`}>
                        <div>
                          <span className="font-medium">Timeline:</span> {form.timeline}
                        </div>
                        <div>
                          <span className="font-medium">Budget:</span> {form.budget}
                        </div>
                      </div>

                      {form.status === 'pending' && (
                        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                          <div className="flex items-start">
                            <AlertCircle size={16} className="text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                            <p className="text-sm text-yellow-800">
                              Your project request is being reviewed by our team. We'll contact you within 24 hours to discuss next steps.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {projects.length === 0 && intakeForms.length === 0 && (
              <div className="text-center py-12">
                <FolderOpen className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No projects yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {user?.role === 'admin' 
                    ? 'No projects have been created yet.'
                    : 'Get started by submitting a project request.'
                  }
                </p>
                {user?.role !== 'admin' && (
                  <div className="mt-6">
                    <Button variant="primary" to="/intake">
                      <Plus className="h-4 w-4 mr-2" />
                      Submit Project Request
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </ProtectedContent>
  );
};

export default Projects;