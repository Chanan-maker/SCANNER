import React from 'react';
import { Activity, Maximize2 } from 'lucide-react';
import { PROJECT_CONFIG } from '../constants';

interface MinimizedWidgetProps {
  processing: boolean;
  pendingCount: number;
  completedCount: number;
  onMaximize: () => void;
}

export const MinimizedWidget: React.FC<MinimizedWidgetProps> = ({ 
  processing, 
  pendingCount, 
  completedCount, 
  onMaximize 
}) => {
  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-indigo-900 text-white rounded-lg shadow-2xl p-4 w-80">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Activity className={`w-6 h-6 ${processing ? 'animate-pulse' : ''}`} />
            <div>
              <p className="font-semibold">{PROJECT_CONFIG.scannerName}</p>
              <p className="text-xs text-indigo-300">
                {processing ? 'Processing...' : `${pendingCount} pending, ${completedCount} done`}
              </p>
            </div>
          </div>
          <button
            onClick={onMaximize}
            className="p-2 hover:bg-indigo-800 rounded transition-colors"
          >
            <Maximize2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
