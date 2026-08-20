import React, { useState } from 'react';
import { User, Trees, Sun, Aperture, Palette, ChevronDown, ChevronUp } from 'lucide-react';
import { PromptDimensions } from '../types';

interface DimensionCardsProps {
  dimensions: PromptDimensions;
  onDimensionChange: (key: keyof PromptDimensions, value: string) => void;
  language: 'en' | 'es';
}

const DIMENSION_META = {
  subject: { icon: User, labelEn: 'Subject', labelEs: 'Sujeto', color: 'from-blue-500 to-blue-600' },
  environment: { icon: Trees, labelEn: 'Environment', labelEs: 'Entorno', color: 'from-emerald-500 to-emerald-600' },
  lighting: { icon: Sun, labelEn: 'Lighting', labelEs: 'Iluminación', color: 'from-amber-500 to-amber-600' },
  camera: { icon: Aperture, labelEn: 'Camera', labelEs: 'Cámara', color: 'from-purple-500 to-purple-600' },
  renderStyle: { icon: Palette, labelEn: 'Render Style', labelEs: 'Estilo Visual', color: 'from-rose-500 to-rose-600' },
};

export function DimensionCards({ dimensions, onDimensionChange, language }: DimensionCardsProps) {
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const keys = Object.keys(DIMENSION_META) as (keyof PromptDimensions)[];

  return (
    <div className="flex flex-col gap-2">
      <h3 className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-widest text-zinc-500 uppercase">
        <span className="h-px flex-1 bg-[#27272A]" />
        {language === 'es' ? '5 DIMENSIONES ÓPTICAS' : '5 OPTICAL DIMENSIONS'}
        <span className="h-px flex-1 bg-[#27272A]" />
      </h3>

      {keys.map((key, index) => {
        const meta = DIMENSION_META[key];
        const Icon = meta.icon;
        const isExpanded = expandedKey === key;
        const value = dimensions[key];

        return (
          <div
            key={key}
            className="card-glow animate-fade-in-up rounded-xl bg-[#16161D] overflow-hidden"
            style={{ animationDelay: `${index * 80}ms`, animationFillMode: 'both' }}
          >
            <button
              onClick={() => setExpandedKey(isExpanded ? null : key)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#1E1E28]"
            >
              <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${meta.color} shadow-lg`}>
                <Icon className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-zinc-200">
                  {language === 'es' ? meta.labelEs : meta.labelEn}
                </p>
                {!isExpanded && (
                  <p className="truncate text-[11px] text-zinc-500">{value.slice(0, 80)}...</p>
                )}
              </div>
              {isExpanded ? (
                <ChevronUp className="h-4 w-4 flex-shrink-0 text-zinc-500" />
              ) : (
                <ChevronDown className="h-4 w-4 flex-shrink-0 text-zinc-500" />
              )}
            </button>

            {isExpanded && (
              <div className="animate-fade-in border-t border-[#27272A]/50 px-4 py-3">
                <textarea
                  value={value}
                  onChange={(e) => onDimensionChange(key, e.target.value)}
                  rows={4}
                  className="w-full resize-none rounded-lg border border-[#27272A] bg-[#0C0C10] px-3 py-2 font-mono text-xs text-zinc-300 outline-none transition-colors focus:border-cyan-500/40 focus:ring-1 focus:ring-cyan-500/20"
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
