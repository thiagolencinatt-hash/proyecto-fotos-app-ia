import React, { useState } from 'react';
import { User, Trees, Sun, Aperture, Palette, ChevronDown, ChevronUp } from 'lucide-react';
import { PromptDimensions } from '../types';
import { TiltCard } from './TiltCard';

interface DimensionCardsProps {
  dimensions: PromptDimensions;
  onDimensionChange: (key: keyof PromptDimensions, value: string) => void;
  language: 'en' | 'es';
}

const DIMENSION_META = {
  subject: { icon: User, labelEn: 'Subject', labelEs: 'Sujeto y Anatomía', color: 'from-amber-500 to-amber-600' },
  environment: { icon: Trees, labelEn: 'Environment', labelEs: 'Entorno y Atmósfera', color: 'from-emerald-500 to-emerald-600' },
  lighting: { icon: Sun, labelEn: 'Lighting', labelEs: 'Iluminación de Estudio', color: 'from-amber-400 to-yellow-500' },
  camera: { icon: Aperture, labelEn: 'Camera', labelEs: 'Cámara y Óptica', color: 'from-purple-500 to-indigo-600' },
  renderStyle: { icon: Palette, labelEn: 'Render Style', labelEs: 'Estilo y Fidelidad 8K', color: 'from-rose-500 to-pink-600' },
};

export function DimensionCards({ dimensions, onDimensionChange, language }: DimensionCardsProps) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const keys = Object.keys(DIMENSION_META) as (keyof PromptDimensions)[];

  return (
    <div className="flex flex-col gap-2.5">
      <h3 className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-widest text-zinc-500 uppercase">
        <span className="h-px flex-1 bg-[var(--border-subtle)]" />
        {language === 'es' ? '5 DIMENSIONES ÓPTICAS 8K' : '5 OPTICAL 8K DIMENSIONS'}
        <span className="h-px flex-1 bg-[var(--border-subtle)]" />
      </h3>

      {keys.map((key) => {
        const meta = DIMENSION_META[key];
        const Icon = meta.icon;
        const isExpanded = expandedKey === key;
        const value = dimensions[key];

        return (
          <TiltCard key={key} maxTilt={4} scale={1.01}>
            <div className="glass-3d overflow-hidden rounded-2xl border border-[var(--border-subtle)]">
              <button
                onClick={() => setExpandedKey(isExpanded ? null : key)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.02]"
              >
                <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${meta.color} shadow-md`}>
                  <Icon className="h-4 w-4 text-black" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-zinc-200">
                    {language === 'es' ? meta.labelEs : meta.labelEn}
                  </p>
                  {!isExpanded && (
                    <p className="truncate text-[11px] text-zinc-400">{value.slice(0, 80)}...</p>
                  )}
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 flex-shrink-0 text-zinc-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 flex-shrink-0 text-zinc-400" />
                )}
              </button>

              {isExpanded && (
                <div className="animate-fade-in border-t border-[var(--border-subtle)] px-4 py-3 bg-[var(--bg-primary)]/60">
                  <textarea
                    value={value}
                    onChange={(e) => onDimensionChange(key, e.target.value)}
                    rows={4}
                    className="w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2.5 font-mono text-xs text-zinc-200 outline-none transition-colors focus:border-amber-400"
                  />
                </div>
              )}
            </div>
          </TiltCard>
        );
      })}
    </div>
  );
}
