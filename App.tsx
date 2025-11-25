import React, { useState } from 'react';
import DropZone from './components/DropZone';
import DateList from './components/DateList';
import { extractDatesFromImage } from './services/geminiService';
import { ExtractionStatus } from './types';

const App: React.FC = () => {
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [currentMimeType, setCurrentMimeType] = useState<string>('');
  const [dates, setDates] = useState<string[]>([]);
  const [status, setStatus] = useState<ExtractionStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleImageSelected = async (base64: string, mimeType: string) => {
    // Construct the data URL for preview
    const dataUrl = `data:${mimeType};base64,${base64}`;
    setCurrentImage(dataUrl);
    setCurrentMimeType(mimeType);
    setErrorMessage(null);
    setDates([]);
    setStatus('processing');

    try {
      const extractedDates = await extractDatesFromImage(base64, mimeType);
      setDates(extractedDates);
      setStatus('success');
    } catch (error) {
      console.error(error);
      setErrorMessage("Failed to process the image. Please try again.");
      setStatus('error');
    }
  };

  const reset = () => {
    setCurrentImage(null);
    setCurrentMimeType('');
    setDates([]);
    setStatus('idle');
    setErrorMessage(null);
  };

  const copySerializedDates = () => {
    navigator.clipboard.writeText(dates.join(', '));
    alert('Copied to clipboard!'); 
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-slate-800 p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-sm border border-slate-100 mb-2">
            <svg className="w-8 h-8 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">ChronoExtract</h1>
          </div>
          <p className="text-slate-500 max-w-lg mx-auto text-sm md:text-base">
            Upload an image containing text to automatically extract and sort all visible dates chronologically.
          </p>
        </header>

        {/* Main Content Area */}
        <main className="space-y-8">
            
            {/* Top Grid: Input & Preview + List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            
            {/* Left Column: Input & Preview */}
            <section className="space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold text-slate-800">1. Upload Image</h2>
                        {currentImage && (
                            <button 
                                onClick={reset}
                                disabled={status === 'processing'}
                                className="text-xs text-red-500 hover:text-red-700 font-medium disabled:opacity-50"
                            >
                                Clear & Reset
                            </button>
                        )}
                    </div>

                    {!currentImage ? (
                    <DropZone onImageSelected={handleImageSelected} disabled={status === 'processing'} />
                    ) : (
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50 group">
                        <img 
                            src={currentImage} 
                            alt="Preview" 
                            className="w-full max-h-[400px] object-contain mx-auto"
                        />
                        {status === 'processing' && (
                            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                                <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-3"></div>
                                <p className="text-blue-600 font-medium animate-pulse">Analyzing image...</p>
                            </div>
                        )}
                    </div>
                    )}
                </div>
                
                {/* Error Message */}
                {status === 'error' && errorMessage && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 flex items-start">
                        <svg className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{errorMessage}</span>
                    </div>
                )}
            </section>

            {/* Right Column: Results */}
            <section className="h-full">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-full flex flex-col">
                    <h2 className="text-lg font-semibold text-slate-800 mb-4">2. Extracted Dates</h2>
                    <div className="flex-grow">
                        <DateList dates={dates} />
                    </div>
                </div>
            </section>
            
            </div>

            {/* Section 3: Comma Delimited Output */}
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-slate-800">3. Comma-Separated Output</h2>
                    <button 
                        onClick={copySerializedDates}
                        disabled={dates.length === 0}
                        className="text-xs font-medium bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                        </svg>
                        Copy to Clipboard
                    </button>
                </div>
                
                <textarea 
                    className="w-full h-24 p-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all placeholder:text-slate-400"
                    placeholder="Extracted dates will appear here as a continuous, comma-separated list (e.g., 2023-01-01, 2023-02-15)..."
                    value={dates.join(', ')}
                    readOnly
                />
            </section>

        </main>

        {/* Footer */}
        <footer className="text-center text-xs text-slate-400 py-6 border-t border-slate-200 mt-8">
            <p>Powered by Gemini 2.5 Flash</p>
        </footer>
      </div>
    </div>
  );
};

export default App;