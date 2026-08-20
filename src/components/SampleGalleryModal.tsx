import React from 'react';
import { X } from 'lucide-react';
import { SamplePortrait } from '../types';
import { SAMPLE_PORTRAITS } from '../data/samples';

interface SampleGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSample: (sample: SamplePortrait) => void;
  language: 'en' | 'es';
}

export function SampleGalleryModal({ isOpen, onClose, onSelectSample, language }: SampleGalleryModalProps) {
  if (!isOpen) return null;

  return (
    <div className="glass-overlay fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div
        className="glass-strong relative w-full max-w-2xl max-h-[80vh] overflow-y-auto rounded-2xl p-6 shadow-2xl animate-slide-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">
            {language === 'es' ? 'Galería de Retratos de Muestra' : 'Sample Portrait Gallery'}
          </h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-[#27272A] hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2">
          {SAMPLE_PORTRAITS.map((sample) => (
            <button
              key={sample.id}
              onClick={() => { onSelectSample(sample); onClose(); }}
              className="card-glow group overflow-hidden rounded-xl bg-[#16161D] text-left transition-all"
            >
              <div className="relative overflow-hidden">
                <img
                  src={sample.imageUrl}
                  alt={sample.title}
                  className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#16161D] via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2 rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-400 uppercase">
                  {sample.category}
                </span>
              </div>
              <div className="p-3">
                <p className="text-sm font-bold text-zinc-200">{sample.title}</p>
                <p className="mt-0.5 text-[11px] text-zinc-500">{sample.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
