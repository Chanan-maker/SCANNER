import React from 'react';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { ScannedFile } from '../types';

interface FileQueueListProps {
  files: ScannedFile[];
  pendingCount: number;
  completedCount: number;
}

export const FileQueueList: React.FC<FileQueueListProps> = ({ files, pendingCount, completedCount }) => {
  if (files.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">
        Processing Queue ({pendingCount} pending, {completedCount} completed)
      </h2>
      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {files.map((file, idx) => (
          <div key={`${file.name}-${idx}`} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
            <img src={file.preview} alt="" className="w-16 h-16 object-cover rounded shadow-sm" />
            <div className="flex-1">
              <p className="font-semibold text-gray-800 truncate">{file.name}</p>
              <p className="text-sm text-gray-500">{file.size}</p>
            </div>
            <div>
              {file.status === 'pending' && (
                <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                  Pending
                </span>
              )}
              {file.status === 'processing' && (
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm flex items-center font-medium">
                  <Loader2 className="w-4 h-4 animate-spin mr-1" />
                  Processing
                </span>
              )}
              {file.status === 'completed' && (
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm flex items-center font-medium">
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Completed
                </span>
              )}
              {file.status === 'error' && (
                <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                  Error
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
