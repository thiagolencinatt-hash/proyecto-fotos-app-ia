import React, { useState } from 'react';
import { Copy, Check, Wand2, Settings2, ChevronDown, Sparkles, ImageIcon } from 'lucide-react';
import { AnalysisResult, CustomizerSettings, TargetModel } from '../types';
import { buildCustomizedPrompt } from '../services/antigravity';

interface PromptOutputPanelProps {
  analysis: AnalysisResult | null;
  targetModel: TargetModel;
  onTargetModelChange: (model: TargetModel) => void;
  settings: CustomizerSettings;
  onSettingsChange: (settings: CustomizerSettings) => void;
  onRecreateWithAI: () => void;
  language: 'en' | 'es';
}

const MODEL_TABS: { id: TargetModel; label: string; color: string }[] = [
  { id: 'universal', label: 'Universal', color: 'from-cyan-500 to-blue-500' },
  { id: 'midjourney', label: 'Midjourney', color: 'from-indigo-500 to-purple-500' },
  { id: 'flux', label: 'FLUX.1', color: 'from-orange-500 to-red-500' },
  { id: 'sdxl', label: 'SDXL', color: 'from-green-500 to-emerald-500' },
  { id: 'dalle3', label: 'DALL·E 3', color: 'from-pink-500 to-rose-500' },
  { id: 'imagen3', label: 'Imagen 3', color: 'from-blue-500 to-cyan-500' },
];

export function PromptOutputPanel({
  analysis,
  targetModel,
  onTargetModelChange,
  settings,
  onSettingsChange,
  onRecreateWithAI,
  language,
}: PromptOutputPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showCustomizer, setShowCustomizer] = useState(false);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!analysis) return null;

  const masterPrompt = buildCustomizedPrompt(analysis.dimensions, targetModel, settings);

  return (
    <div className="flex flex-col gap-4 animate-fade-in-up">
      {/* Model Selector Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#0C0C10] p-1.5 border border-[#27272A]/50">
        {MODEL_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTargetModelChange(tab.id)}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
              targetModel === tab.id
                ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-[#16161D]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Master Prompt Output */}
      <div className="code-block overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#27272A] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-cyan-500" />
            <span className="font-mono text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
              {language === 'es' ? 'PROMPT MAESTRO' : 'MASTER PROMPT'}
            </span>
            <span className="rounded-full bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-400">
              {targetModel.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => copyToClipboard(masterPrompt, 'master')}
              className="flex items-center gap-1.5 rounded-lg bg-[#16161D] px-3 py-1.5 text-xs font-medium text-zinc-400 transition-all hover:bg-[#1E1E28] hover:text-white"
            >
              {copiedId === 'master' ? (
                <><Check className="h-3.5 w-3.5 text-emerald-400" /> <span className="text-emerald-400">{language === 'es' ? '¡Copiado!' : 'Copied!'}</span></>
              ) : (
                <><Copy className="h-3.5 w-3.5" /> {language === 'es' ? 'Copiar' : 'Copy'}</>
              )}
            </button>
          </div>
        </div>
        <div className="p-4">
          <p className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-zinc-300">
            {masterPrompt}
          </p>
        </div>
      </div>

      {/* Negative Prompt */}
      <div className="code-block overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#27272A] px-4 py-2.5">
          <span className="font-mono text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
            {language === 'es' ? 'PROMPT NEGATIVO' : 'NEGATIVE PROMPT'}
          </span>
          <button
            onClick={() => copyToClipboard(analysis.negativePrompt, 'negative')}
            className="flex items-center gap-1.5 rounded-lg bg-[#16161D] px-3 py-1.5 text-xs font-medium text-zinc-400 transition-all hover:bg-[#1E1E28] hover:text-white"
          >
            {copiedId === 'negative' ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
        <div className="p-4">
          <p className="font-mono text-[11px] leading-relaxed text-red-400/70">
            {analysis.negativePrompt}
          </p>
        </div>
      </div>

      {/* Actions Row */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setShowCustomizer(!showCustomizer)}
          className="flex items-center gap-2 rounded-xl border border-[#27272A] bg-[#16161D] px-4 py-2.5 text-xs font-medium text-zinc-400 transition-all hover:border-zinc-600 hover:text-white"
        >
          <Settings2 className="h-3.5 w-3.5" />
          {language === 'es' ? 'Personalizar' : 'Customize'}
          <ChevronDown className={`h-3 w-3 transition-transform ${showCustomizer ? 'rotate-180' : ''}`} />
        </button>
        <button
          onClick={onRecreateWithAI}
          className="btn-premium flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white"
        >
          <span className="relative z-10 flex items-center gap-2">
            <ImageIcon className="h-3.5 w-3.5" />
            {language === 'es' ? 'Recrear con IA' : 'Recreate with AI'}
          </span>
        </button>
      </div>

      {/* Customizer Panel */}
      {showCustomizer && (
        <div className="animate-fade-in rounded-xl border border-[#27272A] bg-[#16161D] p-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-500 uppercase">Aspect Ratio</label>
              <select
                value={settings.aspectRatio}
                onChange={(e) => onSettingsChange({ ...settings, aspectRatio: e.target.value })}
                className="w-full rounded-lg border border-[#27272A] bg-[#0C0C10] px-3 py-2 text-xs text-zinc-300 outline-none focus:border-cyan-500/40"
              >
                {['1:1', '16:9', '9:16', '4:3', '3:4', '2:3', '3:2'].map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-500 uppercase">Lens</label>
              <select
                value={settings.lensFocal}
                onChange={(e) => onSettingsChange({ ...settings, lensFocal: e.target.value as any })}
                className="w-full rounded-lg border border-[#27272A] bg-[#0C0C10] px-3 py-2 text-xs text-zinc-300 outline-none focus:border-cyan-500/40"
              >
                {['24mm', '35mm', '50mm', '85mm', '135mm'].map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-500 uppercase">Lighting</label>
              <select
                value={settings.lightingTemp}
                onChange={(e) => onSettingsChange({ ...settings, lightingTemp: e.target.value as any })}
                className="w-full rounded-lg border border-[#27272A] bg-[#0C0C10] px-3 py-2 text-xs text-zinc-300 outline-none focus:border-cyan-500/40"
              >
                <option value="neutral">Neutral</option>
                <option value="warm">Warm (3200K)</option>
                <option value="cool">Cool (6500K)</option>
                <option value="golden_hour">Golden Hour</option>
                <option value="cyber_neon">Cyber Neon</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-500 uppercase">Film Stock</label>
              <select
                value={settings.filmStock}
                onChange={(e) => onSettingsChange({ ...settings, filmStock: e.target.value as any })}
                className="w-full rounded-lg border border-[#27272A] bg-[#0C0C10] px-3 py-2 text-xs text-zinc-300 outline-none focus:border-cyan-500/40"
              >
                <option value="none">None</option>
                <option value="kodak_portra">Kodak Portra 400</option>
                <option value="fuji_provia">Fuji Provia 100F</option>
                <option value="cinestill_800t">CineStill 800T</option>
                <option value="monochrome_tri_x">Tri-X B&W</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-500 uppercase">
                Stylize: {settings.stylizeLevel}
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
                <span className="font-mono text-[10px] font-bold text-zinc-400 uppercase">RAW Mode</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Variations */}
      {analysis.variations.length > 0 && (
        <div className="flex flex-col gap-2">
          <h4 className="font-mono text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
            {language === 'es' ? 'VARIACIONES CREATIVAS' : 'CREATIVE VARIATIONS'}
          </h4>
          {analysis.variations.map((v, i) => (
            <div key={i} className="card-glow rounded-xl bg-[#16161D] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-zinc-300">{v.title}</p>
                  <p className="mt-1 font-mono text-[11px] leading-relaxed text-zinc-400">{v.prompt}</p>
                </div>
                <button
                  onClick={() => copyToClipboard(v.prompt, `var-${i}`)}
                  className="flex-shrink-0 rounded-lg bg-[#0C0C10] p-2 text-zinc-500 transition-colors hover:text-cyan-400"
                >
                  {copiedId === `var-${i}` ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Technical Specs */}
      {analysis.technicalSpecs && (
        <div className="rounded-xl border border-[#27272A]/50 bg-[#0C0C10] p-4">
          <h4 className="mb-3 font-mono text-[11px] font-bold tracking-wider text-zinc-500 uppercase">
            {language === 'es' ? 'ESPECIFICACIONES TÉCNICAS' : 'TECHNICAL SPECS'}
          </h4>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
            {[
              { label: 'Focal', value: analysis.technicalSpecs.focalLength },
              { label: 'Aperture', value: analysis.technicalSpecs.aperture },
              { label: 'ISO', value: analysis.technicalSpecs.iso },
              { label: 'Lighting', value: analysis.technicalSpecs.lightingType },
              { label: 'Mood', value: analysis.technicalSpecs.colorMood },
              { label: 'Age Est.', value: analysis.technicalSpecs.estimatedAge },
              { label: 'Comp.', value: analysis.technicalSpecs.composition },
            ].map((spec) => (
              <div key={spec.label}>
                <span className="font-mono text-[9px] font-bold text-zinc-600 uppercase">{spec.label}</span>
                <p className="font-mono text-[11px] text-zinc-300">{spec.value}</p>
              </div>
            ))}
          </div>
          {/* Color palette */}
          {analysis.technicalSpecs.colorPalette && (
            <div className="mt-3 flex items-center gap-2">
              <span className="font-mono text-[9px] font-bold text-zinc-600 uppercase">Palette</span>
              <div className="flex gap-1">
                {analysis.technicalSpecs.colorPalette.map((color, i) => (
                  <div
                    key={i}
                    className="h-5 w-5 rounded border border-[#27272A]"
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
