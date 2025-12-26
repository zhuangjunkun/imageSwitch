
import React, { useEffect, useRef, useState } from 'react';
import { ImageItem, LayoutMode, CanvasConfig, ObjectFit } from '../types';

interface CollageCanvasProps {
  images: ImageItem[];
  config: CanvasConfig;
  layout: LayoutMode;
  title?: string;
  selectedId: string | null;
  onSelectImage: (id: string | null) => void;
  onUpdateImage: (id: string, updates: Partial<ImageItem>) => void;
}

const CollageCanvas: React.FC<CollageCanvasProps> = ({ 
  images, 
  config, 
  layout, 
  title,
  selectedId,
  onSelectImage,
  onUpdateImage
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Draw Logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = config.width;
    canvas.height = config.height;

    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (images.length === 0) return;

    const availableWidth = canvas.width - (config.padding * 2);
    const availableHeight = canvas.height - (config.padding * 2);
    const startX = config.padding;
    const startY = config.padding;

    const drawAll = async () => {
      const imgElements = await Promise.all(
        images.map(imgData => {
          return new Promise<{ el: HTMLImageElement, data: ImageItem }>((resolve) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve({ el: img, data: imgData });
            img.src = imgData.url;
          });
        })
      );

      // Sort by zIndex for correct layering
      const sortedElements = [...imgElements].sort((a, b) => a.data.zIndex - b.data.zIndex);

      if (layout === LayoutMode.MANUAL) {
        drawManual(ctx, sortedElements, canvas.width, canvas.height);
      } else {
        switch (layout) {
          case LayoutMode.GRID:
            drawGrid(ctx, sortedElements, availableWidth, availableHeight, startX, startY);
            break;
          case LayoutMode.VERTICAL:
            drawVertical(ctx, sortedElements, availableWidth, availableHeight, startX, startY);
            break;
          case LayoutMode.HORIZONTAL:
            drawHorizontal(ctx, sortedElements, availableWidth, availableHeight, startX, startY);
            break;
          case LayoutMode.FREE:
            drawMasonry(ctx, sortedElements, availableWidth, availableHeight, startX, startY);
            break;
        }
      }

      if (title) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        const textHeight = 40;
        ctx.fillRect(0, canvas.height - textHeight - 20, canvas.width, textHeight + 20);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '500 24px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(title, canvas.width / 2, canvas.height - 30);
      }
    };

    drawAll();
  }, [images, config, layout, title, selectedId]);

  const drawManual = (ctx: CanvasRenderingContext2D, items: { el: HTMLImageElement, data: ImageItem }[], cw: number, ch: number) => {
    items.forEach((item) => {
      const x = item.data.x * cw;
      const y = item.data.y * ch;
      const w = item.data.manualWidth * cw;
      const h = item.data.manualHeight * ch;
      
      drawImageWithFit(ctx, item.el, item.data, x, y, w, h, config.borderRadius);

      // Draw selection border in manual mode
      if (item.data.id === selectedId) {
        ctx.save();
        ctx.strokeStyle = '#6366f1';
        ctx.setLineDash([10, 5]);
        ctx.lineWidth = 4;
        ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
        ctx.restore();
      }
    });
  };

  const drawGrid = (ctx: CanvasRenderingContext2D, items: { el: HTMLImageElement, data: ImageItem }[], w: number, h: number, sx: number, sy: number) => {
    const count = items.length;
    const cols = Math.ceil(Math.sqrt(count));
    const rows = Math.ceil(count / cols);
    const cellW = (w - (cols - 1) * config.gap) / cols;
    const cellH = (h - (rows - 1) * config.gap) / rows;

    items.forEach((item, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = sx + col * (cellW + config.gap);
      const y = sy + row * (cellH + config.gap);
      drawImageWithFit(ctx, item.el, item.data, x, y, cellW, cellH, config.borderRadius);
    });
  };

  const drawVertical = (ctx: CanvasRenderingContext2D, items: { el: HTMLImageElement, data: ImageItem }[], w: number, h: number, sx: number, sy: number) => {
    const cellH = (h - (items.length - 1) * config.gap) / items.length;
    items.forEach((item, i) => {
      const x = sx;
      const y = sy + i * (cellH + config.gap);
      drawImageWithFit(ctx, item.el, item.data, x, y, w, cellH, config.borderRadius);
    });
  };

  const drawHorizontal = (ctx: CanvasRenderingContext2D, items: { el: HTMLImageElement, data: ImageItem }[], w: number, h: number, sx: number, sy: number) => {
    const cellW = (w - (items.length - 1) * config.gap) / items.length;
    items.forEach((item, i) => {
      const x = sx + i * (cellW + config.gap);
      const y = sy;
      drawImageWithFit(ctx, item.el, item.data, x, y, cellW, h, config.borderRadius);
    });
  };

  const drawMasonry = (ctx: CanvasRenderingContext2D, items: { el: HTMLImageElement, data: ImageItem }[], w: number, h: number, sx: number, sy: number) => {
    const cols = 2;
    const cellW = (w - (cols - 1) * config.gap) / cols;
    const colHeights = new Array(cols).fill(0);
    items.forEach((item) => {
      const shortest = Math.min(...colHeights);
      const col = colHeights.indexOf(shortest);
      const frameAspect = item.data.aspectRatio || (item.el.height / item.el.width);
      const displayH = cellW / frameAspect;
      const x = sx + col * (cellW + config.gap);
      const y = sy + shortest;
      drawImageWithFit(ctx, item.el, item.data, x, y, cellW, displayH, config.borderRadius);
      colHeights[col] += displayH + config.gap;
    });
  };

  const drawImageWithFit = (ctx: CanvasRenderingContext2D, img: HTMLImageElement, data: ImageItem, x: number, y: number, w: number, h: number, r: number) => {
    ctx.save();
    if (r > 0) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
      ctx.clip();
    }
    const fit = data.fit || 'cover';
    const scale = data.scale || 1;
    const imgW = img.width;
    const imgH = img.height;
    const imgAspect = imgW / imgH;
    const targetAspect = w / h;
    let drawX = x, drawY = y, drawW = w, drawH = h;
    let srcX = 0, srcY = 0, srcW = imgW, srcH = imgH;

    if (fit === 'cover') {
      if (imgAspect > targetAspect) {
        srcW = imgH * targetAspect;
        srcX = (imgW - srcW) / 2;
      } else {
        srcH = imgW / targetAspect;
        srcY = (imgH - srcH) / 2;
      }
    } else if (fit === 'contain') {
      if (imgAspect > targetAspect) {
        drawH = w / imgAspect;
        drawY = y + (h - drawH) / 2;
      } else {
        drawW = h * imgAspect;
        drawX = x + (w - drawW) / 2;
      }
    } else if (fit === 'scale-down') {
      const scaleFactor = Math.min(w / imgW, h / imgH, 1);
      drawW = imgW * scaleFactor;
      drawH = imgH * scaleFactor;
      drawX = x + (w - drawW) / 2;
      drawY = y + (h - drawH) / 2;
    }

    if (scale !== 1) {
      const oldW = drawW; const oldH = drawH;
      drawW *= scale; drawH *= scale;
      drawX = drawX + (oldW - drawW) / 2;
      drawY = drawY + (oldH - drawH) / 2;
    }
    ctx.drawImage(img, srcX, srcY, srcW, srcH, drawX, drawY, drawW, drawH);
    ctx.restore();
  };

  // Interaction Logic for Manual Dragging
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (layout !== LayoutMode.MANUAL) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    // Check images from top (highest zIndex) to bottom
    const sortedImages = [...images].sort((a, b) => b.zIndex - a.zIndex);
    const clickedImage = sortedImages.find(img => {
      const ix = img.x * canvas.width;
      const iy = img.y * canvas.height;
      const iw = img.manualWidth * canvas.width;
      const ih = img.manualHeight * canvas.height;
      return mouseX >= ix && mouseX <= ix + iw && mouseY >= iy && mouseY <= iy + ih;
    });

    if (clickedImage) {
      onSelectImage(clickedImage.id);
      setIsDragging(true);
      setDragOffset({
        x: mouseX - (clickedImage.x * canvas.width),
        y: mouseY - (clickedImage.y * canvas.height)
      });
    } else {
      onSelectImage(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !selectedId || layout !== LayoutMode.MANUAL) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    const newX = (mouseX - dragOffset.x) / canvas.width;
    const newY = (mouseY - dragOffset.y) / canvas.height;

    onUpdateImage(selectedId, { x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="relative shadow-2xl transition-all duration-300">
      <canvas 
        id="collage-canvas"
        ref={canvasRef} 
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`max-w-full max-h-[80vh] rounded-lg shadow-black/50 ${layout === LayoutMode.MANUAL ? 'cursor-move' : ''}`}
      />
    </div>
  );
};

export default CollageCanvas;
