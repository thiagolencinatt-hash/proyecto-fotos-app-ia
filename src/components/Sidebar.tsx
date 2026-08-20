import React from 'react';
import {
  Layers,
  Bolt,
  User,
  Image as ImageIcon,
  Key,
  Plus,
  Crown,
  ShieldCheck,
  Camera,
  History,
  Palette,
} from 'lucide-react';
import { UserPersona } from '../types';

interface SidebarProps {
  currentView: 'deconstructor' | 'persona' | 'generator';
  onSelectView: (view: 'deconstructor' | 'persona' | 'generator') => void;
  activePersona: UserPersona;
  onOpenSamples: () => void;
  onOpenHistory: () => void;
  onOpenApiKeyModal: () => void;
  onOpenThemeModal: () => void;
  historyCount: number;
  isGeminiActive: boolean;
  language: 'en' | 'es';
}

export function Sidebar({
  currentView,
  onSelectView,
  activePersona,
  onOpenSamples,
  onOpenHistory,
  onOpenApiKeyModal,
  onOpenThemeModal,
  historyCount,
  isGeminiActive,
  language,
}: SidebarProps) {
  const completedAngles = activePersona.angles.filter((a) => a.imageUrl && a.status === 'approved').length;
  const calibrationPercent = Math.round((completedAngles / activePersona.angles.length) * 100);

  return (
    <aside className="fixed left-0 top-0 hidden h-full w-64 flex-col justify-between border-r border-[var(--border-subtle)] bg-[#101014]/90 p-4 pt-6 backdrop-blur-2xl z-40 md:flex">
      {/* Top Branding & Avatar Status */}
      <div>
        {/* Brand */}
        <div className="flex items-center gap-3 px-2 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-container)] shadow-lg shadow-[var(--accent-glow)]">
            <Camera className="h-5 w-5 text-black" />
          </div>
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-white">PhotoPrompt AI</h2>
            <p className="font-mono text-[10px] text-[var(--primary)] tracking-widest uppercase">
              Core Engine v5.0
            </p>
          </div>
        </div>

        {/* Identity Profile Badge */}
        <div
          onClick={() => onSelectView('persona')}
          className="group cursor-pointer rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 mb-6 transition-all hover:border-[var(--border-active)] hover:bg-[#1A1A22]"
        >
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 flex-shrink-0 rounded-full p-0.5 bg-gradient-to-br from-[var(--primary)] to-transparent shadow-md">
              {activePersona.angles[0]?.imageUrl ? (
                <img
                  src={activePersona.angles[0].imageUrl}
                  alt={activePersona.name}
                  className="h-full w-full rounded-full object-cover vignette-image"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full bg-[#050505]">
                  <User className="h-5 w-5 text-[var(--primary)]" />
                </div>
              )}
              <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-emerald-400 border-2 border-[#050505] flex items-center justify-center">
                <span className="h-1.5 w-1.5 rounded-full bg-black" />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <span className="font-mono text-[9px] font-bold text-[var(--primary)] uppercase tracking-wider block">
                {language === 'es' ? 'PERFIL ACTIVO' : 'ACTIVE PERSONA'}
              </span>
              <p className="truncate text-xs font-bold text-white group-hover:text-[var(--primary)] transition-colors">
                {activePersona.name}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="h-1 w-1 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-mono text-[10px] text-zinc-400">
                  {calibrationPercent}% {language === 'es' ? 'Calibrado' : 'Calibrated'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col gap-1.5">
          <button
            onClick={() => onSelectView('deconstructor')}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-xs font-bold transition-all ${
              currentView === 'deconstructor'
                ? 'bg-gradient-to-r from-[var(--primary)] to-[var(--primary-container)] text-black shadow-lg shadow-[var(--accent-glow)]'
                : 'text-zinc-400 hover:bg-white/[0.04] hover:text-white'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span className="font-mono uppercase tracking-wider text-[11px]">
              {language === 'es' ? 'Deconstructor 5D' : '5D Deconstructor'}
            </span>
          </button>

          <button
            onClick={() => onSelectView('persona')}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-xs font-bold transition-all ${
              currentView === 'persona'
                ? 'bg-gradient-to-r from-[var(--primary)] to-[var(--primary-container)] text-black shadow-lg shadow-[var(--accent-glow)]'
                : 'text-zinc-400 hover:bg-white/[0.04] hover:text-white'
            }`}
          >
            <User className="h-4 w-4" />
            <span className="font-mono uppercase tracking-wider text-[11px]">
              {language === 'es' ? 'Mi Perfil (Identity Lock)' : 'My Persona (Face Lock)'}
            </span>
          </button>

          <button
            onClick={() => onSelectView('generator')}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-xs font-bold transition-all ${
              currentView === 'generator'
                ? 'bg-gradient-to-r from-[var(--primary)] to-[var(--primary-container)] text-black shadow-lg shadow-[var(--accent-glow)]'
                : 'text-zinc-400 hover:bg-white/[0.04] hover:text-white'
            }`}
          >
            <Bolt className="h-4 w-4" />
            <span className="font-mono uppercase tracking-wider text-[11px]">
              {language === 'es' ? 'Generador IA' : 'AI Generator'}
            </span>
          </button>

          <button
            onClick={onOpenSamples}
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-xs font-medium text-zinc-400 transition-all hover:bg-white/[0.04] hover:text-white"
          >
            <ImageIcon className="h-4 w-4 text-[var(--primary)]" />
            <span className="font-mono uppercase tracking-wider text-[11px]">
              {language === 'es' ? 'Banco de Referencias' : 'References Library'}
            </span>
          </button>

          <button
            onClick={onOpenHistory}
            className="flex items-center justify-between rounded-xl px-3.5 py-3 text-xs font-medium text-zinc-400 transition-all hover:bg-white/[0.04] hover:text-white"
          >
            <div className="flex items-center gap-3">
              <History className="h-4 w-4 text-[var(--secondary)]" />
              <span className="font-mono uppercase tracking-wider text-[11px]">
                {language === 'es' ? 'Historial 8K' : '8K History'}
              </span>
            </div>
            {historyCount > 0 && (
              <span className="rounded-full bg-[var(--primary)] px-2 py-0.5 font-mono text-[9px] font-bold text-black">
                {historyCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenApiKeyModal}
            className="flex items-center justify-between rounded-xl px-3.5 py-3 text-xs font-medium text-zinc-400 transition-all hover:bg-white/[0.04] hover:text-white"
          >
            <div className="flex items-center gap-3">
              <Key className="h-4 w-4 text-amber-400" />
              <span className="font-mono uppercase tracking-wider text-[11px]">
                {language === 'es' ? 'Conectar API' : 'Connect API'}
              </span>
            </div>
            <span
              className={`h-2 w-2 rounded-full ${
                isGeminiActive ? 'bg-emerald-400 shadow-[0_0_8px_#50FFB0]' : 'bg-amber-400/50'
              }`}
            />
          </button>

          <button
            onClick={onOpenThemeModal}
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-xs font-medium text-zinc-400 transition-all hover:bg-white/[0.04] hover:text-white"
          >
            <Palette className="h-4 w-4 text-[var(--primary)]" />
            <span className="font-mono uppercase tracking-wider text-[11px]">
              {language === 'es' ? 'Paleta y Tema' : 'Theme Palette'}
            </span>
          </button>
        </nav>
      </div>

      {/* Bottom Action CTA */}
      <div className="pt-4 border-t border-[var(--border-subtle)]">
        <button
          onClick={() => onSelectView('persona')}
          className="btn-3d flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs tracking-widest uppercase shadow-xl"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>{language === 'es' ? 'Nueva Identidad' : 'New Identity'}</span>
        </button>
      </div>
    </aside>
  );
}
