import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';

interface PhotoModalProps {
  photos: any[];
  startIndex: number;
  onClose: () => void;
  canEdit: boolean;
  onDeletePhoto: (photoId: string) => void;
  getPublicUrl: (path: string) => string;
}

const PhotoModal: React.FC<PhotoModalProps> = ({
  photos,
  startIndex,
  onClose,
  canEdit,
  onDeletePhoto,
  getPublicUrl
}) => {
  const [currentIndex, setCurrentIndex] = useState(startIndex);

  useEffect(() => {
    setCurrentIndex(startIndex);
  }, [startIndex]);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowLeft') goToPrevious();
    if (e.key === 'ArrowRight') goToNext();
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!photos.length) return null;

  const currentPhoto = photos[currentIndex];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center">
      <div className="relative max-w-4xl max-h-full w-full h-full flex items-center justify-center p-4">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Navigation buttons */}
        {photos.length > 1 && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={goToNext}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}

        {/* Delete button */}
        {canEdit && (
          <button
            onClick={() => {
              onDeletePhoto(currentPhoto.id);
              if (photos.length === 1) {
                onClose();
              } else if (currentIndex === photos.length - 1) {
                setCurrentIndex(currentIndex - 1);
              }
            }}
            className="absolute top-4 left-4 z-10 bg-red-500 bg-opacity-80 text-white p-2 rounded-full hover:bg-opacity-100 transition-all"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        )}

        {/* Image */}
        <img
          src={getPublicUrl(currentPhoto.file_path)}
          alt={currentPhoto.description || 'Photo'}
          className="max-w-full max-h-full object-contain"
        />

        {/* Image counter */}
        {photos.length > 1 && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
            {currentIndex + 1} / {photos.length}
          </div>
        )}

        {/* Image description */}
        {currentPhoto.description && (
          <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded max-w-xs">
            <p className="text-sm">{currentPhoto.description}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PhotoModal;