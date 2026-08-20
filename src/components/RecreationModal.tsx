import React, { useState } from 'react';
import { X, Sparkles, Download, RefreshCw, AlertCircle, Wand2 } from 'lucide-react';
import { recreateImageWithAntigravity } from '../services/antigravity';

interface RecreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  prompt: string;
  sourceImage: string | null;
  aspectRatio?: string;
  language: 'en' | 'es';
}

export function RecreationModal({
  isOpen,
  onClose,
  prompt,
  sourceImage,
  aspectRatio = '1:1',
  language,
}: RecreationModalProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    setErrorMsg(null);

    try {
      const res = await recreateImageWithAntigravity(prompt, aspectRatio, '1K');
      if (res.success && res.imageUrl) {
        setGeneratedImage(res.imageUrl);
      } else {
        setErrorMsg(
          res.error ||
            (language === 'es'
              ? 'Para generar la imagen con IA real, configurá tu GEMINI_API_KEY en el backend.'
              : 'To generate with real AI, configure your GEMINI_API_KEY in the backend.')
        );
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Generation error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const a = document.createElement('a');
    a.href = generatedImage;
    a.download = `photoprompt-ai-recreation-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="glass-overlay fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div
        className="glass-strong relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 shadow-2xl animate-slide-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#27272A]/50 pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB] to-[#06B6D4] shadow-md shadow-cyan-500/20">
              <Wand2 className="h-4 w-4 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {language === 'es' ? 'Generador y Recreador con IA' : 'AI Image Recreator'}
              </h3>
              <p className="text-xs text-zinc-400">
                {language === 'es'
                  ? 'Renderizá una nueva versión basada en el prompt deconstruido'
                  : 'Render a fresh photograph blueprint using the deconstructed prompt'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-[#16161D] hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Comparison grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Source Image */}
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              {language === 'es' ? '1. FOTO ORIGINAL' : '1. SOURCE PHOTO'}
            </span>
            <div className="relative h-64 overflow-hidden rounded-xl bg-[#09090B] border border-[#27272A]">
              {sourceImage ? (
                <img src={sourceImage} alt="Source" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                  {language === 'es' ? 'Sin foto original' : 'No source image'}
                </div>
              )}
            </div>
          </div>

          {/* Generated/Recreated Image */}
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-400">
              {language === 'es' ? '2. RECREACIÓN IA (IMAGEN 3 / FLASH)' : '2. AI RECREATION (IMAGEN 3 / FLASH)'}
            </span>
            <div className="relative h-64 overflow-hidden rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-center">
              {generatedImage ? (
                <img src={generatedImage} alt="Generated Recreation" className="h-full w-full object-cover" />
              ) : isGenerating ? (
                <div className="flex flex-col items-center gap-3 p-4 text-center">
                  <div className="h-10 w-10 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin" />
                  <p className="font-mono text-xs text-cyan-400">
                    {language === 'es' ? 'Sintetizando imagen hiperrealista...' : 'Synthesizing hyper-photorealistic portrait...'}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 p-4 text-center text-zinc-500">
                  <Sparkles className="h-8 w-8 text-zinc-600" />
                  <p className="text-xs">
                    {language === 'es'
                      ? 'Hacé clic en \"Iniciar Recreación con IA\" para generar'
                      : 'Click \"Start AI Recreation\" to generate'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Error / info banner */}
        {errorMsg && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertCircle className="h-4 w-4 flex-shrink-0 text-amber-400 mt-0.5" />
            <p className="flex-1">{errorMsg}</p>
          </div>
        )}

        {/* Prompt preview */}
        <div className="mt-4 rounded-xl bg-[#09090B] border border-[#27272A] p-3">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">
            {language === 'es' ? 'PROMPT INYECTADO' : 'INJECTED PROMPT'}
          </span>
          <p className="line-clamp-2 font-mono text-[11px] text-zinc-400">
            {prompt}
          </p>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A]/50 pt-4">
          <span className="font-mono text-[11px] text-zinc-500">
            {language === 'es' ? 'Formato:' : 'Format:'} <strong className="text-zinc-300">{aspectRatio}</strong>
          </span>

          <div className="flex gap-2">
            {generatedImage && (
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 rounded-xl bg-[#16161D] border border-[#27272A] px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:bg-[#1E1E28] hover:text-white transition-all"
              >
                <Download className="h-4 w-4" />
                {language === 'es' ? 'Descargar PNG' : 'Download PNG'}
              </button>
            )}

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="btn-premium flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-lg disabled:opacity-50"
            >
              <span className="relative z-10 flex items-center gap-2">
                <RefreshCw className={`h-4 w-4 ${isGenerating ? 'animate-spin' : ''}`} />
                {isGenerating
                  ? (language === 'es' ? 'Generando...' : 'Generating...')
                  : (language === 'es' ? 'Iniciar Recreación con IA' : 'Start AI Recreation')}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
