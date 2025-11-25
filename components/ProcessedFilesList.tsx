import React from 'react';
import { FileText, Download } from 'lucide-react';
import { ProcessedResult } from '../types';

interface ProcessedFilesListProps {
  processedFiles: ProcessedResult[];
  onDownload: (name: string) => void;
}

export const ProcessedFilesList: React.FC<ProcessedFilesListProps> = ({ processedFiles, onDownload }) => {
  if (processedFiles.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">Converted PDF Forms ({processedFiles.length})</h2>
      <div className="space-y-3">
        {processedFiles.map((pdf, idx) => (
          <div key={`${pdf.pdfName}-${idx}`} className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 p-2 rounded-full">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-800">{pdf.pdfName}</p>
                <p className="text-sm text-gray-600">
                  {pdf.formFields.length} form fields detected • Project: {pdf.projectId}
                </p>
              </div>
            </div>
            <button
              onClick={() => onDownload(pdf.pdfName)}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all shadow-sm hover:shadow-md"
            >
              <Download className="w-5 h-5" />
              <span>Download</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
