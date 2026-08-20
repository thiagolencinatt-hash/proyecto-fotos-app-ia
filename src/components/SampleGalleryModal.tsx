import React, { useState, useRef } from 'react';
import { X, Upload, Plus, Trash2, Sparkles, Camera } from 'lucide-react';
import { SamplePortrait } from '../types';
import { SAMPLE_PORTRAITS } from '../data/samples';

const STORAGE_KEY_CUSTOM_SAMPLES = 'photoprompt_custom_samples_v2';

interface SampleGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSample: (sample: SamplePortrait) => void;
  language: 'en' | 'es';
}

export function SampleGalleryModal({ isOpen, onClose, onSelectSample, language }: SampleGalleryModalProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [customSamples, setCustomSamples] = useState<SamplePortrait[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CUSTOM_SAMPLES);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleUploadCustomReference = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      const newSample: SamplePortrait = {
        id: `custom-sample-${Date.now()}`,
        title: file.name.replace(/\.[^/.]+$/, '').slice(0, 30) || 'Referencia Personalizada',
        subtitle: 'Foto de Referencia Subida por el Usuario',
        category: 'custom',
        imageUrl: base64,
        isUserCustom: true,
      };

      const updated = [newSample, ...customSamples];
      setCustomSamples(updated);
      try {
        localStorage.setItem(STORAGE_KEY_CUSTOM_SAMPLES, JSON.stringify(updated));
      } catch (err) {}

      // Automatically select and load the newly uploaded reference!
      onSelectSample(newSample);
      onClose();
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteCustomSample = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = customSamples.filter((s) => s.id !== id);
    setCustomSamples(updated);
    try {
      localStorage.setItem(STORAGE_KEY_CUSTOM_SAMPLES, JSON.stringify(updated));
    } catch (err) {}
  };

  const allSamples = [...customSamples, ...SAMPLE_PORTRAITS];

  const filteredSamples = activeCategory === 'all'
    ? allSamples
    : allSamples.filter((s) => s.category === activeCategory);

  const categories = [
    { id: 'all', label: language === 'es' ? 'Todos' : 'All' },
    { id: 'custom', label: language === 'es' ? 'Mis Referencias ⭐' : 'My References ⭐' },
    { id: 'studio', label: 'Studio' },
    { id: 'cinematic', label: 'Cinematic' },
    { id: 'cyberpunk', label: 'Cyberpunk' },
    { id: 'editorial', label: 'Editorial' },
    { id: 'natural', label: 'Natural' },
  ];

  return (
    <div className="glass-overlay fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div
        className="glass-strong relative w-full max-w-4xl max-h-[85vh] overflow-y-auto rounded-3xl p-6 sm:p-8 shadow-2xl animate-slide-in-up border border-[#27272A]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 glass-strong border-b border-[#27272A] pb-4 mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xl font-extrabold text-white">
              {language === 'es' ? 'Banco de Referencias Fotográficas' : 'Photo Reference Library'}
            </h3>
            <p className="text-xs text-zinc-400">
              {language === 'es'
                ? 'Seleccioná un retrato de muestra o subí cualquier foto (ej: persona a caballo, remera amarilla, etc.) para deconstruir su prompt.'
                : 'Select a sample or upload any photo (e.g. on horseback, yellow shirt, etc.) to deconstruct its prompt.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadCustomReference}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn-premium flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg"
            >
              <Plus className="h-4 w-4" />
              {language === 'es' ? 'Subir Mi Propia Foto' : 'Upload My Own Reference'}
            </button>
            <button
              onClick={onClose}
              className="rounded-xl p-2 text-zinc-400 hover:bg-[#16161D] hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-3 mb-6 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`rounded-xl px-3.5 py-1.5 font-mono text-xs font-bold transition-all whitespace-nowrap ${
                activeCategory === cat.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'bg-[#16161D] text-zinc-400 border border-[#27272A] hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filteredSamples.map((sample) => (
            <div
              key={sample.id}
              onClick={() => {
                onSelectSample(sample);
                onClose();
              }}
              className="card-glow group relative cursor-pointer overflow-hidden rounded-2xl bg-[#16161D] border border-[#27272A] transition-all hover:scale-[1.02]"
            >
              <div className="relative h-48 w-full overflow-hidden bg-[#09090B]">
                <img
                  src={sample.imageUrl}
                  alt={sample.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#16161D] via-transparent to-transparent opacity-80" />

                {/* Category Badge */}
                <span className="absolute bottom-2 left-2 rounded-full bg-black/60 backdrop-blur-md px-2.5 py-0.5 font-mono text-[9px] font-bold text-cyan-400 uppercase border border-cyan-500/30">
                  {sample.category}
                </span>

                {/* Delete button for user's custom references */}
                {sample.isUserCustom && (
                  <button
                    onClick={(e) => handleDeleteCustomSample(sample.id, e)}
                    className="absolute top-2 right-2 rounded-lg bg-red-500/80 p-1.5 text-white opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all shadow-md"
                    title={language === 'es' ? 'Eliminar referencia' : 'Delete reference'}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="p-3.5">
                <p className="text-xs font-bold text-zinc-200 truncate">{sample.title}</p>
                <p className="mt-0.5 text-[10px] text-zinc-500 truncate">{sample.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
