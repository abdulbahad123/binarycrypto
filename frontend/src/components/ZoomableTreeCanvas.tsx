import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, Scan, ZoomIn, ZoomOut } from 'lucide-react';

interface ZoomableTreeCanvasProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  minHeight?: number;
  defaultFit?: boolean;
}

export const ZoomableTreeCanvas: React.FC<ZoomableTreeCanvasProps> = ({
  children,
  title,
  subtitle,
  headerRight,
  minHeight = 460,
  defaultFit = false,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragState = useRef<{ startX: number; startY: number; scrollLeft: number; scrollTop: number }>({
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });

  const handleZoomIn = () => setZoom((z) => Math.min(2, Number((z + 0.08).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.2, Number((z - 0.08).toFixed(2))));
  const handleReset = () => {
    setZoom(1);
    if (viewportRef.current) {
      viewportRef.current.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
    }
  };

  const handleFit = useCallback(() => {
    const vp = viewportRef.current;
    const ct = contentRef.current;
    if (!vp || !ct) return;
    const contentWidth = ct.scrollWidth || ct.offsetWidth;
    const vpWidth = vp.clientWidth - 32;
    if (contentWidth > 0 && vpWidth > 0) {
      const fitted = Math.max(0.22, Math.min(1, Number((vpWidth / contentWidth).toFixed(2))));
      setZoom(fitted);
      vp.scrollTo({ left: 0, top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (!defaultFit) return;
    const t = setTimeout(handleFit, 180);
    return () => clearTimeout(t);
  }, [defaultFit, handleFit, children]);

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, input, select')) return;
    const vp = viewportRef.current;
    if (!vp) return;
    setIsDragging(true);
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: vp.scrollLeft,
      scrollTop: vp.scrollTop,
    };
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !viewportRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    viewportRef.current.scrollLeft = dragState.current.scrollLeft - dx;
    viewportRef.current.scrollTop = dragState.current.scrollTop - dy;
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.04 : -0.04;
    setZoom((z) => Math.max(0.2, Math.min(2, Number((z + delta).toFixed(2)))));
  };

  const stopDrag = () => setIsDragging(false);

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-[9999] flex flex-col bg-[#090B14] p-2 shadow-2xl'
          : 'rounded-2xl border border-white/10 bg-[#0C0F1A]/90 p-4 sm:p-5 backdrop-blur-md'
      }
    >
      {isFullscreen ? (
        <div className="fixed right-4 top-4 z-[10000] flex items-center gap-2">
          <span className="rounded-full border border-white/15 bg-black/70 px-3 py-1.5 text-xs font-bold text-slate-200 backdrop-blur">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleFit}
            className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-black/70 px-3 py-1.5 text-xs font-semibold text-cyan-300 backdrop-blur transition hover:bg-cyan-500/20"
          >
            <Scan className="h-3.5 w-3.5" /> Fit
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-black/70 px-3.5 py-1.5 text-xs font-bold text-amber-300 backdrop-blur transition hover:bg-amber-500/20"
          >
            <Minimize2 className="h-3.5 w-3.5" /> Exit Full Screen
          </button>
        </div>
      ) : (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            {title && <h3 className="text-base font-bold text-white">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {headerRight}
            <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
              <button
                type="button"
                onClick={handleZoomOut}
                title="Zoom Out"
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[48px] text-center text-xs font-bold text-slate-200">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                title="Zoom In"
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <div className="mx-0.5 h-4 w-px bg-white/10" />
              <button
                type="button"
                onClick={handleFit}
                title="Fit Full Tree"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/15"
              >
                <Scan className="h-3.5 w-3.5" /> Fit
              </button>
              <button
                type="button"
                onClick={handleReset}
                title="Reset 100%"
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                title="Full View"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/15"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Full View
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        ref={viewportRef}
        onWheel={onWheel}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
        style={{ minHeight: isFullscreen ? 'calc(100vh - 16px)' : `${minHeight}px`, height: isFullscreen ? 'calc(100vh - 16px)' : undefined }}
        className={`relative w-full overflow-auto rounded-xl border border-white/10 bg-black/25 p-4 ${
          isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
        }`}
      >
        <div
          ref={contentRef}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
            width: 'max-content',
            minWidth: '100%',
            transition: 'transform 140ms ease-out',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
