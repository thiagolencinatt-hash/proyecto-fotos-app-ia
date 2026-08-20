import React, { useCallback, useRef, useState } from 'react';
import { Upload, X, Sparkles, Camera } from 'lucide-react';
import { SamplePortrait } from '../types';
import { SAMPLE_PORTRAITS } from '../data/samples';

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
      {/* Upload Zone */}
      <div
        className={`card-glow relative overflow-hidden rounded-2xl bg-[#16161D] transition-all ${
          isDragging ? 'border-cyan-500/50 shadow-[0_0_30px_rgba(6,182,212,0.2)]' : ''
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        {imagePreview ? (
          <div className="relative group">
            <img
              src={imagePreview}
              alt="Preview"
              className="h-[350px] w-full object-cover sm:h-[420px]"
            />
            {/* Overlay on hover */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-all group-hover:bg-black/40">
              <button
                onClick={onClearImage}
                className="rounded-full bg-red-500/80 p-2 text-white opacity-0 transition-all hover:bg-red-500 group-hover:opacity-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scan overlay */}
            {isScanning && (
              <div className="absolute inset-0 scan-grid">
                <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent animate-scan-line" />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
                  <div className="relative mb-4">
                    <div className="h-16 w-16 rounded-full border-2 border-cyan-500/30 animate-spin-slow" />
                    <div className="absolute inset-2 rounded-full border-2 border-t-cyan-400 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                    <Camera className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-cyan-400" />
                  </div>
                  <p className="font-mono text-xs font-bold tracking-widest text-cyan-400 uppercase">
                    {language === 'es' ? 'ANALIZANDO IMAGEN...' : 'ANALYZING IMAGE...'}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-cyan-500/60">
                    {language === 'es' ? 'Extrayendo 5 dimensiones ópticas' : 'Extracting 5 optical dimensions'}
                  </p>
                </div>
              </div>
            )}

            {/* Bottom gradient */}
            <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#16161D] to-transparent" />
          </div>
        ) : (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex h-[350px] w-full flex-col items-center justify-center gap-4 p-8 transition-colors hover:bg-[#1E1E28] sm:h-[420px]"
          >
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-dashed border-[#27272A] bg-[#0C0C10] animate-border-glow">
                <Upload className="h-8 w-8 text-zinc-500" />
              </div>
              <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB] to-[#06B6D4]">
                <Sparkles className="h-3.5 w-3.5 text-white" />
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-zinc-300">
                {language === 'es' ? 'Arrastrá una imagen aquí' : 'Drop an image here'}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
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

      {/* Generate Button */}
      <button
        onClick={onGeneratePrompt}
        disabled={isScanning}
        className="btn-premium relative flex w-full items-center justify-center gap-3 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className="relative z-10 flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          {isScanning
            ? (language === 'es' ? 'Escaneando...' : 'Scanning...')
            : (language === 'es' ? 'Generar Prompt Universal' : 'Generate Universal Prompt')}
        </span>
      </button>

      {/* Sample Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {SAMPLE_PORTRAITS.map((sample) => (
          <button
            key={sample.id}
            onClick={() => onSelectSample(sample)}
            className="group relative flex-shrink-0 overflow-hidden rounded-lg transition-all hover:ring-2 hover:ring-cyan-500/40"
          >
            <img
              src={sample.imageUrl}
              alt={sample.title}
              className="h-14 w-14 object-cover transition-transform group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        ))}
      </div>
    </div>
  );
}
