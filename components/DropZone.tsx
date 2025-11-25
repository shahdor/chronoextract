import React, { useCallback, useEffect, useState } from 'react';

interface DropZoneProps {
  onImageSelected: (base64: string, mimeType: string) => void;
  disabled: boolean;
}

const DropZone: React.FC<DropZoneProps> = ({ onImageSelected, disabled }) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      // Result is like "data:image/png;base64,....."
      // We need to extract the base64 part and the mime type.
      const match = result.match(/^data:(.+);base64,(.+)$/);
      if (match) {
        const mimeType = match[1];
        const base64Data = match[2];
        onImageSelected(base64Data, mimeType);
      }
    };
    reader.readAsDataURL(file);
  }, [onImageSelected]);

  // Handle Drag & Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // Handle Paste Event globally
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (disabled) return;
      
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            processFile(file);
            // Prevent default paste behavior if we found an image
            e.preventDefault(); 
            break; 
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [processFile, disabled]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative w-full h-64 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center transition-all duration-300 ease-in-out cursor-pointer group
        ${isDragOver 
          ? 'border-blue-500 bg-blue-50 scale-[1.01] shadow-xl' 
          : 'border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50 shadow-sm'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <input
        type="file"
        accept="image/*"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        onChange={handleInputChange}
        disabled={disabled}
      />
      
      <div className="pointer-events-none p-6">
        <div className={`w-16 h-16 mb-4 mx-auto rounded-full bg-slate-100 flex items-center justify-center transition-transform duration-300 ${isDragOver ? 'scale-110 bg-blue-100' : 'group-hover:scale-110'}`}>
          <svg className={`w-8 h-8 ${isDragOver ? 'text-blue-500' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="text-lg font-medium text-slate-700 mb-1">
          Drop your image here, or <span className="text-blue-500 underline decoration-blue-300 underline-offset-2">browse</span>
        </p>
        <p className="text-sm text-slate-400">
          Supports JPG, PNG, WEBP • CTRL+V to Paste
        </p>
      </div>
    </div>
  );
};

export default DropZone;
