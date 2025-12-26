
import React from 'react';
import { ImageItem } from '../types';

interface ImageStripProps {
  images: ImageItem[];
  onRemove: (id: string) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const ImageStrip: React.FC<ImageStripProps> = ({ images, onRemove, selectedId, onSelect }) => {
  return (
    <div className="w-24 border-l border-slate-800 bg-slate-900/50 flex flex-col items-center py-6 gap-4 overflow-y-auto overflow-x-hidden backdrop-blur-sm">
      <div className="flex flex-col items-center gap-1 mb-2">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Assets</span>
        <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700">
           {images.length}
        </span>
      </div>
      
      {images.map(img => (
        <div key={img.id} className="relative group px-2">
          <div 
            onClick={() => onSelect(img.id)}
            className={`w-16 h-16 rounded-lg overflow-hidden border cursor-pointer transition-all shadow-lg shadow-black/20 ${
              selectedId === img.id ? 'border-indigo-500 ring-2 ring-indigo-500/50' : 'border-slate-700 group-hover:border-slate-500'
            }`}
          >
            <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
          </div>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onRemove(img.id);
            }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-red-400"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
      ))}

      {images.length === 0 && (
        <div className="flex flex-col items-center opacity-20 mt-10">
          <i className="fas fa-layer-group text-xl mb-1"></i>
          <span className="text-[8px] uppercase">Empty</span>
        </div>
      )}
    </div>
  );
};

export default ImageStrip;
