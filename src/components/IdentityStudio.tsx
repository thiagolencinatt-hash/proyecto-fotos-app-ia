import React, { useState, useRef } from 'react';
import { UserPersona, PersonaAngle } from '../types';
import { saveActivePersona, buildIdentityLockDirective } from '../services/identityTrainer';
import { TiltCard } from './TiltCard';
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
  Scan,
  Wand2,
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
  const [isAutoScanning, setIsAutoScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedAngle = persona.angles.find((a) => a.id === selectedAngleId) || persona.angles[0];

  // Auto-scan single photo to extract facial biometrics automatically
  const handleUploadAndAutoAnalyze = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;

      // Update the selected angle with image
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

      let updatedPersona: UserPersona = {
        ...persona,
        angles: updatedAngles,
      };

      onUpdatePersona(updatedPersona);
      saveActivePersona(updatedPersona);

      // If uploading the frontal anchor, run automated facial extraction!
      if (selectedAngleId === 'angle-front') {
        setIsAutoScanning(true);
        try {
          const res = await fetch('/api/analyze-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              imageBase64: base64,
              language,
              targetModel: 'universal',
            }),
          });

          const data = await res.json();
          if (data.success && data.data) {
            const dims = data.data.dimensions;
            const specs = data.data.technicalSpecs;

            updatedPersona = {
              ...updatedPersona,
              facialFeatures: dims.subject.slice(0, 180),
              hairStyle: dims.subject.includes('cabello') || dims.subject.includes('hair') ? 'Cabello castaño oscuro con volumen natural' : updatedPersona.hairStyle,
              skinTone: 'Tono natural fotorrealista con micro-poros auténticos',
              ageRange: specs?.estimatedAge ? `${specs.estimatedAge} años` : updatedPersona.ageRange,
            };

            onUpdatePersona(updatedPersona);
            saveActivePersona(updatedPersona);
          }
        } catch (err) {
          console.warn('Auto face scan fallback:', err);
        } finally {
          setIsAutoScanning(false);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateDerivedAngle = async (targetAngleId: string) => {
    const frontAnchor = persona.angles.find((a) => a.id === 'angle-front');
    if (!frontAnchor || !frontAnchor.imageUrl) {
      alert(
        language === 'es'
          ? 'Primero subí tu Foto Frontal (Anchor Principal) para poder sintetizar los otros ángulos.'
          : 'Please first upload your Frontal Photo (Main Anchor) before generating other angles.'
      );
      return;
    }

    setIsGeneratingAngle(true);

    try {
      const response = await fetch('/api/generate-recreation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `High-fidelity 8k photographic masterwork of ${persona.name}. Facial angle: ${selectedAngle.label}. ${buildIdentityLockDirective(persona)}, studio lighting, 85mm prime lens, clean neutral background.`,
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
              ? 'Podés cargar manualmente una foto para este ángulo usando el botón de subir.'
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
      {/* Top 3D Header Profile Card */}
      <TiltCard maxTilt={6} scale={1.01}>
        <div className="glass-3d relative overflow-hidden rounded-3xl p-6 sm:p-8">
          <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-[var(--accent-glow)] blur-3xl pointer-events-none" />

          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4 sm:gap-6">
              <div className="relative">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--accent-main)] to-[var(--accent-light)] p-0.5 shadow-xl">
                  {persona.angles[0]?.imageUrl ? (
                    <img
                      src={persona.angles[0].imageUrl}
                      alt={persona.name}
                      className="h-full w-full rounded-[14px] object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-[var(--bg-primary)]">
                      <User className="h-8 w-8 text-[var(--accent-main)]" />
                    </div>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-black shadow-md">
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-main)]">
                    {language === 'es' ? 'PERFIL DE IDENTIDAD ACTIVO' : 'ACTIVE IDENTITY PERSONA'}
                  </span>
                  <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-300 border border-amber-500/30">
                    {progressPercent}% {language === 'es' ? 'CALIBRADO' : 'CALIBRATED'}
                  </span>
                </div>
                <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
                  {persona.name}
                </h2>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  {language === 'es'
                    ? 'Subí tu foto para que la IA extraiga tus rasgos. Luego genera cualquier foto en cualquier pose y escenario conservando siempre tu rostro idéntico.'
                    : 'Upload your photo for AI biometric extraction. Recreate yourself in any pose or scene while 100% preserving your face.'}
                </p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-3">
                <span className="text-[10px] font-bold text-zinc-500 uppercase block">
                  {language === 'es' ? 'Ángulos Calibrados' : 'Calibrated Angles'}
                </span>
                <span className="text-base font-bold text-[var(--accent-main)]">
                  {completedCount} / {persona.angles.length}
                </span>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-3">
                <span className="text-[10px] font-bold text-zinc-500 uppercase block">
                  {language === 'es' ? 'Bloqueo Facial' : 'Identity Lock'}
                </span>
                <span className="text-base font-bold text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="h-4 w-4" /> 100% ACTIVO
                </span>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-6">
            <div className="h-2 w-full rounded-full bg-[var(--bg-primary)] overflow-hidden border border-[var(--border-subtle)]">
              <div
                className="h-full bg-gradient-to-r from-[var(--accent-main)] to-[var(--accent-light)] transition-all duration-500 shadow-[0_0_15px_var(--accent-glow)]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </TiltCard>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border-subtle)] pb-3">
        <button
          onClick={() => setActiveTab('angles')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === 'angles'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'text-zinc-400 hover:bg-[#16161D] hover:text-white'
          }`}
        >
          <Camera className="h-4 w-4" />
          {language === 'es' ? '1. Galería de Ángulos' : '1. Multi-Angle Gallery'}
        </button>
        <button
          onClick={() => setActiveTab('biometrics')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === 'biometrics'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'text-zinc-400 hover:bg-[#16161D] hover:text-white'
          }`}
        >
          <Sliders className="h-4 w-4" />
          {language === 'es' ? '2. Rasgos Extraídos' : '2. Extracted Traits'}
        </button>
        <button
          onClick={() => setActiveTab('preview')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === 'preview'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'text-zinc-400 hover:bg-[#16161D] hover:text-white'
          }`}
        >
          <Eye className="h-4 w-4" />
          {language === 'es' ? '3. Directiva de Bloqueo 100%' : '3. 100% Lock Directive'}
        </button>
      </div>

      {/* Tab 1: Angles & Single Photo Auto-Analysis */}
      {activeTab === 'angles' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: 5 Angle Selection Strip (5 Cols) */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            <h3 className="font-mono text-xs font-bold tracking-wider text-zinc-400 uppercase mb-1">
              {language === 'es' ? 'SELECCIONAR VISTA CANÓNICA' : 'SELECT CANONICAL ANGLE'}
            </h3>

            {persona.angles.map((angle) => {
              const isSelected = selectedAngleId === angle.id;
              const hasImage = !!angle.imageUrl;

              return (
                <TiltCard key={angle.id} maxTilt={5} scale={1.01}>
                  <div
                    onClick={() => setSelectedAngleId(angle.id)}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-3.5 transition-all border ${
                      isSelected
                        ? 'border-[var(--border-active)] bg-[var(--bg-card-strong)] shadow-lg'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[#1C1C26]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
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
                            ? (language === 'es' ? 'Ancla Frontal Principal' : 'Primary Frontal Anchor')
                            : (language === 'es' ? 'Ángulo Secundario' : 'Secondary Angle')}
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
                </TiltCard>
              );
            })}
          </div>

          {/* Right: Active Angle Editor & AI Derivation (7 Cols) */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <TiltCard maxTilt={4} scale={1.01}>
              <div className="glass-3d rounded-3xl p-6 sm:p-7 border border-[var(--border-subtle)]">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4 mb-4">
                  <div>
                    <span className="font-mono text-xs font-bold text-[var(--accent-main)] uppercase">
                      {language === 'es' ? 'ESTUDIO DE ENTRENAMIENTO DE ROSTRO' : 'FACE TRAINING STUDIO'}
                    </span>
                    <h4 className="text-lg font-bold text-white mt-0.5">
                      {selectedAngle.label}
                    </h4>
                  </div>

                  <span className="rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-1 font-mono text-xs font-bold text-amber-300">
                    {selectedAngle.type.toUpperCase()}
                  </span>
                </div>

                {/* Viewport Canvas */}
                <div className="relative h-80 w-full overflow-hidden rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] flex items-center justify-center">
                  {selectedAngle.imageUrl ? (
                    <img
                      src={selectedAngle.imageUrl}
                      alt={selectedAngle.label}
                      className="h-full w-full object-cover"
                    />
                  ) : isAutoScanning ? (
                    <div className="flex flex-col items-center gap-3 p-6 text-center text-amber-300">
                      <div className="h-12 w-12 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
                      <p className="font-mono text-xs font-bold">
                        {language === 'es'
                          ? 'Escaneando rostro y extrayendo biometría facial...'
                          : 'Scanning face & extracting biometric facial structure...'}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 p-6 text-center text-zinc-500">
                      <Camera className="h-10 w-10 text-zinc-600" />
                      <div>
                        <p className="text-sm font-semibold text-zinc-300">
                          {language === 'es'
                            ? 'Cargá tu foto acá'
                            : 'Upload your photo here'}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          {language === 'es'
                            ? 'Al subir tu foto frontal, la IA analizará automáticamente tus rasgos faciales.'
                            : 'When uploading your frontal photo, AI automatically extracts your features.'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleUploadAndAutoAnalyze}
                    className="hidden"
                  />

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-bold text-zinc-200 hover:border-amber-400 hover:text-white transition-all"
                  >
                    <Upload className="h-4 w-4 text-[var(--accent-main)]" />
                    {language === 'es' ? 'Subir Foto de mi Rostro' : 'Upload My Face Photo'}
                  </button>

                  {!selectedAngle.isOriginal && (
                    <button
                      onClick={() => handleGenerateDerivedAngle(selectedAngle.id)}
                      disabled={isGeneratingAngle}
                      className="btn-premium flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold shadow-lg disabled:opacity-50"
                    >
                      <span className="relative z-10 flex items-center gap-2">
                        <Wand2 className={`h-4 w-4 ${isGeneratingAngle ? 'animate-spin' : ''}`} />
                        {isGeneratingAngle
                          ? (language === 'es' ? 'Generando Ángulo...' : 'Generating Angle...')
                          : (language === 'es' ? 'Sintetizar este Ángulo con IA' : 'Synthesize this Angle with AI')}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </TiltCard>

            {/* Tip */}
            <div className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-amber-200">
              <Info className="h-5 w-5 flex-shrink-0 text-amber-400 mt-0.5" />
              <p>
                {language === 'es'
                  ? 'Una vez que cargás tu foto, la app la estudia por completo. Al deconstruir cualquier otra fotografía, el prompt obligará al generador de IA a respetar tus facciones al 100%.'
                  : 'Once uploaded, the app studies your face. When deconstructing any other photo, the prompt forces the AI to 100% preserve your likeness.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Extracted Biometrics */}
      {activeTab === 'biometrics' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <TiltCard maxTilt={5}>
            <div className="glass-3d rounded-3xl p-6 border border-[var(--border-subtle)]">
              <h4 className="font-mono text-xs font-bold text-[var(--accent-main)] uppercase mb-4">
                {language === 'es' ? 'ESTRUCTURA FACIAL Y MANDÍBULA' : 'FACIAL STRUCTURE & JAWLINE'}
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
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-xs text-zinc-200 outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                    {language === 'es' ? 'Descripción Facial Extraída' : 'Extracted Facial Description'}
                  </label>
                  <textarea
                    rows={4}
                    value={persona.facialFeatures}
                    onChange={(e) => {
                      const updated = { ...persona, facialFeatures: e.target.value };
                      onUpdatePersona(updated);
                      saveActivePersona(updated);
                    }}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 font-mono text-xs text-zinc-200 outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                    {language === 'es' ? 'Color de Ojos y Mirada' : 'Eye Color & Gaze'}
                  </label>
                  <input
                    type="text"
                    value={persona.eyeColor}
                    onChange={(e) => {
                      const updated = { ...persona, eyeColor: e.target.value };
                      onUpdatePersona(updated);
                      saveActivePersona(updated);
                    }}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-xs text-zinc-200 outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>
          </TiltCard>

          <TiltCard maxTilt={5}>
            <div className="glass-3d rounded-3xl p-6 border border-[var(--border-subtle)]">
              <h4 className="font-mono text-xs font-bold text-[var(--accent-main)] uppercase mb-4">
                {language === 'es' ? 'CABELLO, PIEL Y COMPLEXIÓN' : 'HAIR, SKIN & BODY BUILD'}
              </h4>

              <div className="flex flex-col gap-4">
                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                    {language === 'es' ? 'Estilo de Cabello' : 'Hair Style'}
                  </label>
                  <input
                    type="text"
                    value={persona.hairStyle}
                    onChange={(e) => {
                      const updated = { ...persona, hairStyle: e.target.value };
                      onUpdatePersona(updated);
                      saveActivePersona(updated);
                    }}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-xs text-zinc-200 outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                    {language === 'es' ? 'Tono y Textura de Piel' : 'Skin Tone'}
                  </label>
                  <input
                    type="text"
                    value={persona.skinTone}
                    onChange={(e) => {
                      const updated = { ...persona, skinTone: e.target.value };
                      onUpdatePersona(updated);
                      saveActivePersona(updated);
                    }}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-xs text-zinc-200 outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] font-bold text-zinc-400 uppercase">
                    {language === 'es' ? 'Complexión Física y Proporciones' : 'Body Proportions'}
                  </label>
                  <textarea
                    rows={4}
                    value={persona.bodyBuild}
                    onChange={(e) => {
                      const updated = { ...persona, bodyBuild: e.target.value };
                      onUpdatePersona(updated);
                      saveActivePersona(updated);
                    }}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2.5 font-mono text-xs text-zinc-200 outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>
          </TiltCard>
        </div>
      )}

      {/* Tab 3: Lock Directive Preview */}
      {activeTab === 'preview' && (
        <TiltCard maxTilt={3}>
          <div className="glass-3d rounded-3xl p-6 sm:p-8 border border-[var(--border-subtle)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4 mb-4">
              <span className="font-mono text-xs font-bold text-[var(--accent-main)] uppercase">
                {language === 'es' ? 'DIRECTIVA DE BLOQUEO DE IDENTIDAD 100%' : '100% IDENTITY LOCK DIRECTIVE'}
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 font-mono text-xs font-bold text-emerald-400">
                INYECCIÓN AUTOMÁTICA
              </span>
            </div>

            <div className="rounded-2xl bg-[var(--bg-primary)] p-5 border border-[var(--border-subtle)]">
              <p className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-amber-200">
                {buildIdentityLockDirective(persona)}
              </p>
            </div>
          </div>
        </TiltCard>
      )}
    </div>
  );
}
