import React from 'react';

interface AddMilestoneFormProps {
  newMilestoneForm: {
    title: string;
    description: string;
    day_label: string;
    status: string;
  };
  setNewMilestoneForm: (form: any) => void;
  onCancel: () => void;
  onCreate: () => void;
  creating: boolean;
}

const AddMilestoneForm: React.FC<AddMilestoneFormProps> = ({
  newMilestoneForm,
  setNewMilestoneForm,
  onCancel,
  onCreate,
  creating
}) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md border-2 border-dashed border-gray-300">
      <h4 className="text-lg font-semibold mb-4">Add New Milestone</h4>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            type="text"
            value={newMilestoneForm.title}
            onChange={(e) => setNewMilestoneForm({ ...newMilestoneForm, title: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Milestone title"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={newMilestoneForm.description}
            onChange={(e) => setNewMilestoneForm({ ...newMilestoneForm, description: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            rows={3}
            placeholder="Milestone description"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Day Label</label>
          <input
            type="text"
            value={newMilestoneForm.day_label}
            onChange={(e) => setNewMilestoneForm({ ...newMilestoneForm, day_label: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="e.g., Day 1"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select
            value={newMilestoneForm.status}
            onChange={(e) => setNewMilestoneForm({ ...newMilestoneForm, status: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="skipped">Skipped</option>
          </select>
        </div>
        <div className="flex space-x-3 pt-4">
          <button
            onClick={onCreate}
            disabled={creating}
            className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
          >
            {creating ? 'Creating...' : 'Create Milestone'}
          </button>
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddMilestoneForm;