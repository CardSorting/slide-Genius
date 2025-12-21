import React, { useState } from 'react';
import { Sparkles, Download, ArrowRight, Image as ImageIcon, RotateCcw, Wand2 } from 'lucide-react';

interface ImageEditorProps {
  originalImage: string; // base64
  originalMimeType: string;
  onGenerate: (prompt: string) => Promise<void>;
  isGenerating: boolean;
  generatedImage: string | null; // base64
  generatedMimeType: string | null;
  onReset: () => void;
}

const ImageEditor: React.FC<ImageEditorProps> = ({
  originalImage,
  originalMimeType,
  onGenerate,
  isGenerating,
  generatedImage,
  generatedMimeType,
  onReset
}) => {
  const [prompt, setPrompt] = useState('');

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    onGenerate(prompt);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  const handleDownload = () => {
    if (!generatedImage || !generatedMimeType) return;
    const link = document.createElement('a');
    link.href = `data:${generatedMimeType};base64,${generatedImage}`;
    link.download = `edited-image-${Date.now()}.${generatedMimeType.split('/')[1]}`;
    link.click();
  };

  return (
    <div className="h-full flex flex-col bg-slate-50">
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
            <div className="max-w-6xl mx-auto h-full flex flex-col">
                
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-purple-600 p-2 rounded-lg">
                            <Wand2 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900">Image Studio</h2>
                            <p className="text-slate-500">Powered by Gemini 2.5 Flash Image</p>
                        </div>
                    </div>
                    <button 
                        onClick={onReset}
                        className="text-slate-500 hover:text-slate-800 font-medium px-4 py-2 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-2"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Start Over
                    </button>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
                    
                    {/* Original Image */}
                    <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col">
                        <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-slate-700">
                            <ImageIcon className="w-4 h-4 text-slate-400" />
                            Original
                        </div>
                        <div className="flex-1 bg-slate-100 rounded-xl overflow-hidden relative flex items-center justify-center border border-slate-100/50 pattern-bg">
                            <img 
                                src={`data:${originalMimeType};base64,${originalImage}`} 
                                alt="Original" 
                                className="max-w-full max-h-full object-contain"
                            />
                        </div>
                    </div>

                    {/* Arrow (Desktop) */}
                    <div className="hidden lg:flex items-center justify-center">
                        <div className="bg-white p-3 rounded-full shadow-sm border border-slate-200 text-slate-400">
                            <ArrowRight className="w-6 h-6" />
                        </div>
                    </div>

                    {/* Generated Image */}
                    <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col relative overflow-hidden">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2 text-sm font-semibold text-purple-700">
                                <Sparkles className="w-4 h-4" />
                                Generated Result
                            </div>
                            {generatedImage && (
                                <button 
                                    onClick={handleDownload}
                                    className="text-xs bg-purple-50 text-purple-700 hover:bg-purple-100 px-3 py-1.5 rounded-full font-medium transition-colors flex items-center gap-1.5"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                    Save
                                </button>
                            )}
                        </div>
                        
                        <div className={`flex-1 bg-slate-100 rounded-xl overflow-hidden relative flex items-center justify-center border border-slate-100/50 ${!generatedImage ? 'bg-slate-50' : ''}`}>
                            {isGenerating ? (
                                <div className="text-center p-6">
                                    <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
                                    <p className="text-purple-900 font-medium animate-pulse">Designing your image...</p>
                                    <p className="text-purple-600/70 text-sm mt-1">Applying visual edits</p>
                                </div>
                            ) : generatedImage ? (
                                <img 
                                    src={`data:${generatedMimeType};base64,${generatedImage}`} 
                                    alt="Generated" 
                                    className="max-w-full max-h-full object-contain"
                                />
                            ) : (
                                <div className="text-center p-8 text-slate-400">
                                    <Wand2 className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                    <p>Enter a prompt below to generate an edited version.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Control Bar */}
                <div className="mt-6 bg-white p-2 rounded-2xl border border-slate-200 shadow-lg flex gap-2 items-center">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder='Describe your edit (e.g., "Add a retro filter", "Make it snowy", "Remove the person")'
                            className="w-full pl-5 pr-4 py-4 rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-slate-50 transition-colors"
                            disabled={isGenerating}
                        />
                    </div>
                    <button
                        onClick={handleGenerate}
                        disabled={!prompt.trim() || isGenerating}
                        className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-semibold transition-all shadow-md shadow-purple-200 flex items-center gap-2"
                    >
                        {isGenerating ? <Sparkles className="w-5 h-5 animate-spin" /> : <Wand2 className="w-5 h-5" />}
                        Generate
                    </button>
                </div>

            </div>
        </div>
    </div>
  );
};

export default ImageEditor;