
import React, { useState } from 'react';
import { ImageItem, LayoutMode, CanvasConfig, ObjectFit } from './types';
import Sidebar from './components/Sidebar';
import CollageCanvas from './components/CollageCanvas';
import ImageStrip from './components/ImageStrip';
import { generateCollageDescription } from './services/geminiService';

const App: React.FC = () => {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(LayoutMode.GRID);
  const [aiDescription, setAiDescription] = useState<string>('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [canvasConfig, setCanvasConfig] = useState<CanvasConfig>({
    width: 1200,
    height: 1200,
    padding: 40,
    gap: 20,
    backgroundColor: '#ffffff',
    borderRadius: 8
  });

  const handleFilesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles: File[] = Array.from(e.target.files);
    
    newFiles.forEach((file: File, index) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const newItem: ImageItem = {
          id: Math.random().toString(36).substr(2, 9),
          url,
          name: file.name,
          width: img.width,
          height: img.height,
          file: file,
          fit: 'cover',
          scale: 1,
          aspectRatio: img.width / img.height,
          // Random-ish initial position for manual mode
          x: 0.1 + (Math.random() * 0.4),
          y: 0.1 + (Math.random() * 0.4),
          manualWidth: 0.3,
          manualHeight: 0.3 * (img.height / img.width),
          zIndex: images.length + index
        };
        setImages(prev => [...prev, newItem]);
      };
      img.src = url;
    });
  };

  const updateImageProperty = (id: string, updates: Partial<ImageItem>) => {
    setImages(prev => prev.map(img => img.id === id ? { ...img, ...updates } : img));
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const filtered = prev.filter(img => img.id !== id);
      const removed = prev.find(img => img.id === id);
      if (removed) URL.revokeObjectURL(removed.url);
      return filtered;
    });
    if (selectedImageId === id) setSelectedImageId(null);
  };

  const handleMagicDescribe = async () => {
    if (images.length === 0) return;
    setIsGeneratingAi(true);
    const desc = await generateCollageDescription(images);
    setAiDescription(desc);
    setIsGeneratingAi(false);
  };

  const selectedImage = images.find(img => img.id === selectedImageId);

  const bringToFront = (id: string) => {
    const maxZ = Math.max(0, ...images.map(img => img.zIndex));
    updateImageProperty(id, { zIndex: maxZ + 1 });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-200">
      <Sidebar 
        config={canvasConfig} 
        setConfig={setCanvasConfig} 
        layout={layoutMode} 
        setLayout={setLayoutMode}
        onUpload={handleFilesUpload}
        imagesCount={images.length}
        selectedImage={selectedImage}
        onUpdateImage={updateImageProperty}
        onBringToFront={bringToFront}
      />

      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <i className="fas fa-layer-group text-white"></i>
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              SmartStitch Pro
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
             {images.length > 0 && (
               <div className="flex items-center gap-2">
                 <span className="text-[10px] text-slate-500 hidden sm:inline">
                   {layoutMode === LayoutMode.MANUAL ? 'Drag images to rearrange' : 'Automatic Layout Active'}
                 </span>
                 <button 
                  onClick={handleMagicDescribe}
                  disabled={isGeneratingAi}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-400 rounded-full text-sm font-medium transition-all disabled:opacity-50"
                >
                  <i className={`fas ${isGeneratingAi ? 'fa-spinner fa-spin' : 'fa-magic'}`}></i>
                  {isGeneratingAi ? 'Thinking...' : 'AI Vibe Check'}
                </button>
               </div>
             )}
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          <div 
            className="flex-1 bg-slate-950 p-8 flex items-center justify-center overflow-auto pattern-grid"
            onClick={() => setSelectedImageId(null)}
          >
            {images.length === 0 ? (
              <div className="text-center animate-in fade-in zoom-in duration-500">
                <div className="mb-6 w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center mx-auto border border-slate-800">
                  <i className="fas fa-images text-4xl text-slate-700"></i>
                </div>
                <h2 className="text-2xl font-semibold text-slate-300 mb-2">Start your masterpiece</h2>
                <p className="text-slate-500 max-w-xs mx-auto mb-8">Upload images from the sidebar to begin stitching them together.</p>
                <label className="cursor-pointer bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20 active:scale-95">
                  Upload Images
                  <input type="file" multiple className="hidden" onChange={handleFilesUpload} accept="image/*" />
                </label>
              </div>
            ) : (
              <div onClick={(e) => e.stopPropagation()} className="relative">
                <CollageCanvas 
                  images={images} 
                  config={canvasConfig} 
                  layout={layoutMode} 
                  title={aiDescription}
                  selectedId={selectedImageId}
                  onSelectImage={setSelectedImageId}
                  onUpdateImage={updateImageProperty}
                />
              </div>
            )}
          </div>

          <ImageStrip 
            images={images} 
            onRemove={removeImage} 
            selectedId={selectedImageId}
            onSelect={setSelectedImageId}
          />
        </div>
      </main>

      <style>{`
        .pattern-grid {
          background-image: radial-gradient(#1e293b 1px, transparent 1px);
          background-size: 24px 24px;
        }
      `}</style>
    </div>
  );
};

export default App;
