import React, { useState } from 'react';
import {
  Copy,
  Check,
  Wand2,
  Settings2,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  User,
  Sliders,
  Maximize2,
} from 'lucide-react';
import { AnalysisResult, CustomizerSettings, TargetModel } from '../types';
import { buildCustomizedPrompt, buildIdentityPromptFromDimensions } from '../services/antigravity';
import { getActivePersona } from '../services/identityTrainer';

interface PromptOutputPanelProps {
  analysis: AnalysisResult | null;
  targetModel: TargetModel;
  onTargetModelChange: (model: TargetModel) => void;
  settings: CustomizerSettings;
  onSettingsChange: (settings: CustomizerSettings) => void;
  onOpenGeneratorWithPrompt: (promptText: string) => void;
  language: 'en' | 'es';
}

const MODEL_TABS: { id: TargetModel; label: string; color: string }[] = [
  { id: 'universal', label: 'Universal 8K', color: 'from-cyan-500 to-blue-500' },
  { id: 'midjourney', label: 'Midjourney v6', color: 'from-indigo-500 to-purple-500' },
  { id: 'flux', label: 'FLUX.1 Pro', color: 'from-orange-500 to-red-500' },
  { id: 'sdxl', label: 'SDXL 1.0', color: 'from-green-500 to-emerald-500' },
  { id: 'dalle3', label: 'DALL·E 3', color: 'from-pink-500 to-rose-500' },
  { id: 'imagen3', label: 'Imagen 3', color: 'from-blue-500 to-cyan-500' },
];

export function PromptOutputPanel({
  analysis,
  targetModel,
  onTargetModelChange,
  settings,
  onSettingsChange,
  onOpenGeneratorWithPrompt,
  language,
}: PromptOutputPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [promptMode, setPromptMode] = useState<'pure_reference' | 'identity_locked'>('identity_locked');

  const activePersona = getActivePersona();

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!analysis) return null;

  // Active prompt based on mode
  const currentPrompt =
    promptMode === 'identity_locked'
      ? buildCustomizedPrompt(
          analysis.dimensions,
          targetModel,
          { ...settings, enableIdentityLock: true },
          activePersona
        )
      : buildCustomizedPrompt(
          analysis.dimensions,
          targetModel,
          { ...settings, enableIdentityLock: false },
          activePersona
        );

  return (
    <div className="flex flex-col gap-5 animate-fade-in-up">
      {/* Mode Selector: Pure Scene vs 100% Identity Lock */}
      <div className="card-glow flex flex-col gap-2 rounded-2xl bg-[#16161D] p-2 border border-[#27272A] sm:flex-row">
        <button
          onClick={() => {
            setPromptMode('identity_locked');
            onSettingsChange({ ...settings, enableIdentityLock: true });
          }}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 px-4 text-xs font-bold transition-all ${
            promptMode === 'identity_locked'
              ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white shadow-lg shadow-cyan-500/20'
              : 'text-zinc-400 hover:text-white hover:bg-[#1E1E28]'
          }`}
        >
          <ShieldCheck className="h-4 w-4 text-white" />
          <div className="text-left">
            <span className="block leading-tight">
              {language === 'es' ? 'Modo Mi Cara / Bloqueo Facial' : 'Identity Lock (My Face)'}
            </span>
            <span className="block font-mono text-[9px] opacity-80">
              {language === 'es' ? '100% fidelidad de tus rasgos' : '100% facial likeness locked'}
            </span>
          </div>
        </button>

        <button
          onClick={() => {
            setPromptMode('pure_reference');
            onSettingsChange({ ...settings, enableIdentityLock: false });
          }}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 px-4 text-xs font-bold transition-all ${
            promptMode === 'pure_reference'
              ? 'bg-[#1E1E28] text-cyan-300 border border-cyan-500/30'
              : 'text-zinc-400 hover:text-white hover:bg-[#1E1E28]'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <div className="text-left">
            <span className="block leading-tight">
              {language === 'es' ? 'Modo Deconstrucción Pura' : 'Pure Deconstruction Mode'}
            </span>
            <span className="block font-mono text-[9px] text-zinc-500">
              {language === 'es' ? 'Copia exacta de la foto de origen' : 'Exact clone of source photo'}
            </span>
          </div>
        </button>
      </div>

      {/* Model Selector Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl bg-[#0C0C10] p-1.5 border border-[#27272A]/50">
        {MODEL_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTargetModelChange(tab.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              targetModel === tab.id
                ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                : 'text-zinc-400 hover:text-white hover:bg-[#16161D]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Master Prompt Output Card */}
      <div className="code-block overflow-hidden rounded-3xl border border-[#27272A] bg-[#0C0C10] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#27272A] px-5 py-3 bg-[#16161D]/50">
          <div className="flex items-center gap-2.5">
            <div className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-mono text-xs font-bold tracking-wider text-zinc-300 uppercase">
              {promptMode === 'identity_locked'
                ? (language === 'es' ? 'PROMPT CON BLOQUEO FACIAL' : 'IDENTITY-LOCKED PROMPT')
                : (language === 'es' ? 'PROMPT 8K DECONSTRUIDO' : '8K DECONSTRUCTED PROMPT')}
            </span>
            <span className="rounded-full bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-cyan-400">
              {targetModel.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(currentPrompt, 'master')}
              className="flex items-center gap-1.5 rounded-xl bg-[#16161D] border border-[#27272A] px-3.5 py-2 text-xs font-bold text-zinc-200 transition-all hover:bg-[#1E1E28] hover:text-white"
            >
              {copiedId === 'master' ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-400">{language === 'es' ? '¡Copiado!' : 'Copied!'}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-cyan-400" />
                  <span>{language === 'es' ? 'Copiar Prompt' : 'Copy Prompt'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="p-5">
          <p className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-zinc-200">
            {currentPrompt}
          </p>
        </div>

        {/* Identity Lock active banner inside code block */}
        {promptMode === 'identity_locked' && (
          <div className="border-t border-[#27272A] bg-cyan-500/5 px-5 py-2.5 flex items-center justify-between text-[11px] font-mono text-cyan-300">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              {language === 'es'
                ? `Anclado a: ${activePersona.name} (100% rasgos respetados)`
                : `Locked to: ${activePersona.name} (100% likeness preserved)`}
            </span>
            <span className="text-emerald-400 font-bold">ZERO HALLUCINATION</span>
          </div>
        )}
      </div>

      {/* Negative Prompt */}
      <div className="code-block overflow-hidden rounded-2xl border border-[#27272A] bg-[#0C0C10]">
        <div className="flex items-center justify-between border-b border-[#27272A] px-4 py-2 bg-[#16161D]/30">
          <span className="font-mono text-[11px] font-bold tracking-wider text-red-400/80 uppercase">
            {language === 'es' ? 'PROMPT NEGATIVO ANTI-ARTEFACTOS' : 'NEGATIVE ANTI-ARTIFACT PROMPT'}
          </span>
          <button
            onClick={() => copyToClipboard(analysis.negativePrompt, 'negative')}
            className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white"
          >
            {copiedId === 'negative' ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
        <div className="p-3.5">
          <p className="font-mono text-[11px] leading-relaxed text-red-300/70">
            {analysis.negativePrompt}
          </p>
        </div>
      </div>

      {/* Direct Action Row: Generate Image Directly in App */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => onOpenGeneratorWithPrompt(currentPrompt)}
          className="btn-premium flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 px-6 text-sm font-bold text-white shadow-xl"
        >
          <span className="relative z-10 flex items-center gap-2">
            <Wand2 className="h-4 w-4" />
            {language === 'es' ? 'Generar Imagen Directamente Aquí' : 'Render Image Directly Here'}
          </span>
        </button>

        <button
          onClick={() => setShowCustomizer(!showCustomizer)}
          className="flex items-center gap-2 rounded-2xl border border-[#27272A] bg-[#16161D] px-5 py-3.5 text-xs font-bold text-zinc-300 transition-all hover:border-zinc-500 hover:text-white"
        >
          <Settings2 className="h-4 w-4 text-cyan-400" />
          {language === 'es' ? 'Ajustes de Cámara y Óptica' : 'Camera & Optics Settings'}
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showCustomizer ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Customizer Panel */}
      {showCustomizer && (
        <div className="animate-fade-in rounded-3xl border border-[#27272A] bg-[#16161D] p-6 shadow-xl">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                {language === 'es' ? 'Proporción' : 'Aspect Ratio'}
              </label>
              <select
                value={settings.aspectRatio}
                onChange={(e) => onSettingsChange({ ...settings, aspectRatio: e.target.value })}
                className="w-full rounded-xl border border-[#27272A] bg-[#0C0C10] px-3.5 py-2 text-xs text-zinc-200 outline-none focus:border-cyan-500/40"
              >
                {['1:1', '16:9', '9:16', '4:5', '3:4', '2:3', '3:2'].map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                {language === 'es' ? 'Lente Fotográfico' : 'Prime Lens'}
              </label>
              <select
                value={settings.lensFocal}
                onChange={(e) => onSettingsChange({ ...settings, lensFocal: e.target.value as any })}
                className="w-full rounded-xl border border-[#27272A] bg-[#0C0C10] px-3.5 py-2 text-xs text-zinc-200 outline-none focus:border-cyan-500/40"
              >
                {['24mm', '35mm', '50mm', '85mm', '135mm'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                {language === 'es' ? 'Esquema de Luz' : 'Lighting Setup'}
              </label>
              <select
                value={settings.lightingTemp}
                onChange={(e) => onSettingsChange({ ...settings, lightingTemp: e.target.value as any })}
                className="w-full rounded-xl border border-[#27272A] bg-[#0C0C10] px-3.5 py-2 text-xs text-zinc-200 outline-none focus:border-cyan-500/40"
              >
                <option value="neutral">Neutral Daylight (5200K)</option>
                <option value="rembrandt_dramatic">Rembrandt Chiaroscuro</option>
                <option value="warm">Warm Studio (3200K)</option>
                <option value="cool">Cool Tungsten (6500K)</option>
                <option value="golden_hour">Golden Hour Sunset</option>
                <option value="cyber_neon">Cyber Neon Dual-Tone</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                {language === 'es' ? 'Emulación de Película' : 'Film Emulation'}
              </label>
              <select
                value={settings.filmStock}
                onChange={(e) => onSettingsChange({ ...settings, filmStock: e.target.value as any })}
                className="w-full rounded-xl border border-[#27272A] bg-[#0C0C10] px-3.5 py-2 text-xs text-zinc-200 outline-none focus:border-cyan-500/40"
              >
                <option value="none">Digital Hasselblad Clean</option>
                <option value="kodak_portra">Kodak Portra 400 (Warm Skin)</option>
                <option value="fuji_provia">Fuji Provia 100F (Vivid)</option>
                <option value="cinestill_800t">CineStill 800T (Halation)</option>
                <option value="monochrome_tri_x">Tri-X B&W Dramatic</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                Fidelidad: {settings.stylizeLevel}
              </label>
              <input
                type="range"
                min="0"
                max="1000"
                step="10"
                value={settings.stylizeLevel}
                onChange={(e) => onSettingsChange({ ...settings, stylizeLevel: parseInt(e.target.value) })}
                className="w-full accent-cyan-500"
              />
            </div>

            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.rawMode}
                  onChange={(e) => onSettingsChange({ ...settings, rawMode: e.target.checked })}
                  className="rounded border-zinc-600 bg-[#0C0C10] accent-cyan-500"
                />
                <span className="font-mono text-[10px] font-bold text-zinc-300 uppercase">
                  RAW MODE (Sin filtros)
                </span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Variations */}
      {analysis.variations.length > 0 && (
        <div className="flex flex-col gap-3">
          <h4 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
            {language === 'es' ? 'VARIACIONES CREATIVAS 8K' : '8K CREATIVE VARIATIONS'}
          </h4>
          {analysis.variations.map((v, i) => (
            <div key={i} className="card-glow rounded-2xl bg-[#16161D] p-4 border border-[#27272A]">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-zinc-200">{v.title}</p>
                  <p className="mt-1 font-mono text-[11px] leading-relaxed text-zinc-400">{v.prompt}</p>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => copyToClipboard(v.prompt, `var-${i}`)}
                    className="rounded-xl bg-[#0C0C10] border border-[#27272A] p-2 text-zinc-400 hover:text-cyan-400 transition-colors"
                  >
                    {copiedId === `var-${i}` ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() => onOpenGeneratorWithPrompt(v.prompt)}
                    className="rounded-xl bg-cyan-500/10 border border-cyan-500/20 p-2 text-cyan-400 hover:bg-cyan-500/20 transition-colors"
                    title={language === 'es' ? 'Generar con este prompt' : 'Generate with this prompt'}
                  >
                    <Wand2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Technical Specs */}
      {analysis.technicalSpecs && (
        <div className="rounded-3xl border border-[#27272A] bg-[#0C0C10] p-5">
          <h4 className="mb-3 font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase">
            {language === 'es' ? 'ESPECIFICACIONES TÉCNICAS ÓPTICAS' : 'OPTICAL TECHNICAL SPECS'}
          </h4>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-4">
            {[
              { label: 'Focal', value: analysis.technicalSpecs.focalLength },
              { label: 'Aperture', value: analysis.technicalSpecs.aperture },
              { label: 'ISO', value: analysis.technicalSpecs.iso },
              { label: 'Lighting', value: analysis.technicalSpecs.lightingType },
              { label: 'Color Mood', value: analysis.technicalSpecs.colorMood },
              { label: 'Age Est.', value: analysis.technicalSpecs.estimatedAge },
              { label: 'Composition', value: analysis.technicalSpecs.composition },
            ].map((spec) => (
              <div key={spec.label}>
                <span className="font-mono text-[9px] font-bold text-zinc-500 uppercase">{spec.label}</span>
                <p className="font-mono text-xs text-zinc-200">{spec.value}</p>
              </div>
            ))}
          </div>
          {analysis.technicalSpecs.colorPalette && (
            <div className="mt-4 flex items-center gap-3">
              <span className="font-mono text-[9px] font-bold text-zinc-500 uppercase">Palette</span>
              <div className="flex gap-1.5">
                {analysis.technicalSpecs.colorPalette.map((color, i) => (
                  <div
                    key={i}
                    className="h-6 w-6 rounded-lg border border-[#27272A] shadow-sm"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
