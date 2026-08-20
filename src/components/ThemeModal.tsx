import React from 'react';
import { X, Check, Palette, Sparkles, Crown } from 'lucide-react';

export type AppTheme = 'gold' | 'platinum' | 'cyber';

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
  language: 'en' | 'es';
}

export function ThemeModal({
  isOpen,
  onClose,
  currentTheme,
  onSelectTheme,
  language,
}: ThemeModalProps) {
  if (!isOpen) return null;

  const themes: { id: AppTheme; title: string; desc: string; colors: string[]; icon: any }[] = [
    {
      id: 'gold',
      title: language === 'es' ? '👑 Obsidiana & Oro Champagne (Lujo)' : '👑 Obsidian & Luxury Gold',
      desc: language === 'es' ? 'Fondo negro profundo con acentos dorados y titanio cepillado.' : 'Deep obsidian with brushed titanium and champagne gold accents.',
      colors: ['#070709', '#16161D', '#D4AF37', '#F59E0B'],
      icon: Crown,
    },
    {
      id: 'platinum',
      title: language === 'es' ? '💎 Azul Platino & Obsidiana' : '💎 Platinum Blue & Deep Obsidian',
      desc: language === 'es' ? 'Estilo cuántico con acentos en azul zafiro y cyan brillante.' : 'Quantum tech aesthetic with sapphire blue and electric cyan.',
      colors: ['#09090B', '#16161D', '#2563EB', '#06B6D4'],
      icon: Sparkles,
    },
    {
      id: 'cyber',
      title: language === 'es' ? '⚡ Cyberpunk Neon & Púrpura' : '⚡ Cyberpunk Neon & Violet',
      desc: language === 'es' ? 'Contraste futurista con magenta neón y cyan eléctrico.' : 'High-contrast futuristic neon magenta and electric cyan.',
      colors: ['#050508', '#140E26', '#EC4899', '#8B5CF6'],
      icon: Sparkles,
    },
  ];

  return (
    <div
      className="glass-overlay fixed inset-0 z-[120] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="glass-strong relative w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl animate-slide-in-up border border-[var(--border-subtle)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-500/30">
              <Palette className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                {language === 'es' ? 'Paleta de Color y Tema 3D' : 'Color Palette & 3D Theme'}
              </h3>
              <p className="text-xs text-zinc-400">
                {language === 'es' ? 'Personalizá el aspecto visual de la app' : 'Customize the visual atmosphere'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-zinc-400 hover:bg-[#16161D] hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {themes.map((t) => {
            const isSelected = currentTheme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  onSelectTheme(t.id);
                  onClose();
                }}
                className={`flex items-center justify-between rounded-2xl p-4 text-left transition-all border ${
                  isSelected
                    ? 'border-[var(--border-active)] bg-[var(--bg-card-strong)] shadow-lg'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[#1C1C26]'
                }`}
              >
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-bold text-white">{t.title}</span>
                  <span className="text-xs text-zinc-400">{t.desc}</span>
                  <div className="mt-2 flex gap-1.5">
                    {t.colors.map((c, i) => (
                      <div
                        key={i}
                        className="h-4 w-6 rounded-md border border-white/10"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                {isSelected && (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40">
                    <Check className="h-4 w-4 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
