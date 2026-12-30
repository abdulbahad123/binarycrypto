import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Expand, Maximize2, Minimize2, RotateCcw, Shrink, User as UserIcon, ZoomIn, ZoomOut } from 'lucide-react';
import api from '../lib/api';
import { Layout } from '../components/Layout';

export const BinaryTreePage: React.FC = () => {
  const [tree, setTree] = useState<any>(null);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({});
  const [zoom, setZoom] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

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
        setTree(res.data.tree);
        setStats(res.data.stats || {});
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleNode = (id: number) => setCollapsed((p) => ({ ...p, [id]: !p[id] }));

  const collectAllIds = (node: any): number[] => {
    if (!node) return [];
    let ids = [node.id];
    (node.children || []).forEach((c: any) => {
      ids = ids.concat(collectAllIds(c));
    });
    return ids;
  };

  const handleExpandAll = () => setCollapsed({});
  const handleCollapseAll = () => {
    if (!tree) return;
    const map: Record<number, boolean> = {};
    collectAllIds(tree).forEach((id) => {
      if (id !== tree.id) map[id] = true;
    });
    setCollapsed(map);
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
          className={`w-[175px] rounded-2xl border border-white/15 bg-[#1b1434]/95 overflow-hidden shadow-xl transition-all ${
            hasChildren ? 'cursor-pointer hover:-translate-y-0.5 hover:border-purple-400/50' : ''
          }`}
        >
          {/* Pink-Coral Gradient Top Bar */}
          <div className="btn-gradient-pink px-3 py-2 text-center text-xs font-extrabold tracking-wide text-white truncate">
            {node.username}
          </div>

          <div className="px-3.5 py-3.5 flex flex-col items-center text-center">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center mb-2.5 shadow-lg ${
                isActive
                  ? 'bg-gradient-to-br from-emerald-400 to-green-600 text-white shadow-emerald-500/30'
                  : 'bg-gradient-to-br from-slate-500 to-slate-700 text-slate-200'
              }`}
            >
              <UserIcon className="w-6 h-6" />
            </div>

            <div className="text-sm font-bold text-white truncate w-full">{node.username}</div>
            <span
              className={`mt-2 inline-block px-3 py-0.5 rounded-full text-[11px] font-bold ${
                isActive
                  ? 'bg-gradient-to-r from-amber-400 to-purple-500 text-white'
                  : 'bg-white/10 text-slate-400'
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
          ? 'fixed inset-0 z-[9999] binary-aura-bg p-4 sm:p-6 flex flex-col gap-4 h-screen w-screen overflow-hidden'
          : 'ultra-glass-card rounded-3xl p-6 sm:p-8 space-y-5 w-full'
      }
    >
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
          onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
          className="btn-gradient-gold-purple inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"
        >
          <ZoomIn className="w-4 h-4" /> Zoom In
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.25, Number((z - 0.15).toFixed(2))))}
          className="btn-gradient-purple inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"
        >
          <ZoomOut className="w-4 h-4" /> Zoom Out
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
          onClick={() => setIsFullscreen((f) => !f)}
          className="teal-pill-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm"
        >
          {isFullscreen ? <Shrink className="w-4 h-4" /> : <Expand className="w-4 h-4" />}
          {isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
        </button>
      </div>

      <div
        className={`w-full overflow-auto rounded-2xl border border-white/10 bg-black/30 p-6 ${
          isFullscreen ? 'flex-1 min-h-0' : 'min-h-[72vh]'
        }`}
      >
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
            width: 'max-content',
            minWidth: '100%',
            transition: 'transform 160ms ease-out',
          }}
          className="flex justify-center py-2"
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
