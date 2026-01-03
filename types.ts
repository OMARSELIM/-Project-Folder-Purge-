import React from 'react';

// Define file status types
export type FileStatus = 'pending' | 'keep' | 'delete';

// Structure representing a file read from the input
export interface ProjectFile {
  id: string;
  name: string;
  path: string; // Relative path
  size: number; // In bytes
  lastModified: number; // Timestamp
  type: string; // MIME or extension
  status: FileStatus;
  aiReason?: string;
  category?: 'backup' | 'temp' | 'old' | 'media' | 'document' | 'other';
}

// Structure for the AI response
export interface AnalysisResponse {
  files: {
    name: string;
    path: string;
    action: 'keep' | 'delete';
    reason: string;
    category: string;
  }[];
}

// Extend HTMLInputElement to support webkitdirectory for folder selection in TS
declare module 'react' {
  interface InputHTMLAttributes<T> extends React.HTMLAttributes<T> {
    webkitdirectory?: string;
    directory?: string;
  }
}