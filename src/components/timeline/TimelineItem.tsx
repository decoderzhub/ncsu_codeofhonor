import React from 'react';
import MilestoneCard from '../MilestoneCard';
import { CheckCircle, Clock } from 'lucide-react';
import EditMilestoneForm from '../EditMilestoneForm';

interface TimelineItemProps {
  milestone: any;
  index: number;
  editingMilestone: string | null;
  editForm: any;
  setEditForm: (form: any) => void;
  canEdit: boolean;
  isAdmin: boolean;
  onEditStart: (id: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onOpenPhotoModal: (photos: any[], index: number) => void;
  onUploadPhoto: (files: FileList) => void;
  onDeletePhoto: (photoId: string) => void;
  uploadingPhotos: boolean;
  getPublicUrl: (path: string) => string;
  onQuickStatusUpdate: (milestoneId: string, newStatus: string) => void;
}

const TimelineItem: React.FC<TimelineItemProps> = ({
  milestone,
  index,
  editingMilestone,
  editForm,
  setEditForm,
  canEdit,
  isAdmin,
  onEditStart,
  onSave,
  onCancel,
  onOpenPhotoModal,
  onUploadPhoto,
  onDeletePhoto,
  uploadingPhotos,
  getPublicUrl,
  onQuickStatusUpdate
}) => {
  const getTimelineIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-6 w-6 text-white" />;
      case 'in_progress': return <Clock className="h-6 w-6 text-white" />;
      case 'pending': return <Clock className="h-6 w-6 text-white" />;
      case 'skipped': return <Clock className="h-6 w-6 text-white" />;
      default: return <Clock className="h-6 w-6 text-white" />;
    }
  };

  const getTimelineIconBgColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'in_progress': return 'bg-blue-500';
      case 'pending': return 'bg-gray-500';
      case 'skipped': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="relative">
      <div className={`md:flex items-center ${index % 2 === 0 ? '' : 'md:flex-row-reverse'}`}>
        <div className="md:w-1/2 flex md:justify-end">
          <div className={`max-w-md w-full ${index % 2 === 0 ? 'md:mr-8' : 'md:ml-8'}`}>
            {editingMilestone === milestone.id ? (
              <EditMilestoneForm
                milestone={milestone}
                editForm={editForm}
                setEditForm={setEditForm}
                onCancel={onCancel}
                onSave={onSave}
              />
            ) : (
              <MilestoneCard
                milestone={milestone}
                canEdit={canEdit}
                onEditStart={onEditStart}
                onDelete={() => {}}
                onQuickStatusUpdate={(newStatus) => onQuickStatusUpdate(milestone.id, newStatus)}
                milestonePhotos={milestone.files || []}
                onOpenPhotoModal={(photos, photoIndex) => {
                  onOpenPhotoModal(photos, photoIndex);
                }}
                onDeletePhoto={onDeletePhoto}
                onUploadPhoto={onUploadPhoto}
                uploadingPhotos={uploadingPhotos}
                getPublicUrl={getPublicUrl}
                getPhotoUrl={async (path) => path}
                isAdmin={isAdmin}
              />
            )}
          </div>
        </div>

        <div className={`md:w-1/2 flex justify-center ${index % 2 === 0 ? 'md:justify-start' : 'md:justify-end'} mt-4 md:mt-0`}>
          <div className={`rounded-full p-4 z-10 shadow-md ${getTimelineIconBgColor(milestone.status)}`}>
            {getTimelineIcon(milestone.status)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineItem;