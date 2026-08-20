import React, { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  Share2,
  Sparkles,
  ShieldCheck,
  User,
  Sliders,
  Maximize2,
  Wand2,
  Camera,
  Layers,
} from 'lucide-react';
import {
  AnalysisResult,
  CustomizerSettings,
  TargetModel,
  UserPersona,
} from '../types';
import { MODEL_TABS } from '../data/samples';
import { buildCustomizedPrompt } from '../services/antigravity';
import { getActivePersona } from '../services/identityTrainer';
import { TiltCard } from './TiltCard';

interface PromptOutputPanelProps {
  analysis: AnalysisResult | null;
  targetModel: TargetModel;
  onTargetModelChange: (model: TargetModel) => void;
  settings: CustomizerSettings;
  onSettingsChange: (settings: CustomizerSettings) => void;
  onOpenGeneratorWithPrompt: (promptText: string) => void;
  language: 'en' | 'es';
}

export function PromptOutputPanel({
  analysis,
  targetModel,
  onTargetModelChange,
  settings,
  onSettingsChange,
  onOpenGeneratorWithPrompt,
  language,
}: PromptOutputPanelProps) {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'prompt' | 'negative' | 'settings'>('prompt');
  const [persona, setPersona] = useState<UserPersona>(getActivePersona());

  const handleCopy = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleDownloadTxt = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const activeMasterPrompt = analysis
    ? buildCustomizedPrompt(analysis.dimensions, targetModel, settings, persona)
    : '';

  const activeNegativePrompt =
    analysis?.negativePrompt ||
    'low quality, bad anatomy, deformed limbs, blurry, extra fingers, cartoon, 3d render, plastic skin, doll face, oversaturated, watermark, signature, text, out of focus, duplicate, jpeg artifacts, bad eyes, unnatural smooth skin, mutated hands, beauty filter, fake face, distorted geometry, extra limbs, bad proportions';

  return (
    <div className="flex flex-col gap-5">
      {/* Target Model Selector Bar */}
      <TiltCard maxTilt={3}>
        <div className="glass-panel overflow-hidden rounded-2xl p-2 border border-[var(--border-subtle)]">
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none py-1 px-1">
            {MODEL_TABS.map((tab) => {
              const isSelected = targetModel === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTargetModelChange(tab.id as TargetModel)}
                  className={`flex flex-shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                    isSelected
                      ? 'bg-gradient-to-r from-[var(--primary)] to-[var(--primary-container)] text-black shadow-lg shadow-[var(--accent-glow)]'
                      : 'text-zinc-400 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <span>{tab.badge}</span>
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </TiltCard>

      {/* Main Prompt Card */}
      <TiltCard maxTilt={4} scale={1.01}>
        <div className="glass-panel relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-7 border border-[var(--border-subtle)] gold-glow">
          {/* Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-[var(--primary)] animate-pulse" />
              <h3 className="font-mono text-xs font-bold tracking-widest text-[var(--primary)] uppercase">
                {language === 'es' ? 'PROMPT 8K HIPERREALISTA' : '8K MASTER PROMPT'}
              </h3>
            </div>

            {/* View Tabs */}
            <div className="flex rounded-xl bg-[#050505] p-1 border border-white/5">
              <button
                onClick={() => setActiveTab('prompt')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                  activeTab === 'prompt'
                    ? 'bg-[var(--primary)] text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Prompt Master
              </button>
              <button
                onClick={() => setActiveTab('negative')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                  activeTab === 'negative'
                    ? 'bg-[var(--primary)] text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Negative
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                  activeTab === 'settings'
                    ? 'bg-[var(--primary)] text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {language === 'es' ? 'Cámara & Óptica' : 'Camera'}
              </button>
            </div>
          </div>

          {/* Identity Lock Mode Toggle */}
          <div className="mb-4 flex items-center justify-between rounded-2xl bg-[#050505]/80 p-3.5 border border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-white block">
                  {language === 'es'
                    ? `Bloqueo de Rostro 100% (${persona.name})`
                    : `100% Face Likeness Lock (${persona.name})`}
                </span>
                <span className="text-[10px] text-zinc-400">
                  {language === 'es'
                    ? 'Copia la pose/ropa pero inyecta tus facciones exactas sin alucinaciones.'
                    : 'Copies pose/clothing but strictly injects your exact face.'}
                </span>
              </div>
            </div>

            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={settings.enableIdentityLock}
                onChange={(e) =>
                  onSettingsChange({ ...settings, enableIdentityLock: e.target.checked })
                }
                className="peer sr-only"
              />
              <div className="peer h-6 w-11 rounded-full bg-zinc-800 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-[var(--primary)] peer-checked:after:translate-x-full peer-checked:after:bg-black peer-focus:outline-none" />
            </label>
          </div>

          {/* Tab 1: Master Prompt View */}
          {activeTab === 'prompt' && (
            <div className="flex flex-col gap-4">
              <div className="relative rounded-2xl bg-[#050505] p-4.5 border border-white/10 inner-shadow-sm">
                <p className="font-mono text-xs leading-relaxed text-zinc-200 selection:bg-[var(--primary)] selection:text-black">
                  {activeMasterPrompt || (
                    <span className="text-zinc-500 italic">
                      {language === 'es'
                        ? 'Cargá o seleccioná una foto arriba para deconstruir sus 5 dimensiones ópticas...'
                        : 'Upload or select a photo above to deconstruct its 5 optical dimensions...'}
                    </span>
                  )}
                </p>

                {activeMasterPrompt && (
                  <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3">
                    <span className="font-mono text-[10px] text-[var(--primary)]">
                      {activeMasterPrompt.length} {language === 'es' ? 'caracteres' : 'chars'} ·{' '}
                      {targetModel.toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() => handleCopy(activeMasterPrompt, 'master')}
                  disabled={!activeMasterPrompt}
                  className="btn-3d flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold tracking-wider uppercase shadow-xl disabled:opacity-40"
                >
                  {copiedSection === 'master' ? (
                    <>
                      <Check className="h-4 w-4 stroke-[3]" />
                      <span>{language === 'es' ? '¡COPIADO!' : 'COPIED!'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 stroke-[2.5]" />
                      <span>{language === 'es' ? 'Copiar Prompt' : 'Copy Prompt'}</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => onOpenGeneratorWithPrompt(activeMasterPrompt)}
                  disabled={!activeMasterPrompt}
                  className="flex items-center gap-2 rounded-xl border border-[var(--primary)] bg-[var(--primary)]/10 px-4 py-3 text-xs font-bold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-black transition-all shadow-md disabled:opacity-40"
                >
                  <Wand2 className="h-4 w-4" />
                  <span>{language === 'es' ? 'Renderizar con IA' : 'Render with AI'}</span>
                </button>

                <button
                  onClick={() =>
                    handleDownloadTxt(
                      activeMasterPrompt,
                      `photoprompt-${targetModel}-${Date.now()}.txt`
                    )
                  }
                  disabled={!activeMasterPrompt}
                  className="flex items-center justify-center rounded-xl border border-white/10 bg-[#050505] p-3 text-zinc-300 hover:border-white/30 hover:text-white transition-all disabled:opacity-40"
                  title="Descargar archivo TXT"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Negative Prompt View */}
          {activeTab === 'negative' && (
            <div className="flex flex-col gap-4">
              <div className="relative rounded-2xl bg-[#050505] p-4.5 border border-white/10 inner-shadow-sm">
                <p className="font-mono text-xs leading-relaxed text-rose-300/90">
                  {activeNegativePrompt}
                </p>
              </div>

              <button
                onClick={() => handleCopy(activeNegativePrompt, 'negative')}
                className="btn-3d flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold tracking-wider uppercase shadow-xl"
              >
                {copiedSection === 'negative' ? (
                  <Check className="h-4 w-4 stroke-[3]" />
                ) : (
                  <Copy className="h-4 w-4 stroke-[2.5]" />
                )}
                <span>
                  {copiedSection === 'negative'
                    ? (language === 'es' ? '¡NEGATIVO COPIADO!' : 'NEGATIVE COPIED!')
                    : (language === 'es' ? 'Copiar Prompt Negativo' : 'Copy Negative Prompt')}
                </span>
              </button>
            </div>
          )}

          {/* Tab 3: Camera & Optics Customizer */}
          {activeTab === 'settings' && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                    {language === 'es' ? 'Proporción' : 'Aspect Ratio'}
                  </label>
                  <select
                    value={settings.aspectRatio}
                    onChange={(e) => onSettingsChange({ ...settings, aspectRatio: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#050505] p-2.5 font-mono text-xs text-zinc-200 outline-none focus:border-[var(--primary)]"
                  >
                    <option value="16:9">16:9 Cinemático</option>
                    <option value="9:16">9:16 Vertical / Reels</option>
                    <option value="1:1">1:1 Cuadrado</option>
                    <option value="4:5">4:5 Retrato Instagram</option>
                    <option value="3:2">3:2 Fotografía 35mm</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                    {language === 'es' ? 'Lente Óptico' : 'Lens Focal'}
                  </label>
                  <select
                    value={settings.lensFocal}
                    onChange={(e) => onSettingsChange({ ...settings, lensFocal: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#050505] p-2.5 font-mono text-xs text-zinc-200 outline-none focus:border-[var(--primary)]"
                  >
                    <option value="85mm">85mm f/1.4 (Retrato Quirúrgico)</option>
                    <option value="50mm">50mm f/1.2 (Perspectiva Humana)</option>
                    <option value="35mm">35mm f/1.4 (Cinematográfico)</option>
                    <option value="135mm">135mm f/2.0 (Bokeh Extremo)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                    {language === 'es' ? 'Película & Color' : 'Film Stock'}
                  </label>
                  <select
                    value={settings.filmStock}
                    onChange={(e) => onSettingsChange({ ...settings, filmStock: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#050505] p-2.5 font-mono text-xs text-zinc-200 outline-none focus:border-[var(--primary)]"
                  >
                    <option value="kodak_portra">Kodak Portra 400</option>
                    <option value="fuji_provia">Fujifilm Provia 100F</option>
                    <option value="cinestill_800t">CineStill 800T (Nocturno)</option>
                    <option value="hasselblad_natural">Hasselblad Natural Color</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </TiltCard>
    </div>
  );
}
