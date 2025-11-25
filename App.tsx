import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FileText, Minimize2 } from 'lucide-react';
import { ScannedFile, ProcessedResult, NotificationItem } from './types';
import { PROJECT_CONFIG } from './constants';
import { processWithAI } from './services/scannerService';
import { NotificationList } from './components/NotificationList';
import { MinimizedWidget } from './components/MinimizedWidget';
import { FileUploadArea } from './components/FileUploadArea';
import { FileQueueList } from './components/FileQueueList';
import { ProcessedFilesList } from './components/ProcessedFilesList';
import { BackgroundControl } from './components/BackgroundControl';

export default function App() {
  const [files, setFiles] = useState<ScannedFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [processedFiles, setProcessedFiles] = useState<ProcessedResult[]>([]);
  const [backgroundMode, setBackgroundMode] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [apiConnected, setApiConnected] = useState(false);
  const [autoProcess, setAutoProcess] = useState(false);
  
  const processingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const addNotification = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  }, []);

  // Initialize API connection
  useEffect(() => {
    const initializeAPI = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        setApiConnected(true);
        addNotification(`Connected to ${PROJECT_CONFIG.scannerName}`, 'success');
      } catch (error) {
        addNotification('API connection failed', 'error');
      }
    };
    initializeAPI();
  }, [addNotification]);

  const processNextInQueue = useCallback(async () => {
    // Find pending file
    // Note: We need to use the functional update pattern carefully or a ref for current files if accessing inside interval
    // However, since this is called from effects dependent on [files], we can access `files` directly if dependencies are correct.
    
    // We need to filter based on current state.
    setFiles(currentFiles => {
      const nextFileIndex = currentFiles.findIndex(f => f.status === 'pending');
      
      if (nextFileIndex === -1) return currentFiles; // No pending files
      
      const nextFile = currentFiles[nextFileIndex];
      
      // We can't actually do async work inside setFiles. 
      // We need to trigger the async work outside.
      return currentFiles;
    });

    // Actual Logic to find and process
    // To avoid complex race conditions in this demo, we'll find the file first then update state
    const pendingFile = files.find(f => f.status === 'pending');
    if (!pendingFile || processing) return;

    setProcessing(true);
    
    // Mark as processing
    setFiles(prev => prev.map(f => 
      f.name === pendingFile.name && f.status === 'pending' 
        ? { ...f, status: 'processing' } 
        : f
    ));

    try {
      const result = await processWithAI(pendingFile);
      
      setFiles(prev => prev.map(f => 
        f.name === pendingFile.name 
          ? { ...f, status: 'completed' } 
          : f
      ));

      setProcessedFiles(prev => [...prev, result]);
      
      if (backgroundMode) {
        addNotification(`⚡ Background: ${pendingFile.name} processed`, 'success');
      } else {
        addNotification(`Processed: ${pendingFile.name}`, 'success');
      }
    } catch (error) {
      setFiles(prev => prev.map(f => 
        f.name === pendingFile.name 
          ? { ...f, status: 'error' } 
          : f
      ));
      addNotification(`Error: ${pendingFile.name}`, 'error');
    } finally {
      setProcessing(false);
    }
  }, [files, processing, backgroundMode, addNotification]);

  // Background processing service
  useEffect(() => {
    if (backgroundMode && autoProcess) {
      // Start background service
      processingIntervalRef.current = setInterval(() => {
        // We need to check if we can process.
        // Since the interval closure might capture stale state, we should rely on a ref or simple re-check
        // But `processNextInQueue` has `files` as dependency, so it will change.
        // This useEffect will re-run when `files` changes, resetting the interval.
        // This is acceptable for this scale.
        const hasPending = files.some(f => f.status === 'pending');
        if (hasPending && !processing) {
          processNextInQueue();
        }
      }, 3000); // Check every 3 seconds

      if (!files.some(f => f.status === 'pending') && !processing) {
         // Optimization: If nothing pending, no need to spam interval (optional)
      }

      // Initial notification
      // addNotification('Background service active', 'info'); 
      // (Commented out to avoid spamming on every file change re-render)
      
      return () => {
        if (processingIntervalRef.current) {
          clearInterval(processingIntervalRef.current);
        }
      };
    }
  }, [backgroundMode, autoProcess, files, processing, processNextInQueue]);

  // Auto-process trigger (immediate)
  useEffect(() => {
    if (backgroundMode && autoProcess) {
       const hasPending = files.some(f => f.status === 'pending');
       if (hasPending && !processing) {
          // Small delay to allow UI to update before processing starts
          const timer = setTimeout(() => {
             processNextInQueue();
          }, 1000);
          return () => clearTimeout(timer);
       }
    }
  }, [files, backgroundMode, autoProcess, processing, processNextInQueue]);


  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const uploadedFiles = Array.from(e.target.files) as File[];
    const jpgFiles = uploadedFiles.filter(f => 
      f.type === 'image/jpeg' || f.type === 'image/jpg' || f.name.toLowerCase().endsWith('.jpg') || f.name.toLowerCase().endsWith('.jpeg')
    );
    
    if (jpgFiles.length === 0) {
      addNotification('Please upload JPG files only', 'error');
      return;
    }

    const newFiles: ScannedFile[] = jpgFiles.map(f => ({
      file: f,
      name: f.name,
      size: (f.size / 1024).toFixed(2) + ' KB',
      preview: URL.createObjectURL(f),
      status: 'pending',
      addedAt: new Date().toISOString()
    }));

    setFiles(prev => [...prev, ...newFiles]);
    addNotification(`${jpgFiles.length} file(s) added to queue`, 'success');

    // Auto-start processing if in background mode
    if (backgroundMode && autoProcess) {
      addNotification('Auto-processing in background...', 'info');
    }
    
    // Reset input
    e.target.value = '';
  };

  const scanAndConvert = async () => {
    if (files.length === 0) {
      addNotification('Please upload files first', 'error');
      return;
    }

    const pendingFiles = files.filter(f => f.status === 'pending');
    if (pendingFiles.length === 0) {
      addNotification('No pending files to process', 'info');
      return;
    }

    if (backgroundMode) {
      setAutoProcess(true);
      addNotification('Background processing started', 'success');
    } else {
      // Process all at once in foreground (sequentially)
      // Note: Since `processNextInQueue` relies on state, calling it in a loop won't work 
      // because state updates are batched/async. We need a specific loop here.
      
      setProcessing(true);
      
      // Get current pending files snapshot
      const filesToProcess = files.filter(f => f.status === 'pending');
      
      for (const file of filesToProcess) {
        // Update status to processing
        setFiles(prev => prev.map(f => f.name === file.name ? { ...f, status: 'processing' } : f));
        
        try {
            const result = await processWithAI(file);
            setFiles(prev => prev.map(f => f.name === file.name ? { ...f, status: 'completed' } : f));
            setProcessedFiles(prev => [...prev, result]);
            addNotification(`Processed: ${file.name}`, 'success');
        } catch (e) {
            setFiles(prev => prev.map(f => f.name === file.name ? { ...f, status: 'error' } : f));
            addNotification(`Error: ${file.name}`, 'error');
        }
      }
      setProcessing(false);
    }
  };

  const downloadPDF = (pdfName: string) => {
    addNotification(`Downloading: ${pdfName}`, 'info');
    setTimeout(() => {
      addNotification(`Downloaded: ${pdfName}`, 'success');
    }, 1000);
  };

  const clearAll = () => {
    // Revoke object URLs to avoid memory leaks
    files.forEach(f => URL.revokeObjectURL(f.preview));
    setFiles([]);
    setProcessedFiles([]);
    setAutoProcess(false);
    addNotification('All files cleared', 'info');
  };

  const toggleBackgroundMode = () => {
    const newMode = !backgroundMode;
    setBackgroundMode(newMode);
    if (newMode) {
      addNotification('Background mode ENABLED', 'success');
    } else {
      setAutoProcess(false);
      addNotification('Background mode DISABLED', 'info');
    }
  };

  const pendingCount = files.filter(f => f.status === 'pending').length;
  const completedCount = files.filter(f => f.status === 'completed').length;

  if (minimized) {
    return (
      <MinimizedWidget 
        processing={processing}
        pendingCount={pendingCount}
        completedCount={completedCount}
        onMaximize={() => setMinimized(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <NotificationList notifications={notifications} />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-indigo-600 p-3 rounded-lg">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">{PROJECT_CONFIG.scannerName}</h1>
                <p className="text-gray-600">Convert JPG images to fillable PDF forms</p>
                <p className="text-xs text-gray-500 mt-1">Project: {PROJECT_CONFIG.projectNumber}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {apiConnected && (
                <div className="flex items-center space-x-2 px-3 py-1 bg-green-100 rounded-lg">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-green-700 font-medium">API Connected</span>
                </div>
              )}
              
              <button
                onClick={() => setMinimized(true)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-all"
                title="Minimize"
              >
                <Minimize2 className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        <BackgroundControl 
          backgroundMode={backgroundMode}
          onToggle={toggleBackgroundMode}
          pendingCount={pendingCount}
          completedCount={completedCount}
          processing={processing}
        />

        <FileUploadArea 
          onFileUpload={handleFileUpload}
          onProcess={scanAndConvert}
          onClear={clearAll}
          processing={processing}
          backgroundMode={backgroundMode}
          hasFiles={files.length > 0}
          canProcess={pendingCount > 0}
        />

        <FileQueueList 
          files={files}
          pendingCount={pendingCount}
          completedCount={completedCount}
        />

        <ProcessedFilesList 
          processedFiles={processedFiles}
          onDownload={downloadPDF}
        />
      </div>
    </div>
  );
}