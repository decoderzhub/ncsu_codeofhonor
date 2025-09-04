import React from 'react';
import { Edit, Trash2, CheckCircle, Clock, Upload, Eye, X } from 'lucide-react';

interface MilestoneCardProps {
  milestone: any;
  canEdit: boolean;
  onEditStart: () => void;
  onDelete: () => void;
  onQuickStatusUpdate: (newStatus: string) => void;
  milestonePhotos: any[];
  onOpenPhotoModal: (photos: any[], index: number) => void;
  onDeletePhoto: (photoId: string) => void;
  onUploadPhoto: (files: FileList) => void;
  uploadingPhotos: any;
  getPublicUrl: (path: string) => string;
  getPhotoUrl: (path: string) => Promise<string>;
  isAdmin: boolean;
}

const MilestoneCard: React.FC<MilestoneCardProps> = ({
  milestone,
  canEdit,
  onEditStart,
  onDelete,
  onQuickStatusUpdate,
  milestonePhotos,
  onOpenPhotoModal,
  onDeletePhoto,
  onUploadPhoto,
  uploadingPhotos,
  getPublicUrl,
  getPhotoUrl,
  isAdmin
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'skipped': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'in_progress': return <Clock className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-lg font-semibold text-gray-900">{milestone.title}</h4>
            {milestone.day_label && (
              <span className="text-sm text-gray-500 font-medium">{milestone.day_label}</span>
            )}
          </div>
          <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(milestone.status)}`}>
            {getStatusIcon(milestone.status)}
            <span className="ml-1 capitalize">{milestone.status.replace('_', ' ')}</span>
          </div>
        </div>
        {canEdit && (
          <div className="flex space-x-2 ml-4">
            <button
              onClick={onEditStart}
              className="p-1 text-gray-400 hover:text-gray-600"
              title="Edit milestone"
            >
              <Edit className="h-4 w-4" />
            </button>
            <button
              onClick={onDelete}
              className="p-1 text-gray-400 hover:text-red-600"
              title="Delete milestone"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {milestone.description && (
        <p className="text-gray-600 mb-4">{milestone.description}</p>
      )}

      {/* Photo Upload Section */}
      {canEdit && milestonePhotos.length < 3 && (
        <div className="mb-4">
          <label className="flex items-center px-4 py-2 bg-blue-50 text-blue-600 rounded-md cursor-pointer hover:bg-blue-100 transition-colors">
            {uploadingPhotos ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Add Photos ({milestonePhotos.length}/3)
              </>
            )}
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => e.target.files && onUploadPhoto(e.target.files)}
              className="hidden"
              disabled={uploadingPhotos}
            />
          </label>
        </div>
      )}

      {/* Photo Gallery */}
      {milestonePhotos.length > 0 && (
        <div className="mb-4">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Progress Photos</h5>
          <div className="grid grid-cols-3 gap-2">
            {milestonePhotos.map((photo, index) => (
              <div 
                key={photo.id} 
                className="relative group cursor-pointer"
                onClick={() => {
                  onOpenPhotoModal(milestonePhotos, index);
                }}
              >
                <img
                  src={getPublicUrl(photo.file_path)}
                  alt={photo.description || 'Progress photo'}
                  className="w-full h-20 object-cover rounded-md hover:opacity-75 transition-opacity"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 pointer-events-none transition-all duration-200 rounded-md flex items-center justify-center">
                  <Eye className="h-4 w-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                {canEdit && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeletePhoto(photo.id);
                    }}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status Action Buttons */}
      {canEdit && milestone.status === 'pending' && (
        <div className="mb-4 flex gap-2">
          <button
            onClick={() => onQuickStatusUpdate('in_progress')}
            className="flex-1 px-3 py-2 bg-blue-500 text-white text-sm rounded-md hover:bg-blue-600 transition-colors flex items-center justify-center"
          >
            <Clock className="h-4 w-4 mr-1" />
            Start
          </button>
          <button
            onClick={() => onQuickStatusUpdate('completed')}
            className="flex-1 px-3 py-2 bg-green-500 text-white text-sm rounded-md hover:bg-green-600 transition-colors flex items-center justify-center"
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Complete
          </button>
        </div>
      )}

      {/* In Progress Action Button */}
      {canEdit && milestone.status === 'in_progress' && (
        <div className="mb-4">
          <button
            onClick={() => onQuickStatusUpdate('completed')}
            className="w-full px-3 py-2 bg-green-500 text-white text-sm rounded-md hover:bg-green-600 transition-colors flex items-center justify-center"
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Mark Complete
          </button>
        </div>
      )}

      {/* Dates */}
      <div className="text-sm text-gray-500 space-y-1">
        {milestone.target_date && (
          <div className="flex items-center">
            <span className="w-2 h-2 bg-gray-400 rounded-full mr-2"></span>
            Target: {new Date(milestone.target_date).toLocaleDateString()}
          </div>
        )}
        {milestone.completion_date && (
          <div className="flex items-center">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
            Completed: {new Date(milestone.completion_date).toLocaleDateString()}
          </div>
        )}
      </div>

      {/* Notes */}
      {milestone.notes && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-sm text-gray-700">
            <span className="font-medium">Notes:</span> {milestone.notes}
          </p>
        </div>
      )}
    </div>
  );
};

export default MilestoneCard;