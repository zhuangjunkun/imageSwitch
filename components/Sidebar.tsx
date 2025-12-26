
import React from 'react';
import { LayoutMode, CanvasConfig, ImageItem, ObjectFit } from '../types';

interface SidebarProps {
  config: CanvasConfig;
  setConfig: React.Dispatch<React.SetStateAction<CanvasConfig>>;
  layout: LayoutMode;
  setLayout: (mode: LayoutMode) => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  imagesCount: number;
  selectedImage?: ImageItem;
  onUpdateImage: (id: string, updates: Partial<ImageItem>) => void;
  onBringToFront: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  config, 
  setConfig, 
  layout, 
  setLayout, 
  onUpload, 
  imagesCount,
  selectedImage,
  onUpdateImage,
  onBringToFront
}) => {
  return (
    <aside className="w-80 h-full bg-slate-900 border-r border-slate-800 flex flex-col z-10 overflow-y-auto">
      <div className="p-6 space-y-8">
        
        {/* Conditional Image Editor */}
        {selectedImage ? (
          <section className="animate-in slide-in-from-left-4 duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Image Editor</h3>
              <button 
                onClick={() => onBringToFront(selectedImage.id)}
                className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1"
              >
                <i className="fas fa-layer-group"></i> Front
              </button>
            </div>

            <div className="space-y-5 bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
              {/* Display Mode */}
              <div>
                <label className="text-xs text-slate-400 block mb-2">Display Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['cover', 'contain', 'fill', 'scale-down'] as ObjectFit[]).map(fit => (
                    <button
                      key={fit}
                      onClick={() => onUpdateImage(selectedImage.id, { fit })}
                      className={`px-2 py-1.5 rounded text-[10px] font-medium border transition-all capitalize ${
                        selectedImage.fit === fit 
                        ? 'bg-indigo-600 border-indigo-500 text-white' 
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      {fit}
                    </button>
                  ))}
                </div>
              </div>

              {/* Individual Scale */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs text-slate-400">Content Zoom: {(selectedImage.scale * 100).toFixed(0)}%</label>
                </div>
                <input 
                  type="range" min="0.1" max="3" step="0.1"
                  value={selectedImage.scale}
                  onChange={(e) => onUpdateImage(selectedImage.id, { scale: Number(e.target.value) })}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Manual Sizing - only relevant in Manual mode visually, but available anytime */}
              {layout === LayoutMode.MANUAL && (
                <div>
                   <label className="text-xs text-slate-400 block mb-1.5">Frame Size (Manual Mode)</label>
                   <div className="flex gap-2">
                      <div className="flex-1">
                        <input 
                          type="range" min="0.05" max="1" step="0.01"
                          value={selectedImage.manualWidth}
                          onChange={(e) => onUpdateImage(selectedImage.id, { manualWidth: Number(e.target.value) })}
                          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                        />
                        <span className="text-[9px] text-slate-500 block text-center mt-1">Width</span>
                      </div>
                      <div className="flex-1">
                        <input 
                          type="range" min="0.05" max="1" step="0.01"
                          value={selectedImage.manualHeight}
                          onChange={(e) => onUpdateImage(selectedImage.id, { manualHeight: Number(e.target.value) })}
                          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                        />
                        <span className="text-[9px] text-slate-500 block text-center mt-1">Height</span>
                      </div>
                   </div>
                </div>
              )}

              {/* Slot Aspect Ratio / Frame Shape */}
              {layout !== LayoutMode.MANUAL && (
                <div>
                  <label className="text-xs text-slate-400 block mb-2">Auto-Layout Frame Ratio</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Auto', val: selectedImage.width / selectedImage.height },
                      { label: '1:1', val: 1 },
                      { label: '4:3', val: 4/3 },
                      { label: '3:4', val: 3/4 },
                      { label: '16:9', val: 16/9 },
                      { label: '9:16', val: 9/16 }
                    ].map(ar => (
                      <button
                        key={ar.label}
                        onClick={() => onUpdateImage(selectedImage.id, { aspectRatio: ar.val })}
                        className={`px-1 py-1 rounded text-[10px] font-medium border transition-all ${
                          Math.abs(selectedImage.aspectRatio - ar.val) < 0.01
                          ? 'bg-indigo-600 border-indigo-500 text-white' 
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        {ar.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <button 
              onClick={() => onUpdateImage(selectedImage.id, { fit: 'cover', scale: 1, aspectRatio: selectedImage.width / selectedImage.height, manualWidth: 0.3, manualHeight: 0.3 * (selectedImage.height / selectedImage.width) })}
              className="w-full mt-4 py-2 border border-slate-700 text-slate-500 text-[10px] rounded hover:text-slate-300 transition-colors"
            >
              Reset Settings
            </button>
          </section>
        ) : (
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Library</h3>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-700 rounded-xl hover:border-indigo-500 hover:bg-slate-800/50 cursor-pointer transition-all group">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <i className="fas fa-cloud-upload-alt text-2xl text-slate-500 group-hover:text-indigo-400 mb-2"></i>
                <p className="text-sm text-slate-400 group-hover:text-slate-300 font-medium">Add Images</p>
              </div>
              <input type="file" multiple className="hidden" onChange={onUpload} accept="image/*" />
            </label>
          </section>
        )}

        {/* Global Layout Presets */}
        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Layout Modes</h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: LayoutMode.GRID, label: 'Grid', icon: 'fa-th-large' },
              { id: LayoutMode.VERTICAL, label: 'Vertical', icon: 'fa-arrows-alt-v' },
              { id: LayoutMode.HORIZONTAL, label: 'Horizontal', icon: 'fa-arrows-alt-h' },
              { id: LayoutMode.FREE, label: 'Masonry', icon: 'fa-columns' },
              { id: LayoutMode.MANUAL, label: 'Manual', icon: 'fa-hand-paper' }
            ].map(mode => (
              <button
                key={mode.id}
                onClick={() => setLayout(mode.id)}
                className={`flex items-center gap-2 p-3 rounded-lg border text-sm font-medium transition-all ${
                  layout === mode.id 
                  ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400' 
                  : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
              >
                <i className={`fas ${mode.icon}`}></i>
                {mode.label}
              </button>
            ))}
          </div>
        </section>

        {/* Global Canvas Settings */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Canvas Config</h3>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1.5">Canvas Size (px)</label>
              <div className="flex gap-2">
                <input 
                  type="number" 
                  value={config.width}
                  onChange={(e) => setConfig(prev => ({ ...prev, width: Number(e.target.value) }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-200 text-xs"
                />
                <span className="flex items-center text-slate-600">×</span>
                <input 
                  type="number" 
                  value={config.height}
                  onChange={(e) => setConfig(prev => ({ ...prev, height: Number(e.target.value) }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-200 text-xs"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Aesthetics */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Aesthetics</h3>
          
          <div>
            <label className="text-xs text-slate-400 block mb-1.5">Corner Radius: {config.borderRadius}px</label>
            <input 
              type="range" min="0" max="100" step="1"
              value={config.borderRadius}
              onChange={(e) => setConfig(prev => ({ ...prev, borderRadius: Number(e.target.value) }))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1.5">Gaps: {config.gap}px</label>
            <input 
              type="range" min="0" max="100" step="1"
              value={config.gap}
              onChange={(e) => setConfig(prev => ({ ...prev, gap: Number(e.target.value) }))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          <div>
             <label className="text-xs text-slate-400 block mb-1.5">Background</label>
             <div className="flex gap-2">
                <input 
                  type="color"
                  value={config.backgroundColor}
                  onChange={(e) => setConfig(prev => ({ ...prev, backgroundColor: e.target.value }))}
                  className="w-8 h-8 rounded border-none bg-transparent cursor-pointer"
                />
                <input 
                  type="text"
                  value={config.backgroundColor}
                  onChange={(e) => setConfig(prev => ({ ...prev, backgroundColor: e.target.value }))}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1 text-[10px] text-slate-200 uppercase"
                />
             </div>
          </div>
        </section>

        <div className="pt-4 pb-8">
          <button 
            disabled={imagesCount === 0}
            onClick={() => {
              const canvas = document.getElementById('collage-canvas') as HTMLCanvasElement;
              if (canvas) {
                const link = document.createElement('a');
                link.download = `SmartStitch-Collage-${Date.now()}.png`;
                link.href = canvas.toDataURL('image/png', 1.0);
                link.click();
              }
            }}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2"
          >
            <i className="fas fa-download"></i>
            Download PNG
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
