export type FileStatus = 'pending' | 'processing' | 'completed' | 'error';

export interface ScannedFile {
  file: File;
  name: string;
  size: string;
  preview: string;
  status: FileStatus;
  addedAt: string;
}

export interface FormField {
  type: string;
  label: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
}

export interface ProcessedResult {
  originalName: string;
  pdfName: string;
  formFields: FormField[];
  processedAt: string;
  projectId: string;
}

export interface NotificationItem {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}
