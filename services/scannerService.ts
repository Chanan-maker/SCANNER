import { PROJECT_CONFIG } from '../constants';
import { ProcessedResult, ScannedFile, FormField } from '../types';

export const processWithAI = async (fileData: ScannedFile): Promise<ProcessedResult> => {
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 2500));
  
  // In a real app, this would use the API key to call Google Vision API or Gemini API
  // const apiEndpoint = `https://vision.googleapis.com/v1/images:annotate?key=${PROJECT_CONFIG.apiKey}`;
  
  console.log(`Processing with ${PROJECT_CONFIG.projectName}`);
  console.log(`Project Number: ${PROJECT_CONFIG.projectNumber}`);
  
  const formFields: FormField[] = [
    { type: 'text', label: 'Full Name', x: 50, y: 100, width: 200, height: 30 },
    { type: 'email', label: 'Email Address', x: 50, y: 150, width: 200, height: 30 },
    { type: 'tel', label: 'Phone Number', x: 50, y: 200, width: 200, height: 30 },
    { type: 'text', label: 'Address', x: 50, y: 250, width: 300, height: 30 },
    { type: 'checkbox', label: 'I agree to terms', x: 50, y: 300 },
    { type: 'signature', label: 'Signature', x: 50, y: 350, width: 200, height: 60 }
  ];

  return {
    originalName: fileData.name,
    pdfName: fileData.name.replace(/\.(jpg|jpeg)$/i, '_form.pdf'),
    formFields,
    processedAt: new Date().toISOString(),
    projectId: PROJECT_CONFIG.projectNumber
  };
};
