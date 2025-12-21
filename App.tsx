import React, { useState, useCallback } from 'react';
import { AppState, PresentationData, PresentationStyle } from './types';
import { generateSlidesFromPdf, editImageWithGemini, generateSlidesFromTopic } from './services/geminiService';
import { downloadPresentation } from './services/pptxService';
import Header from './components/Header';
import DropZone from './components/DropZone';
import SlidePreview from './components/SlidePreview';
import ImageEditor from './components/ImageEditor';
import { Download, ChevronLeft, RefreshCw, AlertTriangle, Loader2, FileText, Palette, Image as ImageIcon, Sparkles, Wand2 } from 'lucide-react';

type AppMode = 'PDF' | 'IMAGE';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [appMode, setAppMode] = useState<AppMode>('PDF');
  
  // PDF/Topic Mode State
  const [presentationData, setPresentationData] = useState<PresentationData | null>(null);
  const [topicInput, setTopicInput] = useState('');
  
  // Image Mode State
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [originalMime, setOriginalMime] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generatedMime, setGeneratedMime] = useState<string | null>(null);
  const [isImageGenerating, setIsImageGenerating] = useState(false);

  // Shared State
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<PresentationStyle>('creative');

  const handleFileAccepted = useCallback(async (file: File) => {
    setAppState(AppState.PROCESSING);
    setErrorMsg(null);
    setUploadedFileName(file.name);

    try {
      // 1. Read file as Base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          const base64 = result.split(',')[1]; 
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // 2. Determine Mode based on file type
      if (file.type === 'application/pdf') {
        setAppMode('PDF');
        // PDF Processing
        const data = await generateSlidesFromPdf(base64Data, file.type);
        setPresentationData(data);
        setAppState(AppState.REVIEW);
      } else if (file.type.startsWith('image/')) {
        setAppMode('IMAGE');
        // Image Prep
        setOriginalImage(base64Data);
        setOriginalMime(file.type);
        setAppState(AppState.REVIEW); // We reuse REVIEW state for Image Editor view
      }

    } catch (err: any) {
      console.error(err);
      setAppState(AppState.ERROR);
      setErrorMsg(err.message || "An unexpected error occurred while processing the file.");
    }
  }, []);

  const handleTopicSubmit = useCallback(async () => {
    if (!topicInput.trim()) return;
    
    setAppState(AppState.PROCESSING);
    setErrorMsg(null);
    setAppMode('PDF'); // Reuse the slide viewer mode
    setUploadedFileName(null);

    try {
      const data = await generateSlidesFromTopic(topicInput);
      setPresentationData(data);
      setAppState(AppState.REVIEW);
    } catch (err: any) {
      console.error(err);
      setAppState(AppState.ERROR);
      setErrorMsg(err.message || "Failed to generate slides from topic.");
    }
  }, [topicInput]);

  const handleImageGeneration = async (prompt: string) => {
    if (!originalImage || !originalMime) return;
    
    setIsImageGenerating(true);
    setErrorMsg(null);
    
    try {
      const result = await editImageWithGemini(originalImage, originalMime, prompt);
      setGeneratedImage(result.base64);
      setGeneratedMime(result.mimeType);
    } catch (err: any) {
      console.error(err);
      alert("Failed to edit image: " + err.message);
    } finally {
      setIsImageGenerating(false);
    }
  };

  const handleReset = useCallback(() => {
    setAppState(AppState.IDLE);
    setPresentationData(null);
    setOriginalImage(null);
    setGeneratedImage(null);
    setErrorMsg(null);
    setIsDownloading(false);
    setUploadedFileName(null);
    setTopicInput('');
    // We don't reset selectedStyle so user preference persists
  }, []);

  const handleDownloadPptx = useCallback(async () => {
    if (!presentationData) return;
    
    setIsDownloading(true);
    try {
      await downloadPresentation(presentationData, selectedStyle);
    } catch (error) {
      console.error("Download failed:", error);
      alert("Failed to download the presentation. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }, [presentationData, selectedStyle]);

  const handleTopicKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleTopicSubmit();
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50">
      <Header />

      <main className="flex-1 overflow-hidden relative">
        
        {/* State: IDLE or PROCESSING */}
        {(appState === AppState.IDLE || appState === AppState.PROCESSING) && (
          <div className="absolute inset-0 overflow-y-auto">
            <div className="min-h-full w-full flex flex-col items-center justify-center p-6">
              <div className="w-full max-w-2xl flex flex-col gap-6">
                
                {/* Style Selector - Moved to Start Screen */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                          <Palette className="w-5 h-5" />
                      </div>
                      <div>
                          <h3 className="text-sm font-semibold text-slate-800">Presentation Style</h3>
                          <p className="text-xs text-slate-500">Select visual theme for slides</p>
                      </div>
                  </div>
                  <select 
                      value={selectedStyle}
                      onChange={(e) => setSelectedStyle(e.target.value as PresentationStyle)}
                      className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 min-w-[200px]"
                      disabled={appState === AppState.PROCESSING}
                    >
                      <option value="creative">Creative (Y2K Pastel)</option>
                      <option value="elementary">Elementary (Grade 3-5)</option>
                      <option value="professional">Professional (Corporate Moe)</option>
                      <option value="academic">Academic (Pastel Academia)</option>
                    </select>
                </div>

                {/* Topic Generator Input */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-amber-100 p-2 rounded-lg text-amber-600">
                        <Sparkles className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-800">Generate from Topic</h3>
                  </div>
                  
                  <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={topicInput}
                        onChange={(e) => setTopicInput(e.target.value)}
                        onKeyDown={handleTopicKeyDown}
                        placeholder="Enter a topic (e.g., The Future of AI, History of Rome)..."
                        className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all disabled:bg-slate-50"
                        disabled={appState === AppState.PROCESSING}
                      />
                      <button 
                        onClick={handleTopicSubmit}
                        disabled={!topicInput.trim() || appState === AppState.PROCESSING}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center gap-2 whitespace-nowrap"
                      >
                        {appState === AppState.PROCESSING && topicInput.trim() ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Wand2 className="w-4 h-4" />
                        )}
                        Generate
                      </button>
                  </div>
                </div>

                <div className="relative flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200"></div>
                  </div>
                  <div className="relative bg-slate-50 px-4 text-sm text-slate-400 font-medium">
                    OR UPLOAD FILE
                  </div>
                </div>

                <DropZone onFileAccepted={handleFileAccepted} isLoading={appState === AppState.PROCESSING} />
              </div>
            </div>
          </div>
        )}

        {/* State: ERROR */}
        {appState === AppState.ERROR && (
          <div className="absolute inset-0 overflow-y-auto">
            <div className="min-h-full w-full flex flex-col items-center justify-center p-6 text-center">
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
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* State: REVIEW - Split based on Mode */}
        {appState === AppState.REVIEW && (
          appMode === 'IMAGE' ? (
             <ImageEditor 
                originalImage={originalImage!}
                originalMimeType={originalMime!}
                generatedImage={generatedImage}
                generatedMimeType={generatedMime}
                onGenerate={handleImageGeneration}
                isGenerating={isImageGenerating}
                onReset={handleReset}
             />
          ) : (
             presentationData && (
              <div className="h-full flex flex-col">
                {/* Toolbar */}
                <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col md:flex-row items-center justify-between shadow-sm z-10 gap-4">
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <button 
                      onClick={handleReset}
                      className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Back to Start"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-slate-800 leading-tight truncate pr-4">
                        {presentationData.topic || "Generated Presentation"}
                      </h2>
                      <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                        {uploadedFileName && (
                          <>
                            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-medium border border-slate-200 flex items-center gap-1.5 max-w-[200px]" title={uploadedFileName || ''}>
                                <FileText className="w-3 h-3 flex-shrink-0" />
                                <span className="truncate">{uploadedFileName}</span>
                            </span>
                            <span className="text-slate-300">•</span>
                          </>
                        )}
                        <span className="whitespace-nowrap">{presentationData.slides.length} slides</span>
                        <span className="text-slate-300">•</span>
                        <span className="capitalize text-indigo-600 font-medium">{selectedStyle} Style</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                    <button
                      onClick={handleDownloadPptx}
                      disabled={isDownloading}
                      className={`flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm shadow-indigo-200 transition-all ${isDownloading ? 'opacity-75 cursor-wait' : 'hover:bg-indigo-700 active:scale-95'}`}
                    >
                      {isDownloading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Download className="w-5 h-5" />
                      )}
                      <span>{isDownloading ? "Generating..." : "Download PPTX"}</span>
                    </button>
                  </div>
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
            )
          )
        )}
      </main>
    </div>
  );
};

export default App;