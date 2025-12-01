import React, { useCallback, useState } from "react";
import { Upload, FileText, AlertCircle } from "lucide-react";

interface DropZoneProps {
  onFileAccepted: (file: File) => void;
  isLoading: boolean;
}

const DropZone: React.FC<DropZoneProps> = ({ onFileAccepted, isLoading }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!isLoading) setIsDragOver(true);
  }, [isLoading]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const validateAndAccept = useCallback((file: File) => {
    setError(null);
    if (file.type !== "application/pdf") {
      setError("Please upload a valid PDF file.");
      return;
    }
    // Limit to ~20MB for browser performance sanity, though Gemini supports more
    if (file.size > 20 * 1024 * 1024) {
      setError("File size is too large. Please upload a PDF under 20MB.");
      return;
    }
    onFileAccepted(file);
  }, [onFileAccepted]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (isLoading) return;

      const file = e.dataTransfer.files[0];
      if (file) {
        validateAndAccept(file);
      }
    },
    [isLoading, validateAndAccept]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        validateAndAccept(file);
      }
    },
    [validateAndAccept]
  );

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative group border-2 border-dashed rounded-2xl p-12 transition-all duration-300 ease-in-out
        flex flex-col items-center justify-center text-center cursor-pointer min-h-[400px]
        ${
          isLoading
            ? "border-slate-200 bg-slate-50 cursor-not-allowed opacity-60"
            : isDragOver
            ? "border-indigo-500 bg-indigo-50 scale-[1.01]"
            : "border-slate-300 hover:border-indigo-400 hover:bg-slate-50"
        }
      `}
    >
      <input
        type="file"
        accept="application/pdf"
        onChange={handleInputChange}
        disabled={isLoading}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
      />
      
      <div className="bg-white p-4 rounded-full shadow-sm mb-6 group-hover:shadow-md transition-shadow">
        {isLoading ? (
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        ) : (
          <Upload className={`w-10 h-10 ${isDragOver ? "text-indigo-600" : "text-slate-400 group-hover:text-indigo-500"}`} />
        )}
      </div>

      <h3 className="text-xl font-semibold text-slate-800 mb-2">
        {isLoading ? "Analyzing Document..." : "Upload your PDF"}
      </h3>
      
      <p className="text-slate-500 max-w-sm mb-6">
        {isLoading
          ? "Gemini is reading your file and generating slides. This may take a minute."
          : "Drag and drop your PDF here, or click to browse. We'll convert it into a presentation instantly."}
      </p>

      {!isLoading && (
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-slate-200 shadow-sm text-sm text-slate-600">
          <FileText className="w-4 h-4 text-indigo-500" />
          <span>Supports PDF up to 20MB</span>
        </div>
      )}

      {error && (
        <div className="absolute bottom-6 flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-lg text-sm animate-bounce">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
};

export default DropZone;