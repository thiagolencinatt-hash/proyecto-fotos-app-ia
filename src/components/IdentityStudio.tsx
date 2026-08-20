import React, { useState, useRef } from 'react';
import { UserPersona, PersonaAngle } from '../types';
import { saveActivePersona, buildIdentityLockDirective } from '../services/identityTrainer';
import {
  User,
  Sparkles,
  Camera,
  Upload,
  Check,
  ShieldCheck,
  Zap,
  Sliders,
  RotateCw,
  Eye,
  Info,
  CheckCircle2,
} from 'lucide-react';

interface IdentityStudioProps {
  persona: UserPersona;
  onUpdatePersona: (persona: UserPersona) => void;
  language: 'en' | 'es';
}

export function IdentityStudio({ persona, onUpdatePersona, language }: IdentityStudioProps) {
  const [activeTab, setActiveTab] = useState<'angles' | 'biometrics' | 'preview'>('angles');
  const [selectedAngleId, setSelectedAngleId] = useState<string>('angle-front');
  const [isGeneratingAngle, setIsGeneratingAngle] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedAngle = persona.angles.find((a) => a.id === selectedAngleId) || persona.angles[0];

  const handleUploadAnchor = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      const updatedAngles = persona.angles.map((ang) => {
        if (ang.id === selectedAngleId) {
          return {
            ...ang,
            imageUrl: base64,
            status: 'approved' as const,
          };
        }
        return ang;
      });

      const updated = {
        ...persona,
        angles: updatedAngles,
      };

      onUpdatePersona(updated);
      saveActivePersona(updated);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateDerivedAngle = async (targetAngleId: string) => {
    const frontAnchor = persona.angles.find((a) => a.id === 'angle-front');
    if (!frontAnchor || !frontAnchor.imageUrl) {
      alert(
        language === 'es'
          ? 'Primero cargá la foto Frontal (Identity Anchor) para poder generar los demás ángulos.'
          : 'Please first upload the Frontal Photo (Identity Anchor) before generating other angles.'
      );
      return;
    }

    setIsGeneratingAngle(true);

    try {
      const response = await fetch('/api/generate-recreation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `High-fidelity 8k photographic training reference of ${persona.name}. Angle: ${selectedAngle.label}. ${buildIdentityLockDirective(persona)}, neutral studio lighting, 85mm prime lens, clean dark gray background.`,
          aspectRatio: '1:1',
        }),
      });

      const data = await response.json();
      if (data.success && data.imageUrl) {
        const updatedAngles = persona.angles.map((ang) => {
          if (ang.id === targetAngleId) {
            return {
              ...ang,
              imageUrl: data.imageUrl,
              status: 'approved' as const,
            };
          }
          return ang;
        });

        const updated = { ...persona, angles: updatedAngles };
        onUpdatePersona(updated);
        saveActivePersona(updated);
      } else {
        alert(
          data.error ||
            (language === 'es'
              ? 'Podés cargar manualmente la foto para este ángulo usando el botón de subir.'
              : 'You can manually upload a photo for this angle using the upload button.')
        );
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsGeneratingAngle(false);
    }
  };

  const completedCount = persona.angles.filter((a) => a.imageUrl && a.status === 'approved').length;
  const progressPercent = Math.round((completedCount / persona.angles.length) * 100);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-8 animate-fade-in">
      {/* Top Profile Header Card */}
      <div className="card-glow relative overflow-hidden rounded-3xl bg-[#16161D] p-6 sm:p-8">
        <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 sm:gap-6">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] p-0.5 shadow-xl shadow-cyan-500/20">
                {persona.angles[0]?.imageUrl ? (
                  <img
                    src={persona.angles[0].imageUrl}
                    alt={persona.name}
                    className="h-full w-full rounded-[14px] object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-[#09090B]">
                    <User className="h-8 w-8 text-cyan-400" />
                  </div>
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-black shadow-md">
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-400">
                  {language === 'es' ? 'PERFIL DE IDENTIDAD ACTIVO' : 'ACTIVE IDENTITY PERSONA'}
                </span>
                <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                  {progressPercent}% {language === 'es' ? 'CALIBRADO' : 'CALIBRATED'}
                </span>
              </div>
              <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                {persona.name}
              </h2>
              <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                {language === 'es'
                  ? 'Entrenamiento multi-ángulo de rostro y rasgos corporales para inyección sin alucinaciones.'
                  : 'Multi-angle face & body training profile for 100% identity lock & zero-hallucination prompt injection.'}
              </p>
            </div>
          </div>

          {/* Quick Stats Banner */}
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <div className="rounded-2xl border border-[#27272A] bg-[#09090B]/80 px-4 py-3">
              <span className="text-[10px] font-bold text-zinc-500 uppercase block">
                {language === 'es' ? 'Ángulos Aprobados' : 'Approved Angles'}
              </span>
              <span className="text-base font-bold text-cyan-400">
                {completedCount} / {persona.angles.length}
              </span>
            </div>

            <div className="rounded-2xl border border-[#27272A] bg-[#09090B]/80 px-4 py-3">
              <span className="text-[10px] font-bold text-zinc-500 uppercase block">
                {language === 'es' ? 'Bloqueo Facial' : 'Identity Lock'}
              </span>
              <span className="text-base font-bold text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="h-4 w-4" /> 100% ACTIVO
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="h-2 w-full rounded-full bg-[#09090B] overflow-hidden border border-[#27272A]">
            <div
              className="h-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] transition-all duration-500 shadow-[0_0_15px_#06B6D4]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#27272A] pb-3">
        <button
          onClick={() => setActiveTab('angles')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === 'angles'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-zinc-400 hover:bg-[#16161D] hover:text-white'
          }`}
        >
          <Camera className="h-4 w-4" />
          {language === 'es' ? '1. Galería Multi-Ángulo' : '1. Multi-Angle Gallery'}
        </button>
        <button
          onClick={() => setActiveTab('biometrics')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === 'biometrics'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-zinc-400 hover:bg-[#16161D] hover:text-white'
          }`}
        >
          <Sliders className="h-4 w-4" />
          {language === 'es' ? '2. Biometría y Rasgos' : '2. Biometrics & Traits'}
        </button>
        <button
          onClick={() => setActiveTab('preview')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === 'preview'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-zinc-400 hover:bg-[#16161D] hover:text-white'
          }`}
        >
          <Eye className="h-4 w-4" />
          {language === 'es' ? '3. Directiva de Prompt Lock' : '3. Prompt Lock Directive'}
        </button>
      </div>

      {/* Tab 1: Multi-Angle Training */}
      {activeTab === 'angles' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: 5 Angle Selection Strip (5 Cols) */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            <h3 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase mb-1">
              {language === 'es' ? 'SELECCIONAR VISTA CANÓNICA' : 'SELECT CANONICAL ANGLE'}
            </h3>

            {persona.angles.map((angle, idx) => {
              const isSelected = selectedAngleId === angle.id;
              const hasImage = !!angle.imageUrl;

              return (
                <div
                  key={angle.id}
                  onClick={() => setSelectedAngleId(angle.id)}
                  className={`card-glow flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-3.5 transition-all ${
                    isSelected
                      ? 'border-cyan-500/50 bg-[#1E1E28] shadow-[0_0_20px_rgba(6,182,212,0.15)]'
                      : 'border-[#27272A] bg-[#16161D] hover:bg-[#1C1C24]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-[#09090B] border border-[#27272A]">
                      {hasImage ? (
                        <img src={angle.imageUrl} alt={angle.label} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-zinc-600">
                          <Camera className="h-5 w-5" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-xs font-bold text-zinc-200">
                          {angle.label}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-zinc-500">
                        {angle.isOriginal
                          ? (language === 'es' ? 'Ancla Original (Tu Foto)' : 'Original Anchor')
                          : (language === 'es' ? 'Ángulo de Calibración' : 'Calibration Angle')}
                      </span>
                    </div>
                  </div>

                  <div>
                    {hasImage ? (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="rounded-full bg-zinc-800 px-2 py-1 font-mono text-[9px] font-bold text-zinc-400 uppercase">
                        {language === 'es' ? 'Pendiente' : 'Empty'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Active Angle Editor (7 Cols) */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="card-glow rounded-3xl bg-[#16161D] p-6 border border-[#27272A]">
              <div className="flex items-center justify-between border-b border-[#27272A] pb-4 mb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-cyan-400 uppercase">
                    {language === 'es' ? 'ENTRENAMIENTO DE ÁNGULO' : 'ANGLE TRAINING STUDIO'}
                  </span>
                  <h4 className="text-lg font-bold text-white mt-0.5">
                    {selectedAngle.label}
                  </h4>
                </div>

                <span className="rounded-full bg-cyan-500/10 px-3 py-1 font-mono text-xs font-bold text-cyan-400">
                  {selectedAngle.type.toUpperCase()}
                </span>
              </div>

              {/* Image Preview / Upload Canvas */}
              <div className="relative h-80 w-full overflow-hidden rounded-2xl bg-[#09090B] border border-[#27272A] flex items-center justify-center">
                {selectedAngle.imageUrl ? (
                  <img
                    src={selectedAngle.imageUrl}
                    alt={selectedAngle.label}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 p-6 text-center text-zinc-500">
                    <Camera className="h-10 w-10 text-zinc-600" />
                    <div>
                      <p className="text-sm font-semibold text-zinc-300">
                        {language === 'es'
                          ? 'Aún no cargaste una foto para este ángulo'
                          : 'No photograph loaded for this angle yet'}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {language === 'es'
                          ? 'Podés subir tu foto real o pedirle a la IA que genere este ángulo derivado.'
                          : 'You can upload your real photo or have AI synthesize this derived angle.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadAnchor}
                  className="hidden"
                />

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 rounded-xl bg-[#09090B] border border-[#27272A] px-4 py-2.5 text-xs font-bold text-zinc-200 hover:bg-[#1E1E28] hover:text-white transition-all"
                >
                  <Upload className="h-4 w-4 text-cyan-400" />
                  {language === 'es' ? 'Subir Foto para este Ángulo' : 'Upload Photo for this Angle'}
                </button>

                {!selectedAngle.isOriginal && (
                  <button
                    onClick={() => handleGenerateDerivedAngle(selectedAngle.id)}
                    disabled={isGeneratingAngle}
                    className="btn-premium flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-lg disabled:opacity-50"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      <Sparkles className={`h-4 w-4 ${isGeneratingAngle ? 'animate-spin' : ''}`} />
                      {isGeneratingAngle
                        ? (language === 'es' ? 'Generando Ángulo...' : 'Generating Angle...')
                        : (language === 'es' ? 'Sintetizar con IA desde Frontal' : 'Synthesize from Frontal with AI')}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Explanatory Tip */}
            <div className="flex items-start gap-3 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-xs text-cyan-200">
              <Info className="h-5 w-5 flex-shrink-0 text-cyan-400 mt-0.5" />
              <p>
                {language === 'es'
                  ? 'Para máxima fidelidad (100% idéntico a vos), cargá al menos tu Foto Frontal y 1 foto de 3/4. Cuando generes cualquier prompt desde la app, se inyectará tu firma biométrica completa.'
                  : 'For maximum likeness (100% identical to you), upload at least your Frontal Photo and 1 3/4 angle photo. The app will inject your full biometric signature into any generated prompt.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Biometrics Configuration */}
      {activeTab === 'biometrics' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="card-glow rounded-3xl bg-[#16161D] p-6 border border-[#27272A]">
            <h4 className="font-mono text-xs font-bold text-cyan-400 uppercase mb-4">
              {language === 'es' ? 'RASGOS FACIALES Y ESTRUCTURA ÓSEA' : 'FACIAL TRAITS & BONE STRUCTURE'}
            </h4>

            <div className="flex flex-col gap-4">
              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                  {language === 'es' ? 'Nombre del Perfil' : 'Persona Name'}
                </label>
                <input
                  type="text"
                  value={persona.name}
                  onChange={(e) => {
                    const updated = { ...persona, name: e.target.value };
                    onUpdatePersona(updated);
                    saveActivePersona(updated);
                  }}
                  className="w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-zinc-200 outline-none focus:border-cyan-500/50"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                  {language === 'es' ? 'Estructura Facial & Mandíbula' : 'Facial Structure & Jawline'}
                </label>
                <textarea
                  rows={3}
                  value={persona.facialFeatures}
                  onChange={(e) => {
                    const updated = { ...persona, facialFeatures: e.target.value };
                    onUpdatePersona(updated);
                    saveActivePersona(updated);
                  }}
                  className="w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-zinc-200 outline-none focus:border-cyan-500/50"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                  {language === 'es' ? 'Ojos y Mirada' : 'Eye Color & Shape'}
                </label>
                <input
                  type="text"
                  value={persona.eyeColor}
                  onChange={(e) => {
                    const updated = { ...persona, eyeColor: e.target.value };
                    onUpdatePersona(updated);
                    saveActivePersona(updated);
                  }}
                  className="w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-zinc-200 outline-none focus:border-cyan-500/50"
                />
              </div>
            </div>
          </div>

          <div className="card-glow rounded-3xl bg-[#16161D] p-6 border border-[#27272A]">
            <h4 className="font-mono text-xs font-bold text-cyan-400 uppercase mb-4">
              {language === 'es' ? 'CABELLO, PIEL Y COMPLEXIÓN' : 'HAIR, SKIN & BODY BUILD'}
            </h4>

            <div className="flex flex-col gap-4">
              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                  {language === 'es' ? 'Estilo de Cabello' : 'Hair Style & Volume'}
                </label>
                <input
                  type="text"
                  value={persona.hairStyle}
                  onChange={(e) => {
                    const updated = { ...persona, hairStyle: e.target.value };
                    onUpdatePersona(updated);
                    saveActivePersona(updated);
                  }}
                  className="w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-zinc-200 outline-none focus:border-cyan-500/50"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                  {language === 'es' ? 'Tono y Textura de Piel' : 'Skin Tone & Texture'}
                </label>
                <input
                  type="text"
                  value={persona.skinTone}
                  onChange={(e) => {
                    const updated = { ...persona, skinTone: e.target.value };
                    onUpdatePersona(updated);
                    saveActivePersona(updated);
                  }}
                  className="w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 text-xs text-zinc-200 outline-none focus:border-cyan-500/50"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                  {language === 'es' ? 'Complexión y Proporciones Corporales' : 'Body Build & Proportions'}
                </label>
                <textarea
                  rows={3}
                  value={persona.bodyBuild}
                  onChange={(e) => {
                    const updated = { ...persona, bodyBuild: e.target.value };
                    onUpdatePersona(updated);
                    saveActivePersona(updated);
                  }}
                  className="w-full rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-zinc-200 outline-none focus:border-cyan-500/50"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Generated Lock Directive Preview */}
      {activeTab === 'preview' && (
        <div className="card-glow rounded-3xl bg-[#16161D] p-6 border border-[#27272A]">
          <div className="flex items-center justify-between border-b border-[#27272A] pb-4 mb-4">
            <span className="font-mono text-xs font-bold text-cyan-400 uppercase">
              {language === 'es' ? 'DIRECTIVA DE BLOQUEO DE IDENTIDAD 100%' : '100% IDENTITY LOCK DIRECTIVE'}
            </span>
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 font-mono text-xs font-bold text-emerald-400">
              INYECCIÓN AUTOMÁTICA
            </span>
          </div>

          <div className="rounded-2xl bg-[#09090B] p-5 border border-[#27272A]">
            <p className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-cyan-300">
              {buildIdentityLockDirective(persona)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
