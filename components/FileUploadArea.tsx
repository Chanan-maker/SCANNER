import React, { useRef } from 'react';
import { Upload, Loader2, Activity, FileText } from 'lucide-react';

interface FileUploadAreaProps {
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onProcess: () => void;
  onClear: () => void;
  processing: boolean;
  backgroundMode: boolean;
  hasFiles: boolean;
  canProcess: boolean;
}

export const FileUploadArea: React.FC<FileUploadAreaProps> = ({
  onFileUpload,
  onProcess,
  onClear,
  processing,
  backgroundMode,
  hasFiles,
  canProcess
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-3 border-dashed border-indigo-300 rounded-xl p-12 text-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-all border-dashed border-4"
      >
        <Upload className="w-16 h-16 text-indigo-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          Upload JPG Files
        </h3>
        <p className="text-gray-500 mb-4">
          Click to browse or drag and drop your images here
        </p>
        <p className="text-sm text-gray-400">
          Supports: JPG, JPEG files
        </p>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,image/jpeg"
        onChange={onFileUpload}
        className="hidden"
      />

      {hasFiles && (
        <div className="mt-6 flex space-x-4">
          <button
            onClick={onProcess}
            disabled={processing || !canProcess}
            className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2 transition-all"
          >
            {processing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : backgroundMode ? (
              <>
                <Activity className="w-5 h-5" />
                <span>Start Background Processing</span>
              </>
            ) : (
              <>
                <FileText className="w-5 h-5" />
                <span>Process All Files</span>
              </>
            )}
          </button>
          
          <button
            onClick={onClear}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all"
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
};
