import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import TimelineHeader from './timeline/TimelineHeader';
import TimelineItem from './timeline/TimelineItem';
import AddMilestoneButton from './timeline/AddMilestoneButton';
import AddMilestoneForm from './AddMilestoneForm';
import PhotoModal from './PhotoModal';

interface ProjectTimelineProps {
  projectId: string;
  milestones: any[];
  currentMilestone: number;
  onUpdateMilestone?: (milestoneId: string, updates: any) => void;
  onRefresh?: () => void;
  isEditable?: boolean;
}

const ProjectTimeline: React.FC<ProjectTimelineProps> = ({
  projectId,
  milestones,
  currentMilestone,
  onUpdateMilestone,
  onRefresh,
  isEditable = false
}) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const canEdit = isEditable && isAdmin;

  const [editingMilestone, setEditingMilestone] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({});
  const [newMilestoneForm, setNewMilestoneForm] = useState({ 
    title: '', 
    description: '', 
    day_label: '', 
    status: 'pending' 
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState<any[]>([]);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [uploadingPhotos, setUploadingPhotos] = useState({});

  const handleQuickStatusUpdate = async (milestoneId: string, newStatus: string) => {
    if (!onUpdateMilestone) return;
    
    try {
      const updates: any = { status: newStatus };
      
      // Set completion date if marking as completed
      if (newStatus === 'completed') {
        updates.completion_date = new Date().toISOString().split('T')[0];
      }
      
      // Set start date if marking as in_progress
      if (newStatus === 'in_progress') {
        updates.start_date = new Date().toISOString().split('T')[0];
      }
      
      await onUpdateMilestone(milestoneId, updates);
    } catch (error) {
      console.error('Error updating milestone status:', error);
      alert('Failed to update milestone status');
    }
  };

  const sorted = [...milestones].sort((a, b) => a.milestone_order - b.milestone_order);

  const getPublicFileUrl = (filePath) => {
    const { data } = supabase.storage.from('file-uploads').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleEditStart = (milestone) => {
    setEditingMilestone(milestone.id);
    setEditForm({
      title: milestone.title,
      description: milestone.description,
      day_label: milestone.day_label,
      status: milestone.status,
      notes: milestone.notes
    });
  };

  const handleEditSave = async () => {
    if (!editingMilestone || !onUpdateMilestone) return;
    
    try {
      await onUpdateMilestone(editingMilestone, editForm);
      setEditingMilestone(null);
      setEditForm({});
    } catch (error) {
      console.error('Error updating milestone:', error);
      alert('Failed to update milestone');
    }
  };

  const handleEditCancel = () => {
    setEditingMilestone(null);
    setEditForm({});
  };

  const handleOpenPhotoModal = (photos: any[], index: number) => {
    setSelectedPhotos(photos);
    setCurrentPhotoIndex(index);
    setShowPhotoModal(true);
  };

  const handleUploadPhoto = async (milestoneId, files) => {
    if (!files || files.length === 0) return;

    setUploadingPhotos(prev => ({ ...prev, [milestoneId]: true }));

    try {
      const uploadPromises = Array.from(files).map(file => uploadFile(milestoneId, file));
      await Promise.all(uploadPromises);
      
      // Refresh the data to show new photos
      if (onRefresh) {
        await onRefresh();
      }
    } catch (error) {
      console.error('Error uploading photos:', error);
      alert('Failed to upload photos: ' + error.message);
    } finally {
      setUploadingPhotos(prev => ({ ...prev, [milestoneId]: false }));
    }
  };

  const uploadFile = async (milestoneId, file) => {
    try {
      // Generate unique file name
      const fileExt = file.name.split('.').pop();
      const timestamp = Date.now();
      const randomId = Math.random().toString(36).substring(2);
      const fileName = `${user.id}/${timestamp}-${randomId}.${fileExt}`;

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('file-uploads')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        throw new Error(`Upload failed: ${uploadError.message}`);
      }

      // Save file record to database
      const { error: dbError } = await supabase
        .from('files')
        .insert({
          user_id: user.id,
          project_id: projectId,
          milestone_id: milestoneId,
          file_name: fileName,
          file_path: uploadData.path,
          original_name: file.name,
          mime_type: file.type || 'application/octet-stream',
          file_size: file.size,
          description: null,
          is_public: false
        });

      if (dbError) {
        // Clean up uploaded file if database insert fails
        await supabase.storage.from('file-uploads').remove([fileName]);
        throw new Error(`Database error: ${dbError.message}`);
      }

      return uploadData;
    } catch (error) {
      console.error('Upload file error:', error);
      throw error;
    }
  };

  const handleDeletePhoto = async (photoId) => {
    if (!confirm('Are you sure you want to delete this photo?')) {
      return;
    }

    try {
      // Get the file info first
      const { data: fileData, error: fetchError } = await supabase
        .from('files')
        .select('file_path')
        .eq('id', photoId)
        .single();

      if (fetchError) {
        throw fetchError;
      }

      // Delete from database first
      const { error: dbError } = await supabase
        .from('files')
        .delete()
        .eq('id', photoId);

      if (dbError) {
        throw dbError;
      }

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('file-uploads')
        .remove([fileData.file_path]);

      if (storageError) {
        console.warn('Warning: Failed to delete file from storage:', storageError);
      }

      // Update selected photos if modal is open
      if (showPhotoModal) {
        const updatedPhotos = selectedPhotos.filter(p => p.id !== photoId);
        setSelectedPhotos(updatedPhotos);
        
        if (updatedPhotos.length === 0) {
          setShowPhotoModal(false);
        } else if (currentPhotoIndex >= updatedPhotos.length) {
          setCurrentPhotoIndex(updatedPhotos.length - 1);
        }
      }

      // Refresh the data
      if (onRefresh) {
        await onRefresh();
      }
    } catch (error) {
      console.error('Error deleting photo:', error);
      alert('Failed to delete photo: ' + error.message);
    }
  };
  const handleShowAddForm = () => {
    setShowAddForm(true);
  };

  return (
    <div className="py-8">
      <TimelineHeader milestones={sorted} onRefresh={onRefresh} />

      {showPhotoModal && selectedPhotos.length > 0 && (
        <PhotoModal
          photos={selectedPhotos}
          startIndex={currentPhotoIndex}
          onClose={() => setShowPhotoModal(false)}
          canEdit={canEdit}
          onDeletePhoto={handleDeletePhoto}
          getPublicUrl={getPublicFileUrl}
        />
      )}

      <div className="relative max-w-4xl mx-auto">
        <div className="hidden md:block absolute left-1/2 top-0 w-0.5 bg-gray-200 transform -translate-x-1/2" style={{ bottom: '88px' }} />

        <div className="space-y-8">
          {sorted.map((milestone, index) => (
            <TimelineItem
              key={milestone.id}
              milestone={milestone}
              index={index}
              editingMilestone={editingMilestone}
              editForm={editForm}
              setEditForm={setEditForm}
              canEdit={canEdit}
              isAdmin={isAdmin}
              onEditStart={() => handleEditStart(milestone)}
              onSave={handleEditSave}
              onCancel={handleEditCancel}
              onOpenPhotoModal={handleOpenPhotoModal}
              onUploadPhoto={(files) => handleUploadPhoto(milestone.id, files)}
              onDeletePhoto={handleDeletePhoto}
              uploadingPhotos={uploadingPhotos[milestone.id]}
              getPublicUrl={getPublicFileUrl}
              onQuickStatusUpdate={handleQuickStatusUpdate}
            />
          ))}

          {showAddForm && canEdit && (
            <AddMilestoneForm
              newMilestoneForm={newMilestoneForm}
              setNewMilestoneForm={setNewMilestoneForm}
              onCancel={() => setShowAddForm(false)}
              onCreate={() => {}}
              creating={creating}
            />
          )}
        </div>

        <AddMilestoneButton
          canEdit={canEdit}
          showAddForm={showAddForm}
          onShowAddForm={handleShowAddForm}
        />
      </div>
    </div>
  );
};

export default ProjectTimeline;