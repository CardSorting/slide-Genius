export interface SlideContent {
  title: string;
  points: string[];
  speakerNotes: string;
}

export interface PresentationData {
  slides: SlideContent[];
  topic?: string;
}

export enum AppState {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  REVIEW = 'REVIEW',
  ERROR = 'ERROR'
}

export type PresentationStyle = 'creative' | 'elementary' | 'professional' | 'academic';

// Global definition for the PptxGenJS library loaded via script tag
declare global {
  interface Window {
    PptxGenJS: any;
  }
}