import React, { useState } from 'react';
import {
  Camera,
  History,
  ImageIcon,
  Globe,
  Zap,
  Menu,
  X,
  User,
  Wand2,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { UserPersona } from '../types';

interface HeaderProps {
  currentView: 'deconstructor' | 'persona' | 'generator';
  onSelectView: (view: 'deconstructor' | 'persona' | 'generator') => void;
  activePersona: UserPersona;
  language: 'en' | 'es';
  onToggleLanguage: () => void;
  onOpenSamples: () => void;
  onOpenHistory: () => void;
  historyCount: number;
  isGeminiActive: boolean;
}

export function Header({
  currentView,
  onSelectView,
  activePersona,
  language,
  onToggleLanguage,
  onOpenSamples,
  onOpenHistory,
  historyCount,
  isGeminiActive,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="glass-strong sticky top-0 z-50 border-b border-[#27272A]/60 backdrop-blur-2xl">
      {/* Bottom glow line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-8">
        {/* Left: Logo & Branding */}
        <div
          onClick={() => onSelectView('deconstructor')}
          className="flex cursor-pointer items-center gap-3"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] shadow-lg shadow-cyan-500/25">
            <Camera className="h-5 w-5 text-white" />
            <div className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#09090B] bg-emerald-400 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-extrabold tracking-tight text-white">
              Photo<span className="gradient-text">Prompt</span> AI
            </span>
            <span className="hidden text-[9px] font-bold tracking-widest text-cyan-400 uppercase sm:block">
              8K PROMPT & IDENTITY STUDIO
            </span>
          </div>
        </div>

        {/* Center: Main View Navigation */}
        <nav className="hidden items-center gap-1.5 rounded-2xl bg-[#09090B] p-1.5 border border-[#27272A] md:flex">
          <button
            onClick={() => onSelectView('deconstructor')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              currentView === 'deconstructor'
                ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-[#16161D]'
            }`}
          >
            <Layers className="h-4 w-4" />
            {language === 'es' ? 'Deconstructor 5D' : '5D Deconstructor'}
          </button>

          <button
            onClick={() => onSelectView('persona')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              currentView === 'persona'
                ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-[#16161D]'
            }`}
          >
            <User className="h-4 w-4" />
            {language === 'es' ? 'Mi Perfil (Entrenar Rostro)' : 'My Persona (Face Lock)'}
          </button>

          <button
            onClick={() => onSelectView('generator')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              currentView === 'generator'
                ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white shadow-md'
                : 'text-zinc-400 hover:text-white hover:bg-[#16161D]'
            }`}
          >
            <Wand2 className="h-4 w-4" />
            {language === 'es' ? 'Generador IA' : 'AI Generator'}
          </button>
        </nav>

        {/* Right: Quick Tools */}
        <div className="hidden items-center gap-2 lg:flex">
          {/* Active Persona Pill */}
          <button
            onClick={() => onSelectView('persona')}
            className="flex items-center gap-2 rounded-xl bg-[#16161D] border border-cyan-500/30 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:bg-[#1E1E28] transition-all"
            title={language === 'es' ? 'Configurar Perfil de Rostro' : 'Configure Face Persona'}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
            <span>{activePersona.name.split(' ')[0]}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </button>

          <button
            onClick={onOpenSamples}
            className="flex items-center gap-1.5 rounded-xl bg-[#16161D] border border-[#27272A] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-[#1E1E28] hover:text-white transition-all"
          >
            <ImageIcon className="h-3.5 w-3.5 text-cyan-400" />
            {language === 'es' ? 'Referencias' : 'References'}
          </button>

          <button
            onClick={onOpenHistory}
            className="relative flex items-center gap-1.5 rounded-xl bg-[#16161D] border border-[#27272A] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-[#1E1E28] hover:text-white transition-all"
          >
            <History className="h-3.5 w-3.5 text-blue-400" />
            {historyCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-cyan-500 text-[9px] font-bold text-black">
                {historyCount > 9 ? '9+' : historyCount}
              </span>
            )}
          </button>

          <button
            onClick={onToggleLanguage}
            className="flex items-center gap-1 rounded-xl bg-[#16161D] border border-[#27272A] px-2.5 py-1.5 font-mono text-xs font-bold text-zinc-300 hover:text-white transition-all"
          >
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            {language === 'es' ? 'EN' : 'ES'}
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16161D] text-zinc-400 hover:text-white md:hidden border border-[#27272A]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileOpen && (
        <div className="animate-fade-in border-t border-[#27272A] bg-[#09090B] px-4 pb-4 pt-3 md:hidden">
          <div className="flex flex-col gap-2">
            <button
              onClick={() => {
                onSelectView('deconstructor');
                setMobileOpen(false);
              }}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold ${
                currentView === 'deconstructor' ? 'bg-cyan-500/20 text-cyan-300' : 'text-zinc-300'
              }`}
            >
              <Layers className="h-4 w-4 text-cyan-400" />
              {language === 'es' ? 'Deconstructor 5D' : '5D Deconstructor'}
            </button>

            <button
              onClick={() => {
                onSelectView('persona');
                setMobileOpen(false);
              }}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold ${
                currentView === 'persona' ? 'bg-cyan-500/20 text-cyan-300' : 'text-zinc-300'
              }`}
            >
              <User className="h-4 w-4 text-cyan-400" />
              {language === 'es' ? 'Mi Perfil (Entrenar Rostro)' : 'My Persona (Face Lock)'}
            </button>

            <button
              onClick={() => {
                onSelectView('generator');
                setMobileOpen(false);
              }}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold ${
                currentView === 'generator' ? 'bg-cyan-500/20 text-cyan-300' : 'text-zinc-300'
              }`}
            >
              <Wand2 className="h-4 w-4 text-cyan-400" />
              {language === 'es' ? 'Generador IA' : 'AI Generator'}
            </button>

            <div className="my-2 h-px bg-[#27272A]" />

            <div className="flex gap-2">
              <button
                onClick={() => {
                  onOpenSamples();
                  setMobileOpen(false);
                }}
                className="flex-1 rounded-xl bg-[#16161D] py-2 text-center text-xs font-bold text-zinc-300"
              >
                {language === 'es' ? 'Referencias' : 'References'}
              </button>
              <button
                onClick={() => {
                  onOpenHistory();
                  setMobileOpen(false);
                }}
                className="flex-1 rounded-xl bg-[#16161D] py-2 text-center text-xs font-bold text-zinc-300"
              >
                {language === 'es' ? 'Historial' : 'History'} ({historyCount})
              </button>
              <button
                onClick={() => {
                  onToggleLanguage();
                  setMobileOpen(false);
                }}
                className="rounded-xl bg-[#16161D] px-3 py-2 text-center font-mono text-xs font-bold text-cyan-400"
              >
                {language === 'es' ? 'EN' : 'ES'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
