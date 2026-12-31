import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Expand, Maximize2, Minimize2, RotateCcw, Scan, Shrink, ZoomIn, ZoomOut } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';

export const BinaryTreePage: React.FC = () => {
  const [tree, setTree] = useState<any>(null);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({});
  const [zoom, setZoom] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 });

  const collectAllIds = useCallback((node: any): number[] => {
    if (!node) return [];
    let ids = [node.id];
    (node.children || []).forEach((c: any) => {
      ids = ids.concat(collectAllIds(c));
    });
    return ids;
  }, []);

  const buildDefaultCollapsed = useCallback((root: any): Record<number, boolean> => {
    const map: Record<number, boolean> = {};
    if (!root) return map;
    collectAllIds(root).forEach((id) => {
      if (id !== root.id) map[id] = true;
    });
    return map;
  }, [collectAllIds]);

  const handleFitTree = useCallback(() => {
    const vp = viewportRef.current;
    const ct = contentRef.current;
    if (!vp || !ct) return;
    const contentW = ct.scrollWidth || ct.offsetWidth;
    const vpW = vp.clientWidth - 48;
    if (contentW > 0 && vpW > 0) {
      const fitted = contentW <= vpW ? 1 : Math.max(0.22, Math.min(1, Number((vpW / contentW).toFixed(2))));
      setZoom(fitted);
      setTimeout(() => {
        if (vp) {
          vp.scrollTo({ left: Math.max(0, (contentW * fitted - vp.clientWidth) / 2), top: 0, behavior: 'smooth' });
        }
      }, 60);
    }
  }, []);

  useEffect(() => {
    if (!tree || loading) return;
    const t = setTimeout(handleFitTree, 140);
    return () => clearTimeout(t);
  }, [tree, loading, isFullscreen, collapsed, handleFitTree]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.04 : -0.04;
    setZoom((z) => Math.max(0.2, Math.min(2, Number((z + delta).toFixed(2)))));
  };

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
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
    viewportRef.current.scrollLeft = dragState.current.scrollLeft - (e.clientX - dragState.current.startX);
    viewportRef.current.scrollTop = dragState.current.scrollTop - (e.clientY - dragState.current.startY);
  };

  const stopDrag = () => setIsDragging(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/network/binary-tree')
      .then((res) => {
        const root = res.data.tree;
        setTree(root);
        setCollapsed(buildDefaultCollapsed(root));
        setStats(res.data.stats || {});
      })
      .finally(() => setLoading(false));
  }, [buildDefaultCollapsed]);

  const toggleNode = (id: number) => setCollapsed((p) => ({ ...p, [id]: !p[id] }));

  const handleExpandAll = () => setCollapsed({});
  const handleCollapseAll = () => {
    if (!tree) return;
    setCollapsed(buildDefaultCollapsed(tree));
  };

  const renderNode = (node: any): React.ReactNode => {
    const isRoot = node.level === 0;
    const hasChildren = node.children && node.children.length > 0;
    const isCollapsed = !!collapsed[node.id];
    const isActive = node.status === 'Active';

    return (
      <div key={node.id} className="flex flex-col items-center">
        <div
          onClick={() => hasChildren && toggleNode(node.id)}
          className={`ultra-glass-card w-[148px] sm:w-[162px] rounded-[24px] overflow-hidden shadow-xl transition-transform duration-300 ${
            hasChildren ? 'cursor-pointer hover:scale-105' : ''
          }`}
          style={{ border: '2px solid rgba(212, 175, 55, 0.22)' }}
        >
          {/* Exact Reference Header Gradient */}
          <div
            className={`px-3 py-2.5 text-center text-xs font-extrabold tracking-wide text-white truncate rounded-t-[20px] ${
              isActive
                ? 'bg-gradient-to-r from-[#752878] via-[#cd1a7e] to-[#fdaea1]'
                : 'bg-gradient-to-r from-[#7c3aed] to-[#a855f7]'
            }`}
          >
            {node.username}
          </div>

          <div className="px-3 py-4 flex flex-col items-center text-center">
            <div
              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden shadow-lg mb-2.5 ${
                isActive ? 'border-2 border-[#D4AF37]' : 'border-2 border-[#7c3aed]'
              }`}
            >
              <img
                src={isActive ? '/images/active-node.png' : '/images/inactive-node.png'}
                alt={isActive ? 'Active user' : 'Inactive user'}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="text-xs sm:text-sm font-bold text-white truncate w-full">{node.username}</div>
            <span
              className={`mt-2 inline-block px-3.5 py-0.5 rounded-full text-[11px] font-bold text-white ${
                isActive
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#a855f7]'
                  : 'bg-gradient-to-r from-[#7c3aed] to-[#a855f7]'
              }`}
            >
              {isRoot ? 'Active' : node.status || 'Active'}
            </span>
          </div>
        </div>

        {hasChildren && !isCollapsed && (
          <>
            <div className="h-5 w-px bg-purple-400/35" />
            <div className="relative flex items-start justify-center gap-4 pt-4">
              {node.children.length > 1 && <div className="absolute top-0 left-10 right-10 h-px bg-purple-400/35" />}
              {node.children.map((child: any) => (
                <div key={child.id} className="relative flex flex-col items-center">
                  <div className="absolute -top-4 h-4 w-px bg-purple-400/35" />
                  {renderNode(child)}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  const treeCard = (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-[9999] binary-aura-bg p-2 flex flex-col h-screen w-screen overflow-hidden'
          : 'ultra-glass-card rounded-3xl p-6 sm:p-8 space-y-5 w-full'
      }
    >
      {isFullscreen ? (
        <div className="fixed right-4 top-4 z-[10000] flex items-center gap-2">
          <span className="rounded-full border border-white/15 bg-black/75 px-3 py-1.5 text-xs font-bold text-slate-200 backdrop-blur">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleFitTree}
            className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-black/75 px-3.5 py-1.5 text-xs font-bold text-cyan-300 backdrop-blur hover:bg-cyan-500/20 transition"
          >
            <Scan className="w-3.5 h-3.5" /> Fit
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="teal-pill-btn inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs"
          >
            <Shrink className="w-3.5 h-3.5" /> Exit Full Screen
          </button>
        </div>
      ) : (
        <>
          <div className="text-center space-y-1 shrink-0">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-purple-400">Genealogy Tree</h2>
            <p className="text-sm text-slate-300">Navigate your network effortlessly</p>
          </div>

          {/* Gradient Action Buttons + Full Screen Toggle */}
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExpandAll}
              className="btn-gradient-gold-purple inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"
            >
              <Maximize2 className="w-4 h-4" /> Expand
            </button>
            <button
              type="button"
              onClick={handleCollapseAll}
              className="btn-gradient-gold-purple inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"
            >
              <Minimize2 className="w-4 h-4" /> Collapse
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2, Number((z + 0.08).toFixed(2))))}
              className="btn-gradient-gold-purple inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"
            >
              <ZoomIn className="w-4 h-4" /> Zoom In
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.2, Number((z - 0.08).toFixed(2))))}
              className="btn-gradient-purple inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"
            >
              <ZoomOut className="w-4 h-4" /> Zoom Out
            </button>
            <button
              type="button"
              onClick={handleFitTree}
              className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2.5 text-sm font-bold text-cyan-300 hover:bg-cyan-500/20 transition"
            >
              <Scan className="w-4 h-4" /> Fit
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-bold text-slate-200 hover:bg-white/10 transition"
            >
              <RotateCcw className="w-4 h-4" /> {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              className="teal-pill-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"
            >
              <Expand className="w-4 h-4" /> Full Screen
            </button>
          </div>
        </>
      )}

      <div
        ref={viewportRef}
        onWheel={handleWheel}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
        className={`w-full overflow-auto rounded-2xl border border-white/10 bg-black/30 p-6 ${
          isFullscreen ? 'flex-1 h-full min-h-0' : 'min-h-[72vh]'
        } ${isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'}`}
      >
        <div
          ref={contentRef}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
            width: 'max-content',
            margin: '0 auto',
            transition: 'transform 160ms ease-out',
          }}
          className="flex justify-center py-4 px-4"
        >
          {loading ? (
            <div className="py-16 text-center text-sm text-slate-400">Loading genealogy tree...</div>
          ) : tree ? (
            renderNode(tree)
          ) : (
            <div className="py-16 text-center text-sm text-slate-400">No genealogy data found.</div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="space-y-6 animate-fade-up">
        {/* Team Comparison Heading */}
        <h1 className="text-center text-3xl sm:text-4xl font-extrabold text-purple-400 tracking-tight">
          Team Comparison
        </h1>

        {/* Left Team & Right Team Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          <div className="ultra-glass-card rounded-2xl p-6 sm:p-7">
            <h3 className="text-center text-xl font-extrabold text-amber-400 mb-4">Left Team</h3>
            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-4 text-center">
              <div>
                <div className="text-sm font-semibold text-amber-300">Active Member</div>
                <div className="mt-1.5 text-2xl font-extrabold text-white">{stats.left_active ?? stats.left_count ?? 0}</div>
              </div>
              <div>
                <div className="text-sm font-semibold text-amber-300">Inactive Member</div>
                <div className="mt-1.5 text-2xl font-extrabold text-white">{stats.left_inactive ?? 0}</div>
              </div>
              <div>
                <div className="text-sm font-semibold text-amber-300">Total Business</div>
                <div className="mt-1.5 text-2xl font-extrabold text-white">{Number(stats.left_business || 0).toLocaleString()}</div>
              </div>
            </div>
          </div>

          <div className="ultra-glass-card rounded-2xl p-6 sm:p-7">
            <h3 className="text-center text-xl font-extrabold text-amber-400 mb-4">Right Team</h3>
            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-4 text-center">
              <div>
                <div className="text-sm font-semibold text-amber-300">Active Member</div>
                <div className="mt-1.5 text-2xl font-extrabold text-white">{stats.right_active ?? stats.right_count ?? 0}</div>
              </div>
              <div>
                <div className="text-sm font-semibold text-amber-300">Inactive Member</div>
                <div className="mt-1.5 text-2xl font-extrabold text-white">{stats.right_inactive ?? 0}</div>
              </div>
              <div>
                <div className="text-sm font-semibold text-amber-300">Total Business</div>
                <div className="mt-1.5 text-2xl font-extrabold text-white">{Number(stats.right_business || 0).toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Genealogy Tree Card (portaled to body when Full Screen) */}
        {isFullscreen ? createPortal(treeCard, document.body) : treeCard}
      </div>
    </Layout>
  );
};
