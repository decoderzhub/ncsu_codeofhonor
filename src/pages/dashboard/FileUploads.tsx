import React, { useState, useEffect, useRef } from 'react';
import { Upload, File, Image, FileText, Film, Music, Download, Trash2, Eye, AlertCircle, Plus, FolderOpen } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import ProtectedContent from '../../components/ProtectedContent';
import Button from '../../components/Button';

interface FileRecord {
  id: string;
  user_id: string;
  project_id: string;
  file_name: string;
  file_path: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  description: string;
  is_public: boolean;
  uploaded_at: string;
  project?: {
    project_name: string;
  };
}

interface Project {
  id: string;
  project_name: string;
}

const FileUploads: React.FC = () => {
  const { user } = useAuth();
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [description, setDescription] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      fetchFiles();
      fetchProjects();
    }
  }, [user]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      setError('');

      let query = supabase
        .from('files')
        .select(`
          *,
          project:projects(
            project_name
          )
        `)
        .order('uploaded_at', { ascending: false });

      // If not admin, only show user's own files
      if (user!.role !== 'admin') {
        query = query.eq('user_id', user!.id);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) {
        throw fetchError;
      }

      setFiles(data || []);
    } catch (err: any) {
      console.error('Error fetching files:', err);
      setError(err.message || 'Failed to load files');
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

      // If not admin, get projects where user is involved
      if (user!.role !== 'admin') {
        // Get projects where user is the owner OR where their email matches the intake form
        const { data: userProjects } = await supabase
          .from('projects')
          .select(`
            id, 
            project_name,
            intake_form:intake_forms(email)
          `)
          .or(`user_id.eq.${user!.id},intake_form.email.eq.${user!.email}`)
          .order('project_name');

        setProjects(userProjects || []);
        return;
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

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    setUploading(true);
    setError('');

    try {
      const uploadPromises = Array.from(selectedFiles).map(file => uploadFile(file));
      await Promise.all(uploadPromises);
      
      // Clear form
      setSelectedProject('');
      setDescription('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      // Refresh files list
      await fetchFiles();
    } catch (err: any) {
      console.error('Error uploading files:', err);
      setError(err.message || 'Failed to upload files');
    } finally {
      setUploading(false);
    }
  };

  const uploadFile = async (file: File) => {
    try {
      // Generate unique file name with user folder structure
      const fileExt = file.name.split('.').pop();
      const timestamp = Date.now();
      const randomId = Math.random().toString(36).substring(2);
      const fileName = `${user!.id}/${timestamp}-${randomId}.${fileExt}`;

      console.log('📁 Uploading file:', fileName);

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('file-uploads')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('❌ Storage upload error:', uploadError);
        throw new Error(`Upload failed: ${uploadError.message}`);
      }

      console.log('✅ File uploaded to storage:', uploadData.path);

      // Save file record to database
      const fileRecord = {
        user_id: user!.id,
        project_id: selectedProject || null,
        file_name: fileName,
        file_path: uploadData.path,
        original_name: file.name,
        mime_type: file.type || 'application/octet-stream',
        file_size: file.size,
        description: description || null,
        is_public: false
      };

      console.log('💾 Saving file record:', fileRecord);

      const { data: dbData, error: dbError } = await supabase
        .from('files')
        .insert(fileRecord)
        .select()
        .single();

      if (dbError) {
        console.error('❌ Database insert error:', dbError);
        // Clean up uploaded file if database insert fails
        await supabase.storage.from('file-uploads').remove([fileName]);
        throw new Error(`Database error: ${dbError.message}`);
      }

      console.log('✅ File record saved:', dbData);
      return dbData;

    } catch (error) {
      console.error('❌ Upload file error:', error);
      throw error;
    }
  };

  const downloadFile = async (file: FileRecord) => {
    try {
      const { data, error } = await supabase.storage
        .from('file-uploads')
        .download(file.file_path);

      if (error) {
        throw error;
      }

      // Create download link
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.original_name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('Error downloading file:', err);
      alert('Failed to download file: ' + err.message);
    }
  };

  const deleteFile = async (file: FileRecord) => {
    if (!confirm(`Are you sure you want to delete "${file.original_name}"?`)) {
      return;
    }

    try {
      // Delete from database first
      const { error: dbError } = await supabase
        .from('files')
        .delete()
        .eq('id', file.id);

      if (dbError) {
        throw dbError;
      }

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('file-uploads')
        .remove([file.file_path]);

      if (storageError) {
        console.warn('Warning: Failed to delete file from storage:', storageError);
        // Don't throw error here as the database record is already deleted
      }

      // Update local state
      setFiles(files.filter(f => f.id !== file.id));
    } catch (err: any) {
      console.error('Error deleting file:', err);
      alert('Failed to delete file: ' + err.message);
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) {
      return <Image className="h-6 w-6 text-green-500" />;
    } else if (mimeType.startsWith('video/')) {
      return <Film className="h-6 w-6 text-purple-500" />;
    } else if (mimeType.startsWith('audio/')) {
      return <Music className="h-6 w-6 text-red-500" />;
    } else if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('text')) {
      return <FileText className="h-6 w-6 text-blue-500" />;
    } else {
      return <File className="h-6 w-6 text-gray-500" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">File Uploads</h2>
          <div className="text-sm text-gray-500">
            {files.length} files uploaded
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-md p-4 flex items-start">
            <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
            <div>
              <p className="font-medium">Upload Error</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Storage Setup Notice */}
        <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-800 rounded-md p-4">
          <div className="flex items-start">
            <AlertCircle size={20} className="flex-shrink-0 mr-2 mt-0.5" />
            <div>
              <h3 className="font-medium">Storage Configuration</h3>
              <p className="text-sm mt-1">
                File uploads require the 'file-uploads' storage bucket to be configured in Supabase with proper RLS policies. 
                If you're seeing permission errors, please check the storage bucket setup.
              </p>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="mb-8 bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Upload New Files</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Project (Optional)
              </label>
              <select
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                disabled={uploading}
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
                Description (Optional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Brief description of the files"
                disabled={uploading}
              />
            </div>
          </div>

          <div 
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
              uploading 
                ? 'border-gray-200 bg-gray-50' 
                : 'border-gray-300 hover:border-primary-400'
            }`}
            onClick={!uploading ? handleFileSelect : undefined}
          >
            <Upload className={`h-12 w-12 mx-auto mb-4 ${uploading ? 'text-gray-300' : 'text-gray-400'}`} />
            <p className={`mb-2 ${uploading ? 'text-gray-400' : 'text-gray-600'}`}>
              {uploading ? 'Uploading files...' : 'Click to select files or drag and drop'}
            </p>
            <p className="text-sm text-gray-500">
              Maximum file size: 50MB per file
            </p>
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileUpload}
              className="hidden"
              disabled={uploading}
              accept="*/*"
            />
            
            {uploading && (
              <div className="mt-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600 mx-auto"></div>
                <p className="text-sm text-gray-500 mt-2">Please wait while files are being uploaded...</p>
              </div>
            )}
          </div>
        </div>

        {/* Files List */}
        {files.length > 0 ? (
          <div className="space-y-4">
            {files.map((file) => (
              <div key={file.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      {getFileIcon(file.mime_type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {file.original_name}
                      </h4>
                      <div className="mt-1 text-sm text-gray-500 space-y-1">
                        <div className="flex items-center space-x-4">
                          <span>{formatFileSize(file.file_size)}</span>
                          <span>•</span>
                          <span>{formatDate(file.uploaded_at)}</span>
                        </div>
                        {file.project && (
                          <div className="flex items-center">
                            <FolderOpen className="h-4 w-4 mr-1" />
                            <span>{file.project.project_name}</span>
                          </div>
                        )}
                        {file.description && (
                          <p className="text-gray-600">{file.description}</p>
                        )}
                        {user?.role === 'admin' && file.user_id !== user.id && (
                          <p className="text-xs text-blue-600">Uploaded by user: {file.user_id}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => downloadFile(file)}
                      className="text-gray-400 hover:text-primary-600 p-1"
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    
                    {(user?.role === 'admin' || file.user_id === user?.id) && (
                      <button
                        onClick={() => deleteFile(file)}
                        className="text-gray-400 hover:text-red-600 p-1"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No files uploaded</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by uploading your first file.
            </p>
          </div>
        )}
      </div>
    </ProtectedContent>
  );
};

export default FileUploads;