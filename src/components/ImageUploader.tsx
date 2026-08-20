import React, { useCallback, useRef, useState } from 'react';
import { Upload, X, Sparkles, Camera } from 'lucide-react';
import { SamplePortrait } from '../types';
import { SAMPLE_PORTRAITS } from '../data/samples';
import { TiltCard } from './TiltCard';

interface ImageUploaderProps {
  imagePreview: string | null;
  onImageSelected: (base64OrUrl: string, file?: File) => void;
  onClearImage: () => void;
  onGeneratePrompt: () => void;
  onSelectSample: (sample: SamplePortrait) => void;
  isScanning: boolean;
  language: 'en' | 'es';
}

export function ImageUploader({
  imagePreview,
  onImageSelected,
  onClearImage,
  onGeneratePrompt,
  onSelectSample,
  isScanning,
  language,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onImageSelected(reader.result as string, file);
    reader.readAsDataURL(file);
  }, [onImageSelected]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => onImageSelected(reader.result as string, file);
    reader.readAsDataURL(file);
  }, [onImageSelected]);

  return (
    <div className="flex flex-col gap-4">
      {/* 3D Tilt Upload Card */}
      <TiltCard maxTilt={5} scale={1.01}>
        <div
          className={`glass-3d relative overflow-hidden rounded-3xl p-1 transition-all ${
            isDragging ? 'border-[var(--border-active)] shadow-[0_0_30px_var(--accent-glow)]' : ''
          }`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          {imagePreview ? (
            <div className="relative group overflow-hidden rounded-[22px]">
              <img
                src={imagePreview}
                alt="Preview"
                className="h-[350px] w-full object-cover sm:h-[420px] transition-transform duration-700 group-hover:scale-105"
              />
              {/* Overlay on hover */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-all group-hover:bg-black/40">
                <button
                  onClick={onClearImage}
                  className="rounded-full bg-red-500/80 p-2.5 text-white opacity-0 transition-all hover:bg-red-500 group-hover:opacity-100 shadow-xl"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Laser Scan overlay */}
              {isScanning && (
                <div className="absolute inset-0 scan-grid bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center">
                  <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[var(--accent-main)] to-transparent shadow-[0_0_20px_var(--accent-main)] animate-laser-sweep" />
                  <div className="relative mb-4">
                    <div className="h-16 w-16 rounded-full border-2 border-[var(--accent-main)]/30 animate-spin-slow" />
                    <div className="absolute inset-2 rounded-full border-2 border-t-[var(--accent-main)] border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                    <Camera className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-[var(--accent-main)]" />
                  </div>
                  <p className="font-mono text-xs font-bold tracking-widest text-[var(--accent-main)] uppercase">
                    {language === 'es' ? 'DECONSTRUYENDO ÓPTICA 8K...' : 'DECONSTRUCTING 8K OPTICS...'}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-zinc-400">
                    {language === 'es' ? 'Extrayendo 5 dimensiones y biometría' : 'Extracting 5 dimensions & biometrics'}
                  </p>
                </div>
              )}

              <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[var(--bg-primary)] to-transparent" />
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex h-[350px] w-full flex-col items-center justify-center gap-4 p-8 transition-colors hover:bg-white/[0.02] sm:h-[420px] rounded-[22px]"
            >
              <div className="relative">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-primary)] shadow-xl">
                  <Upload className="h-8 w-8 text-zinc-500" />
                </div>
                <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent-main)] to-[var(--accent-light)] shadow-md">
                  <Sparkles className="h-4 w-4 text-black" />
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-zinc-200">
                  {language === 'es' ? 'Arrastrá una imagen acá' : 'Drop an image here'}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {language === 'es' ? 'o hacé clic para seleccionar · JPG, PNG, WebP' : 'or click to browse · JPG, PNG, WebP'}
                </p>
              </div>
            </button>
          )}

          <input
            ref={fileInputRef}
            id="btn-browse-file"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </TiltCard>

      {/* Generate Button */}
      <button
        onClick={onGeneratePrompt}
        disabled={isScanning}
        className="btn-premium relative flex w-full items-center justify-center gap-3 rounded-2xl py-4 text-sm font-bold text-black shadow-xl disabled:opacity-50"
      >
        <span className="relative z-10 flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          {isScanning
            ? (language === 'es' ? 'Deconstruyendo Óptica 8K...' : 'Deconstructing 8K Optics...')
            : (language === 'es' ? 'Generar Prompt 8K Universal' : 'Generate Universal 8K Prompt')}
        </span>
      </button>

      {/* Sample Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {SAMPLE_PORTRAITS.map((sample) => (
          <div
            key={sample.id}
            onClick={() => onSelectSample(sample)}
            className="group relative flex-shrink-0 cursor-pointer overflow-hidden rounded-xl border border-[var(--border-subtle)] transition-all hover:border-[var(--border-active)] hover:scale-105"
          >
            <img
              src={sample.imageUrl}
              alt={sample.title}
              className="h-14 w-14 object-cover transition-transform group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
