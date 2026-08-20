import React from 'react';
import { Camera, History, ImageIcon, Globe, Zap, Menu, X } from 'lucide-react';

interface HeaderProps {
  language: 'en' | 'es';
  onToggleLanguage: () => void;
  onOpenSamples: () => void;
  onOpenHistory: () => void;
  historyCount: number;
  isGeminiActive: boolean;
}

export function Header({
  language,
  onToggleLanguage,
  onOpenSamples,
  onOpenHistory,
  historyCount,
  isGeminiActive,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="glass-strong sticky top-0 z-50 border-b border-[#27272A]/60">
      {/* Glow line at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-8">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] shadow-lg shadow-cyan-500/20">
            <Camera className="h-5 w-5 text-white" />
            <div className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#09090B] bg-emerald-400 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-white">
              Photo<span className="gradient-text">Prompt</span> AI
            </span>
            <span className="hidden text-[10px] font-medium tracking-widest text-zinc-500 uppercase sm:block">
              REVERSE PROMPT STUDIO
            </span>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-2 md:flex">
          {/* Gemini Status */}
          <div className="mr-2 flex items-center gap-1.5 rounded-full bg-[#16161D] px-3 py-1.5 font-mono text-[11px]">
            <span className={`h-1.5 w-1.5 rounded-full ${isGeminiActive ? 'bg-emerald-400 shadow-[0_0_6px_#34D399]' : 'bg-zinc-600'}`} />
            <span className="text-zinc-400">
              Gemini: <strong className={isGeminiActive ? 'text-emerald-400' : 'text-zinc-500'}>{isGeminiActive ? 'ACTIVE' : 'OFFLINE'}</strong>
            </span>
          </div>

          <button
            onClick={onOpenSamples}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 transition-all hover:bg-[#16161D] hover:text-white"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            {language === 'es' ? 'Galería' : 'Gallery'}
          </button>

          <button
            onClick={onOpenHistory}
            className="relative flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 transition-all hover:bg-[#16161D] hover:text-white"
          >
            <History className="h-3.5 w-3.5" />
            {language === 'es' ? 'Historial' : 'History'}
            {historyCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-500 text-[9px] font-bold text-black">
                {historyCount > 9 ? '9+' : historyCount}
              </span>
            )}
          </button>

          <button
            onClick={onToggleLanguage}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 transition-all hover:bg-[#16161D] hover:text-white"
          >
            <Globe className="h-3.5 w-3.5" />
            {language === 'es' ? 'EN' : 'ES'}
          </button>
        </nav>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-[#16161D] hover:text-white md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="animate-fade-in border-t border-[#27272A]/40 px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-1">
            <button onClick={() => { onOpenSamples(); setMobileOpen(false); }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:bg-[#16161D]">
              <ImageIcon className="h-4 w-4 text-cyan-500" />
              {language === 'es' ? 'Galería de Muestras' : 'Sample Gallery'}
            </button>
            <button onClick={() => { onOpenHistory(); setMobileOpen(false); }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:bg-[#16161D]">
              <History className="h-4 w-4 text-cyan-500" />
              {language === 'es' ? 'Historial' : 'History'} ({historyCount})
            </button>
            <button onClick={() => { onToggleLanguage(); setMobileOpen(false); }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-300 transition-colors hover:bg-[#16161D]">
              <Globe className="h-4 w-4 text-cyan-500" />
              {language === 'es' ? 'Switch to English' : 'Cambiar a Español'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
