import React from 'react';
import { X, Clock, Trash2, Copy, Check } from 'lucide-react';
import { HistoryItem } from '../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onLoadItem: (item: HistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onClearHistory: () => void;
  language: 'en' | 'es';
}

export function HistoryDrawer({ isOpen, onClose, history, onLoadItem, onDeleteItem, onClearHistory, language }: HistoryDrawerProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  if (!isOpen) return null;

  const copyPrompt = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="glass-overlay fixed inset-0 z-[100] animate-fade-in" onClick={onClose}>
      <div
        className="absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto glass-strong animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 glass-strong border-b border-[#27272A]/50 px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-cyan-500" />
              <h3 className="text-lg font-bold text-white">
                {language === 'es' ? 'Historial' : 'History'}
              </h3>
              <span className="rounded-full bg-[#16161D] px-2 py-0.5 font-mono text-[10px] font-bold text-zinc-500">
                {history.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {history.length > 0 && (
                <button
                  onClick={onClearHistory}
                  className="rounded-lg px-2.5 py-1.5 text-xs text-red-400 transition-colors hover:bg-red-500/10"
                >
                  {language === 'es' ? 'Borrar todo' : 'Clear all'}
                </button>
              )}
              <button onClick={onClose} className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-[#27272A] hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 p-4">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Clock className="mb-3 h-10 w-10 text-zinc-700" />
              <p className="text-sm text-zinc-500">
                {language === 'es' ? 'Sin análisis previos' : 'No previous analyses'}
              </p>
            </div>
          ) : (
            history.map((item) => (
              <div key={item.id} className="card-glow group rounded-xl bg-[#16161D] p-3">
                <div className="flex gap-3">
                  <img
                    src={item.thumbnail}
                    alt=""
                    className="h-16 w-16 flex-shrink-0 rounded-lg object-cover cursor-pointer transition-transform hover:scale-105"
                    onClick={() => { onLoadItem(item); onClose(); }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[9px] font-bold text-cyan-400 uppercase">
                        {item.targetModel}
                      </span>
                      <span className="text-[10px] text-zinc-600">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 font-mono text-[10px] leading-relaxed text-zinc-400">
                      {item.prompt}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        onClick={() => copyPrompt(item.prompt, item.id)}
                        className="rounded-md bg-[#0C0C10] px-2 py-1 text-[10px] text-zinc-400 hover:text-cyan-400"
                      >
                        {copiedId === item.id ? <Check className="inline h-3 w-3 text-emerald-400" /> : <Copy className="inline h-3 w-3" />}
                      </button>
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        className="rounded-md bg-[#0C0C10] px-2 py-1 text-[10px] text-zinc-400 hover:text-red-400"
                      >
                        <Trash2 className="inline h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
