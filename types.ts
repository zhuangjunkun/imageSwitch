
export type ObjectFit = 'cover' | 'contain' | 'fill' | 'scale-down';

export interface ImageItem {
  id: string;
  url: string;
  name: string;
  width: number;
  height: number;
  file: File;
  // Individual properties
  fit: ObjectFit;
  scale: number; // 0.1 to 3.0 (zoom inside frame)
  aspectRatio: number; // used for automatic frame sizing in auto layouts
  
  // Manual Positioning (0.0 to 1.0 relative to canvas)
  x: number;
  y: number;
  manualWidth: number;  // Normalized width (0.0 - 1.0)
  manualHeight: number; // Normalized height (0.0 - 1.0)
  zIndex: number;
}

export enum LayoutMode {
  GRID = 'GRID',
  VERTICAL = 'VERTICAL',
  HORIZONTAL = 'HORIZONTAL',
  FREE = 'FREE', // Masonry
  MANUAL = 'MANUAL' // New: Drag & Drop
}

export interface CanvasConfig {
  width: number;
  height: number;
  padding: number;
  gap: number;
  backgroundColor: string;
  borderRadius: number;
}
