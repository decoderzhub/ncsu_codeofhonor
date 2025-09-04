import React from 'react';

interface AddMilestoneButtonProps {
  canEdit: boolean;
  showAddForm: boolean;
  onShowAddForm: () => void;
}

const AddMilestoneButton: React.FC<AddMilestoneButtonProps> = ({
  canEdit,
  showAddForm,
  onShowAddForm
}) => {
  if (!canEdit || showAddForm) {
    return null;
  }

  return (
    <div className="text-center mt-12">
      <button
        onClick={onShowAddForm}
        className="px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors shadow-md"
      >
        + Add Milestone
      </button>
    </div>
  );
};

export default AddMilestoneButton;