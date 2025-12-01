import React from 'react';
import { SlideContent } from '../types';
import { Monitor, MessageSquare } from 'lucide-react';

interface SlidePreviewProps {
  slide: SlideContent;
  index: number;
}

const SlidePreview: React.FC<SlidePreviewProps> = ({ slide, index }) => {
  return (
    <div className="flex flex-col gap-4">
      {/* Slide Visual */}
      <div className="aspect-video bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden flex flex-col relative group">
        <div className="h-2 w-full bg-indigo-600"></div>
        
        <div className="p-8 flex-1 flex flex-col">
          <h3 className="text-xl font-bold text-slate-800 mb-6 font-sans">
            {slide.title}
          </h3>
          
          <ul className="space-y-3 flex-1">
            {slide.points.map((point, i) => (
              <li key={i} className="flex items-start gap-3 text-slate-600">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
                <span className="text-sm leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>

          <div className="mt-auto flex justify-between items-end pt-4 border-t border-slate-100">
            <span className="text-xs text-slate-400 font-semibold">William Cruz</span>
            <span className="text-xs text-slate-400">{index + 1}</span>
          </div>
        </div>
      </div>

      {/* Speaker Notes */}
      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 text-sm text-slate-600 flex gap-3">
        <MessageSquare className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-700 block mb-1">Speaker Notes:</span>
          <p className="leading-relaxed text-slate-500 italic">
            {slide.speakerNotes || "No notes generated for this slide."}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SlidePreview;