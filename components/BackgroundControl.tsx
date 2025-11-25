import React from 'react';
import { Activity } from 'lucide-react';

interface BackgroundControlProps {
  backgroundMode: boolean;
  onToggle: () => void;
  pendingCount: number;
  completedCount: number;
  processing: boolean;
}

export const BackgroundControl: React.FC<BackgroundControlProps> = ({
  backgroundMode,
  onToggle,
  pendingCount,
  completedCount,
  processing
}) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-1">Background Processing</h3>
          <p className="text-sm text-gray-600">
            {backgroundMode 
              ? '⚡ Running in background - Files process automatically'
              : 'Enable to process files automatically in the background'}
          </p>
        </div>
        
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={backgroundMode}
            onChange={onToggle}
            className="sr-only peer"
          />
          <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-indigo-600"></div>
        </label>
      </div>

      {backgroundMode && (
        <div className="mt-4 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
          <div className="flex items-center space-x-3">
            <Activity className="w-5 h-5 text-indigo-600 animate-pulse" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-indigo-900">Background Service Active</p>
              <p className="text-xs text-indigo-600">
                Monitoring: {pendingCount} pending | {completedCount} completed | {processing ? 'Processing now...' : 'Ready'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
