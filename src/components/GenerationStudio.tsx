import React, { useState, useEffect } from 'react';
import { GeneratedImageRecord, ApiProviderConfig } from '../types';
import {
  generateStudioImage,
  getGeneratedImagesHistory,
  getApiProviderConfig,
  saveApiProviderConfig,
} from '../services/imageGenerator';
import {
  Wand2,
  Sparkles,
  Download,
  Copy,
  Check,
  Settings,
  RefreshCw,
  Image as ImageIcon,
  Key,
  Layers,
  Sliders,
  ExternalLink,
} from 'lucide-react';

interface GenerationStudioProps {
  initialPrompt?: string;
  language: 'en' | 'es';
}

export function GenerationStudio({ initialPrompt = '', language }: GenerationStudioProps) {
  const [prompt, setPrompt] = useState<string>(initialPrompt);
  const [aspectRatio, setAspectRatio] = useState<string>('1:1');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [currentResult, setCurrentResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gallery, setGallery] = useState<GeneratedImageRecord[]>([]);
  const [showConfigModal, setShowConfigModal] = useState<boolean>(false);
  const [apiConfig, setApiConfig] = useState<ApiProviderConfig>(getApiProviderConfig());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setGallery(getGeneratedImagesHistory());
  }, []);

  useEffect(() => {
    if (initialPrompt) {
      setPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setErrorMsg(null);

    const res = await generateStudioImage(prompt, { aspectRatio });

    if (res.success && res.imageUrl) {
      setCurrentResult(res.imageUrl);
      setGallery(getGeneratedImagesHistory());
    } else {
      setErrorMsg(res.error || 'Error al generar la imagen.');
    }

    setIsGenerating(false);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = (imgUrl: string) => {
    const a = document.createElement('a');
    a.href = imgUrl;
    a.download = `photoprompt-ai-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-8 animate-fade-in">
      {/* Top Banner */}
      <div className="card-glow flex flex-col justify-between gap-4 rounded-3xl bg-[#16161D] p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-400">
              {language === 'es' ? 'ESTUDIO DE GENERACIÓN DIRECTA' : 'DIRECT GENERATION STUDIO'}
            </span>
          </div>
          <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            {language === 'es' ? 'Renderizado de Imágenes con IA' : 'AI Image Rendering Engine'}
          </h2>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
            {language === 'es'
              ? 'Inyectá tus prompts y renderizá fotos hiperrealistas de inmediato con Imagen 3 o tu proveedor personalizado.'
              : 'Inject prompts and render hyper-realistic photographs instantly using Imagen 3 or custom providers.'}
          </p>
        </div>

        <button
          onClick={() => setShowConfigModal(true)}
          className="flex items-center gap-2 rounded-2xl border border-[#27272A] bg-[#09090B] px-4 py-3 text-xs font-bold text-zinc-300 hover:border-cyan-500/40 hover:text-white transition-all"
        >
          <Key className="h-4 w-4 text-cyan-400" />
          {language === 'es' ? 'Configurar APIs y Modelos' : 'Configure APIs & Models'}
        </button>
      </div>

      {/* Main 2-Column Generation Studio */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Prompt Input & Controls (6 Cols) */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          <div className="card-glow rounded-3xl bg-[#16161D] p-6 border border-[#27272A]">
            <div className="flex items-center justify-between border-b border-[#27272A] pb-3 mb-3">
              <span className="font-mono text-xs font-bold text-zinc-400 uppercase">
                {language === 'es' ? 'PROMPT DE GENERACIÓN' : 'GENERATION PROMPT'}
              </span>
              <span className="font-mono text-[10px] text-cyan-400">
                {prompt.length} {language === 'es' ? 'caracteres' : 'chars'}
              </span>
            </div>

            <textarea
              rows={8}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                language === 'es'
                  ? 'Pegá o escribí acá tu prompt hiperrealista...'
                  : 'Paste or write your hyper-realistic prompt here...'
              }
              className="w-full resize-none rounded-2xl border border-[#27272A] bg-[#09090B] p-4 font-mono text-xs leading-relaxed text-zinc-200 outline-none focus:border-cyan-500/50"
            />

            {/* Formats & Settings */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                  {language === 'es' ? 'Proporción (Aspect Ratio)' : 'Aspect Ratio'}
                </label>
                <div className="flex gap-1.5">
                  {['1:1', '16:9', '9:16', '4:5', '3:2'].map((ar) => (
                    <button
                      key={ar}
                      onClick={() => setAspectRatio(ar)}
                      className={`rounded-lg px-2.5 py-1.5 font-mono text-xs font-bold transition-all ${
                        aspectRatio === ar
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                          : 'bg-[#09090B] text-zinc-400 border border-[#27272A] hover:text-white'
                      }`}
                    >
                      {ar}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                  {language === 'es' ? 'Modelo de Render' : 'Render Engine'}
                </label>
                <span className="rounded-lg bg-[#09090B] px-3 py-1.5 font-mono text-xs font-bold text-cyan-400 border border-[#27272A]">
                  Google Imagen 3 Pro
                </span>
              </div>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                {errorMsg}
              </div>
            )}

            {/* Generate CTA Button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="btn-premium mt-6 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold text-white shadow-xl disabled:opacity-50"
            >
              <span className="relative z-10 flex items-center gap-2">
                <Wand2 className={`h-5 w-5 ${isGenerating ? 'animate-spin' : ''}`} />
                {isGenerating
                  ? (language === 'es' ? 'Renderizando Fotografía en 8K...' : 'Rendering 8K Photograph...')
                  : (language === 'es' ? 'Generar Imagen con IA' : 'Generate Image with AI')}
              </span>
            </button>
          </div>
        </div>

        {/* Right Column: Live Viewport Canvas (6 Cols) */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          <div className="card-glow relative flex min-h-[440px] w-full flex-col justify-between overflow-hidden rounded-3xl bg-[#16161D] p-6 border border-[#27272A]">
            <div className="flex items-center justify-between border-b border-[#27272A] pb-3 mb-3">
              <span className="font-mono text-xs font-bold text-cyan-400 uppercase">
                {language === 'es' ? 'CANVAS DE RENDERIZADO' : 'RENDER VIEWPORT'}
              </span>
              {currentResult && (
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
                  8K RENDER COMPLETE
                </span>
              )}
            </div>

            {/* Main Image Display */}
            <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-2xl bg-[#09090B] border border-[#27272A]">
              {currentResult ? (
                <img
                  src={currentResult}
                  alt="AI Render"
                  className="max-h-[460px] w-full object-contain"
                />
              ) : isGenerating ? (
                <div className="flex flex-col items-center gap-4 p-8 text-center">
                  <div className="relative">
                    <div className="h-16 w-16 rounded-full border-2 border-cyan-500/20 animate-ping" />
                    <div className="absolute inset-0 rounded-full border-2 border-t-cyan-400 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                    <Sparkles className="absolute inset-0 m-auto h-6 w-6 text-cyan-300" />
                  </div>
                  <p className="font-mono text-xs font-bold text-cyan-400">
                    {language === 'es'
                      ? 'Sintetizando luz, texturas y geometría facial...'
                      : 'Synthesizing light, textures, and facial geometry...'}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 p-8 text-center text-zinc-600">
                  <ImageIcon className="h-12 w-12" />
                  <p className="text-xs text-zinc-500">
                    {language === 'es'
                      ? 'El resultado del render aparecerá acá en alta resolución.'
                      : 'Your rendered image will appear here in high resolution.'}
                  </p>
                </div>
              )}
            </div>

            {/* Actions for current result */}
            {currentResult && (
              <div className="mt-4 flex items-center justify-between border-t border-[#27272A] pt-4">
                <span className="font-mono text-xs text-zinc-400">
                  {aspectRatio} · Imagen 3
                </span>
                <button
                  onClick={() => handleDownload(currentResult)}
                  className="flex items-center gap-2 rounded-xl bg-cyan-500/20 border border-cyan-500/30 px-4 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/30 transition-all"
                >
                  <Download className="h-4 w-4" />
                  {language === 'es' ? 'Descargar HD' : 'Download HD'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Gallery of Past Generations */}
      {gallery.length > 0 && (
        <div className="flex flex-col gap-4 mt-6">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
              {language === 'es' ? 'GALERÍA DE GENERACIONES EN ESTUDIO' : 'STUDIO GENERATIONS GALLERY'}
            </h3>
            <span className="font-mono text-xs text-zinc-500">{gallery.length} imágenes</span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="card-glow group relative overflow-hidden rounded-2xl bg-[#16161D] border border-[#27272A]"
              >
                <img
                  src={item.imageUrl}
                  alt=""
                  className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100 p-3 flex flex-col justify-between">
                  <span className="self-end rounded-md bg-cyan-500/20 px-2 py-0.5 font-mono text-[9px] font-bold text-cyan-300">
                    {item.aspectRatio}
                  </span>

                  <div>
                    <p className="line-clamp-2 font-mono text-[10px] text-zinc-300 mb-2">
                      {item.prompt}
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDownload(item.imageUrl)}
                        className="flex-1 rounded-lg bg-[#09090B] py-1.5 text-center text-xs font-bold text-white hover:bg-cyan-500 hover:text-black transition-all"
                      >
                        <Download className="inline h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleCopy(item.prompt, item.id)}
                        className="flex-1 rounded-lg bg-[#09090B] py-1.5 text-center text-xs font-bold text-white hover:bg-cyan-500 hover:text-black transition-all"
                      >
                        {copiedId === item.id ? <Check className="inline h-3.5 w-3.5 text-emerald-400" /> : <Copy className="inline h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* API Configuration Modal */}
      {showConfigModal && (
        <div
          className="glass-overlay fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowConfigModal(false)}
        >
          <div
            className="glass-strong relative w-full max-w-lg rounded-3xl p-6 shadow-2xl animate-slide-in-up border border-[#27272A]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-white mb-2">
              {language === 'es' ? 'Configurar APIs de Inteligencia Artificial' : 'Configure AI Provider APIs'}
            </h3>
            <p className="text-xs text-zinc-400 mb-6">
              {language === 'es'
                ? 'Ingresá tus API Keys para conectar tus propios modelos de difusión o usar Gemini Imagen 3 Pro.'
                : 'Enter your API Keys to connect your own diffusion models or use Gemini Imagen 3 Pro.'}
            </p>

            <div className="flex flex-col gap-4">
              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                  Google Gemini / Imagen API Key
                </label>
                <input
                  type="password"
                  value={apiConfig.geminiApiKey}
                  onChange={(e) => setApiConfig({ ...apiConfig, geminiApiKey: e.target.value })}
                  placeholder="AIzaSy..."
                  className="w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-zinc-200 outline-none focus:border-cyan-500/50"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                  Replicate API Token (Flux.1 / SDXL)
                </label>
                <input
                  type="password"
                  value={apiConfig.replicateApiToken}
                  onChange={(e) => setApiConfig({ ...apiConfig, replicateApiToken: e.target.value })}
                  placeholder="r8_..."
                  className="w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-zinc-200 outline-none focus:border-cyan-500/50"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                  Custom Webhook URL / Local API Endpoint
                </label>
                <input
                  type="text"
                  value={apiConfig.customWebhookUrl}
                  onChange={(e) => setApiConfig({ ...apiConfig, customWebhookUrl: e.target.value })}
                  placeholder="https://api.tudominio.com/v1/generate"
                  className="w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-zinc-200 outline-none focus:border-cyan-500/50"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setShowConfigModal(false)}
                className="rounded-xl border border-[#27272A] px-4 py-2.5 text-xs font-bold text-zinc-400 hover:bg-[#16161D] hover:text-white"
              >
                {language === 'es' ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                onClick={() => {
                  saveApiProviderConfig(apiConfig);
                  setShowConfigModal(false);
                }}
                className="btn-premium rounded-xl px-5 py-2.5 text-xs font-bold text-white"
              >
                {language === 'es' ? 'Guardar Configuración' : 'Save Configuration'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
