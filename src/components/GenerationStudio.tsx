import React, { useState, useEffect } from 'react';
import { GeneratedImageRecord, ApiProviderConfig, UserPersona } from '../types';
import {
  generateStudioImage,
  getGeneratedImagesHistory,
  getApiProviderConfig,
  saveApiProviderConfig,
} from '../services/imageGenerator';
import { getActivePersona, buildIdentityPreservedScenePrompt } from '../services/identityTrainer';
import { TiltCard } from './TiltCard';
import {
  Wand2,
  Sparkles,
  Download,
  Copy,
  Check,
  Key,
  Image as ImageIcon,
  HelpCircle,
  ShieldCheck,
  User,
  Zap,
} from 'lucide-react';

interface GenerationStudioProps {
  initialPrompt?: string;
  onOpenApiKeyModal: () => void;
  language: 'en' | 'es';
}

export function GenerationStudio({
  initialPrompt = '',
  onOpenApiKeyModal,
  language,
}: GenerationStudioProps) {
  const [prompt, setPrompt] = useState<string>(initialPrompt);
  const [aspectRatio, setAspectRatio] = useState<string>('1:1');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [currentResult, setCurrentResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gallery, setGallery] = useState<GeneratedImageRecord[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activePersona, setActivePersona] = useState<UserPersona>(getActivePersona());

  useEffect(() => {
    setGallery(getGeneratedImagesHistory());
    setActivePersona(getActivePersona());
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

  // Quick 1-click scenes for the user's Persona
  const quickPersonaPresets = [
    {
      title: language === 'es' ? '🐎 Arriba de un Caballo al Atardecer' : '🐎 On Horseback at Sunset',
      desc: language === 'es' ? 'Montando a caballo en un valle dorado, luz de atardecer' : 'Riding a black horse in a golden valley at sunset',
      prompt: buildIdentityPreservedScenePrompt(
        {
          clothingAndPose: 'riding gallantly on a magnificent black thoroughbred horse, holding leather reins with relaxed confident posture, wearing a dark equestrian jacket and tailored boots',
          environment: 'open expansive golden valley at sunset, soft mountain silhouettes, dust particles glowing in warm backlight, cinematic bokeh',
          lighting: 'magical golden hour rim light sculpting profile, warm sunset backlight with subtle lens flare, soft sky fill',
          camera: 'shot on medium-format Hasselblad 85mm f/1.4 lens, eye-level framing',
          renderStyle: '8k ultra-photorealistic cinema masterwork, Kodak Portra 400 color science',
        },
        activePersona
      ),
    },
    {
      title: language === 'es' ? '👔 Traje de Alta Costura en Estudio' : '👔 Luxury High-Fashion Suit',
      desc: language === 'es' ? 'Retrato editorial con traje negro y luz Rembrandt' : 'Editorial studio portrait in black tuxedo with Rembrandt light',
      prompt: buildIdentityPreservedScenePrompt(
        {
          clothingAndPose: 'wearing a bespoke black tailored tuxedo blazer with silk satin lapels and crisp dark shirt, confident three-quarter portrait pose',
          environment: 'minimalist dark graphite architectural studio backdrop with soft gradient shadows',
          lighting: 'Rembrandt studio lighting with 120cm softbox key and crisp champagne gold rim light',
          camera: 'Hasselblad H6D-100c, 85mm f/1.4 prime lens at f/2.0',
          renderStyle: 'Vogue Hommes editorial photography, 8k resolution, authentic skin micro-pores',
        },
        activePersona
      ),
    },
    {
      title: language === 'es' ? '🏙️ Noche en Tokio Cinemático' : '🏙️ Cinematic Tokyo Night',
      desc: language === 'es' ? 'Caminando de noche bajo luces de neón y lluvia suave' : 'Walking in rainy neon streets with anamorphic flare',
      prompt: buildIdentityPreservedScenePrompt(
        {
          clothingAndPose: 'walking through city streets, wearing a stylish dark techwear bomber jacket, natural relaxed stride',
          environment: 'neon-lit Tokyo alley at night, subtle rain reflections on asphalt, holographic bokeh',
          lighting: 'dual-tone cinematic volumetric lighting: soft cyan ambient fill with amber street lamp highlights',
          camera: 'Sony A7R V with 50mm f/1.2 GM lens at f/1.4',
          renderStyle: 'Blade Runner 2049 cinematic color grading, 35mm film grain, 8k resolution',
        },
        activePersona
      ),
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-8 animate-fade-in">
      {/* Top Banner */}
      <TiltCard maxTilt={5} scale={1.01}>
        <div className="glass-3d flex flex-col justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-[var(--accent-main)] animate-pulse" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-main)]">
                {language === 'es' ? 'ESTUDIO DE GENERACIÓN DIRECTA' : 'DIRECT GENERATION STUDIO'}
              </span>
            </div>
            <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
              {language === 'es' ? 'Renderizado de Imágenes con IA' : 'AI Image Rendering Engine'}
            </h2>
            <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
              {language === 'es'
                ? 'Acá podés generar fotos tuyas en cualquier situación sin salir de la página usando tu perfil ya estudiado.'
                : 'Render photos of yourself in any scenario directly within the app using your trained persona.'}
            </p>
          </div>

          <button
            onClick={onOpenApiKeyModal}
            className="flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-3 text-xs font-bold text-zinc-200 hover:border-amber-400 hover:text-white transition-all shadow-md"
          >
            <Key className="h-4 w-4 text-[var(--accent-main)]" />
            {language === 'es' ? 'Conectar Gemini API Key' : 'Connect Gemini API Key'}
          </button>
        </div>
      </TiltCard>

      {/* Explanatory Guide: Qué es el Generador IA */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-3d rounded-2xl p-5 border border-[var(--border-subtle)]">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 font-mono font-bold text-xs mb-3">
            1
          </div>
          <h4 className="text-sm font-bold text-white mb-1">
            {language === 'es' ? 'Tu Rostro Ya Está Estudiado' : 'Your Face is Already Studied'}
          </h4>
          <p className="text-xs text-zinc-400">
            {language === 'es'
              ? 'La app utiliza las fotos y rasgos de "Mi Perfil" para que el prompt tenga un bloqueo del 100% de tu cara.'
              : 'The app uses your Persona profile so the prompt strictly preserves 100% of your facial structure.'}
          </p>
        </div>

        <div className="glass-3d rounded-2xl p-5 border border-[var(--border-subtle)]">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 font-mono font-bold text-xs mb-3">
            2
          </div>
          <h4 className="text-sm font-bold text-white mb-1">
            {language === 'es' ? 'Elegí Cualquier Escena' : 'Choose Any Scene'}
          </h4>
          <p className="text-xs text-zinc-400">
            {language === 'es'
              ? 'Podés pegar cualquier prompt del Deconstructor, escribir una idea nueva o usar las sugerencias rápidas.'
              : 'Paste prompts from the Deconstructor, write new ideas, or use 1-click persona presets.'}
          </p>
        </div>

        <div className="glass-3d rounded-2xl p-5 border border-[var(--border-subtle)]">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 font-mono font-bold text-xs mb-3">
            3
          </div>
          <h4 className="text-sm font-bold text-white mb-1">
            {language === 'es' ? 'Renderizado y Descarga HD' : 'Render & Download HD'}
          </h4>
          <p className="text-xs text-zinc-400">
            {language === 'es'
              ? 'Hacé clic en Generar para renderizar tu foto en alta calidad y descargarla de inmediato.'
              : 'Click Generate to render your photo in high fidelity and download instantly.'}
          </p>
        </div>
      </div>

      {/* 1-Click Persona Presets for the User */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[var(--accent-main)]" />
          <span className="font-mono text-xs font-bold tracking-wider text-zinc-300 uppercase">
            {language === 'es'
              ? `GENERACIONES RÁPIDAS PARA ${activePersona.name.toUpperCase()}`
              : `QUICK GENERATIONS FOR ${activePersona.name.toUpperCase()}`}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {quickPersonaPresets.map((preset, i) => (
            <TiltCard key={i} maxTilt={5}>
              <div
                onClick={() => setPrompt(preset.prompt)}
                className="glass-3d cursor-pointer rounded-2xl p-4 transition-all border border-[var(--border-subtle)] hover:border-amber-400"
              >
                <span className="text-xs font-bold text-white block truncate">{preset.title}</span>
                <span className="text-[11px] text-zinc-400 mt-1 block line-clamp-2">{preset.desc}</span>
                <span className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[var(--accent-main)]">
                  <Zap className="h-3 w-3" /> {language === 'es' ? 'Cargar Prompt' : 'Load Prompt'}
                </span>
              </div>
            </TiltCard>
          ))}
        </div>
      </div>

      {/* Main Generation Canvas */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Prompt & Settings (6 Cols) */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          <TiltCard maxTilt={3}>
            <div className="glass-3d rounded-3xl p-6 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 mb-3">
                <span className="font-mono text-xs font-bold text-zinc-400 uppercase">
                  {language === 'es' ? 'PROMPT DE GENERACIÓN' : 'GENERATION PROMPT'}
                </span>
                <span className="font-mono text-[10px] text-[var(--accent-main)]">
                  {prompt.length} {language === 'es' ? 'caracteres' : 'chars'}
                </span>
              </div>

              <textarea
                rows={8}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  language === 'es'
                    ? 'Escribí o pegá tu prompt hiperrealista...'
                    : 'Write or paste your prompt here...'
                }
                className="w-full resize-none rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 font-mono text-xs leading-relaxed text-zinc-200 outline-none focus:border-amber-400"
              />

              {/* Aspect Ratio */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                    {language === 'es' ? 'Proporción' : 'Aspect Ratio'}
                  </label>
                  <div className="flex gap-1.5">
                    {['1:1', '16:9', '9:16', '4:5', '3:2'].map((ar) => (
                      <button
                        key={ar}
                        onClick={() => setAspectRatio(ar)}
                        className={`rounded-xl px-3 py-1.5 font-mono text-xs font-bold transition-all ${
                          aspectRatio === ar
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                            : 'bg-[var(--bg-primary)] text-zinc-400 border border-[var(--border-subtle)] hover:text-white'
                        }`}
                      >
                        {ar}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                    {language === 'es' ? 'Motor' : 'Engine'}
                  </label>
                  <span className="rounded-xl bg-[var(--bg-primary)] px-3.5 py-1.5 font-mono text-xs font-bold text-[var(--accent-main)] border border-[var(--border-subtle)]">
                    Imagen 3 Pro
                  </span>
                </div>
              </div>

              {errorMsg && (
                <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  {errorMsg}
                </div>
              )}

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="btn-premium mt-6 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold text-black shadow-xl disabled:opacity-50"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <Wand2 className={`h-5 w-5 ${isGenerating ? 'animate-spin' : ''}`} />
                  {isGenerating
                    ? (language === 'es' ? 'Renderizando Fotografía en 8K...' : 'Rendering 8K Photograph...')
                    : (language === 'es' ? 'Generar Imagen con IA' : 'Render Image with AI')}
                </span>
              </button>
            </div>
          </TiltCard>
        </div>

        {/* Right: Render Viewport (6 Cols) */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          <TiltCard maxTilt={3}>
            <div className="glass-3d relative flex min-h-[440px] w-full flex-col justify-between overflow-hidden rounded-3xl p-6 border border-[var(--border-subtle)]">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 mb-3">
                <span className="font-mono text-xs font-bold text-[var(--accent-main)] uppercase">
                  {language === 'es' ? 'CANVAS DE RENDERIZADO' : 'RENDER VIEWPORT'}
                </span>
                {currentResult && (
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
                    8K RENDER COMPLETE
                  </span>
                )}
              </div>

              <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
                {currentResult ? (
                  <img
                    src={currentResult}
                    alt="AI Render"
                    className="max-h-[460px] w-full object-contain"
                  />
                ) : isGenerating ? (
                  <div className="flex flex-col items-center gap-4 p-8 text-center">
                    <div className="relative">
                      <div className="h-16 w-16 rounded-full border-2 border-amber-500/20 animate-ping" />
                      <div className="absolute inset-0 rounded-full border-2 border-t-amber-400 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                      <Sparkles className="absolute inset-0 m-auto h-6 w-6 text-amber-300" />
                    </div>
                    <p className="font-mono text-xs font-bold text-amber-300">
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

              {currentResult && (
                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                  <span className="font-mono text-xs text-zinc-400">
                    {aspectRatio} · Imagen 3
                  </span>
                  <button
                    onClick={() => handleDownload(currentResult)}
                    className="btn-premium flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold shadow-md"
                  >
                    <Download className="h-4 w-4" />
                    {language === 'es' ? 'Descargar HD' : 'Download HD'}
                  </button>
                </div>
              )}
            </div>
          </TiltCard>
        </div>
      </div>

      {/* Gallery of Past Generations */}
      {gallery.length > 0 && (
        <div className="flex flex-col gap-4 mt-4">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
              {language === 'es' ? 'GALERÍA DE GENERACIONES RECIENTES' : 'RECENT GENERATIONS GALLERY'}
            </h3>
            <span className="font-mono text-xs text-zinc-500">{gallery.length} imágenes</span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {gallery.map((item) => (
              <TiltCard key={item.id} maxTilt={6}>
                <div className="glass-3d group relative overflow-hidden rounded-2xl border border-[var(--border-subtle)]">
                  <img
                    src={item.imageUrl}
                    alt=""
                    className="h-52 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 transition-opacity group-hover:opacity-100 p-3 flex flex-col justify-between">
                    <span className="self-end rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-[9px] font-bold text-amber-300">
                      {item.aspectRatio}
                    </span>

                    <div>
                      <p className="line-clamp-2 font-mono text-[10px] text-zinc-300 mb-2">
                        {item.prompt}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDownload(item.imageUrl)}
                          className="flex-1 rounded-lg bg-[var(--bg-primary)] py-1.5 text-center text-xs font-bold text-white hover:bg-amber-500 hover:text-black transition-all"
                        >
                          <Download className="inline h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleCopy(item.prompt, item.id)}
                          className="flex-1 rounded-lg bg-[var(--bg-primary)] py-1.5 text-center text-xs font-bold text-white hover:bg-amber-500 hover:text-black transition-all"
                        >
                          {copiedId === item.id ? <Check className="inline h-3.5 w-3.5 text-emerald-400" /> : <Copy className="inline h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
