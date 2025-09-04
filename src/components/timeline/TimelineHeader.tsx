import React from 'react';
import { RefreshCw } from 'lucide-react';

interface TimelineHeaderProps {
  milestones: any[];
  onRefresh?: () => void;
}

const TimelineHeader: React.FC<TimelineHeaderProps> = ({ milestones, onRefresh }) => {
  const completedCount = milestones.filter(m => m.status === 'completed').length;
  const progressPercentage = milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : 0;

  return (
    <div className="text-center mb-8">
      <div className="flex items-center justify-center mb-2">
        <h3 className="text-2xl font-bold text-gray-900">Your Website Journey</h3>
        {onRefresh && (
          <button onClick={onRefresh} className="ml-4 p-2 text-gray-500 hover:text-gray-700">
            <RefreshCw className="h-5 w-5" />
          </button>
        )}
      </div>
      <p className="text-gray-600 max-w-2xl mx-auto">
        From concept to launch in just 7 days - our streamlined process gets your veteran-owned business online quickly.
      </p>
      <div className="mt-4 text-sm text-gray-500">
        Progress: {progressPercentage}% complete
      </div>
    </div>
  );
};

export default TimelineHeader;