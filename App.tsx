import React, { useState, useCallback } from 'react';
import { AppState, PresentationData } from './types';
import { generateSlidesFromPdf } from './services/geminiService';
import { downloadPresentation } from './services/pptxService';
import Header from './components/Header';
import DropZone from './components/DropZone';
import SlidePreview from './components/SlidePreview';
import { Download, ChevronLeft, RefreshCw, AlertTriangle, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [presentationData, setPresentationData] = useState<PresentationData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleFileAccepted = useCallback(async (file: File) => {
    setAppState(AppState.PROCESSING);
    setErrorMsg(null);

    try {
      // 1. Read file as Base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          // Remove Data-URI prefix (e.g. "data:application/pdf;base64,")
          const base64 = result.split(',')[1]; 
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // 2. Send to Gemini
      const data = await generateSlidesFromPdf(base64Data, file.type);
      setPresentationData(data);
      setAppState(AppState.REVIEW);

    } catch (err: any) {
      console.error(err);
      setAppState(AppState.ERROR);
      setErrorMsg(err.message || "An unexpected error occurred while processing the document.");
    }
  }, []);

  const handleReset = useCallback(() => {
    setAppState(AppState.IDLE);
    setPresentationData(null);
    setErrorMsg(null);
    setIsDownloading(false);
  }, []);

  const handleDownload = useCallback(async () => {
    if (!presentationData) return;
    
    setIsDownloading(true);
    try {
      await downloadPresentation(presentationData);
    } catch (error) {
      console.error("Download failed:", error);
      alert("Failed to download the presentation. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }, [presentationData]);

  return (
    <div className="h-full flex flex-col bg-slate-50">
      <Header />

      <main className="flex-1 overflow-hidden relative">
        {/* State: IDLE or PROCESSING */}
        {(appState === AppState.IDLE || appState === AppState.PROCESSING) && (
          <div className="h-full w-full flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-2xl">
              <DropZone onFileAccepted={handleFileAccepted} isLoading={appState === AppState.PROCESSING} />
            </div>
          </div>
        )}

        {/* State: ERROR */}
        {appState === AppState.ERROR && (
          <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-red-100 max-w-lg">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Processing Failed</h2>
              <p className="text-slate-600 mb-8">{errorMsg}</p>
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors"
              >
                <RefreshCw className="w-5 h-5" />
                Try Another File
              </button>
            </div>
          </div>
        )}

        {/* State: REVIEW */}
        {appState === AppState.REVIEW && presentationData && (
          <div className="h-full flex flex-col">
            {/* Toolbar */}
            <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
              <div className="flex items-center gap-4">
                 <button 
                  onClick={handleReset}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Back to Upload"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <div>
                  <h2 className="text-lg font-bold text-slate-800 leading-tight">
                    {presentationData.topic || "Generated Presentation"}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {presentationData.slides.length} slides generated
                  </p>
                </div>
              </div>
              
              <button
                onClick={handleDownload}
                disabled={isDownloading}
                className={`flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm shadow-indigo-200 transition-all ${isDownloading ? 'opacity-75 cursor-wait' : 'hover:bg-indigo-700 active:scale-95'}`}
              >
                {isDownloading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Download className="w-5 h-5" />
                )}
                <span>{isDownloading ? "Generating..." : "Download .pptx"}</span>
              </button>
            </div>

            {/* Preview Grid */}
            <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
              <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 pb-12">
                {presentationData.slides.map((slide, index) => (
                  <SlidePreview key={index} slide={slide} index={index} />
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;