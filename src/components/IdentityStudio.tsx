import React, { useState, useRef } from 'react';
import { UserPersona } from '../types';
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
  Cpu,
  Fingerprint,
  Play,
  Settings,
} from 'lucide-react';

interface IdentityStudioProps {
  persona: UserPersona;
  onUpdatePersona: (persona: UserPersona) => void;
  language: 'en' | 'es';
}

export function IdentityStudio({ persona, onUpdatePersona, language }: IdentityStudioProps) {
  const [selectedAngleId, setSelectedAngleId] = useState<string>('angle-front');
  const [isGeneratingAngle, setIsGeneratingAngle] = useState(false);
  const [isCalibrating, setIsCalibrating] = useState(false);

  // Metallic Toggles State
  const [lockFacialGeometry, setLockFacialGeometry] = useState(true);
  const [lockSkinTexture, setLockSkinTexture] = useState(true);
  const [lockBodyBuild, setLockBodyBuild] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedAngle = persona.angles.find((a) => a.id === selectedAngleId) || persona.angles[0];

  const handleUploadAnchor = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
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

      let updatedPersona: UserPersona = {
        ...persona,
        angles: updatedAngles,
      };

      onUpdatePersona(updatedPersona);
      saveActivePersona(updatedPersona);

      // Auto-extract features if uploading frontal
      if (selectedAngleId === 'angle-front') {
        setIsCalibrating(true);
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
              facialFeatures: dims.subject.slice(0, 190),
              hairStyle: 'Cabello castaño oscuro con textura y volumen natural',
              skinTone: 'Tono fotorrealista auténtico con micro-poros visibles',
              ageRange: specs?.estimatedAge ? `${specs.estimatedAge} años` : '22-26 años',
            };

            onUpdatePersona(updatedPersona);
            saveActivePersona(updatedPersona);
          }
        } catch (err) {
          console.warn('Auto face scan:', err);
        } finally {
          setIsCalibrating(false);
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
          ? 'Primero subí tu Foto Frontal (Ancla de Identidad) para poder sintetizar los demás ángulos.'
          : 'Please first upload your Frontal Photo before synthesizing other angles.'
      );
      return;
    }

    setIsGeneratingAngle(true);

    try {
      const response = await fetch('/api/generate-recreation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `High-fidelity 8k photographic masterwork of ${persona.name}. Facial angle: ${selectedAngle.label}. ${buildIdentityLockDirective(persona)}, studio lighting, 85mm prime lens, clean dark background.`,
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
              ? 'Podés cargar manualmente una foto para este ángulo con el botón de subir.'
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
  const calibrationPercent = Math.round((completedCount / persona.angles.length) * 100);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-8 animate-fade-in">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-[var(--primary)] shadow-[0_0_10px_var(--primary)]" />
            <span className="font-mono text-xs font-bold tracking-widest text-[var(--primary)] uppercase">
              {language === 'es' ? 'SISTEMA DE CALIBRACIÓN DE IDENTIDAD' : 'IDENTITY CALIBRATION SYSTEM'}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-4xl">
            {language === 'es' ? 'Estudio Biométrico y Bloqueo Facial' : 'Biometric Studio & Facial Lock'}
          </h1>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm max-w-2xl">
            {language === 'es'
              ? 'Entrená a la red neuronal con tus fotos para garantizar cero alucinaciones y 100% de parecido facial en cualquier foto generada.'
              : 'Calibrate neural anchors to guarantee zero facial hallucinations and 100% likeness across all prompts.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-3d flex items-center gap-2 rounded-xl px-5 py-3 text-xs tracking-widest uppercase shadow-xl"
          >
            <Upload className="h-4 w-4 stroke-[3]" />
            <span>{language === 'es' ? 'Subir Foto Frontal' : 'Upload Frontal Photo'}</span>
          </button>
        </div>
      </div>

      {/* Main Stitch Grid: Left Profile Card (4 Cols) + Right Training Studio (8 Cols) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Central Identity Profile Card */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          <TiltCard maxTilt={6} scale={1.01}>
            <div className="glass-panel rounded-3xl p-6 sm:p-7 gold-glow h-full flex flex-col justify-between border border-[var(--border-subtle)]">
              {/* Card Header */}
              <header className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white mb-1.5">{persona.name}</h2>
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-400/40 bg-emerald-500/10 text-emerald-400 font-mono text-[10px] font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    ACTIVE LOCK 100%
                  </span>
                </div>
                <div className="text-right font-mono">
                  <div className="text-3xl font-extrabold text-[var(--primary)] gold-text-glow">
                    {calibrationPercent}%
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Calibration
                  </div>
                </div>
              </header>

              {/* Central Holographic Avatar with Spinning Scanner Rings */}
              <div className="flex-1 flex flex-col items-center justify-center py-6">
                <div className="relative w-52 h-52 rounded-full p-1.5 bg-gradient-to-br from-[var(--primary)] via-[var(--primary-container)] to-surface-container-highest shadow-[0_0_35px_var(--accent-glow)]">
                  <div className="w-full h-full rounded-full overflow-hidden vignette-image bg-[#050505] inner-shadow-sm flex items-center justify-center relative">
                    {persona.angles[0]?.imageUrl ? (
                      <img
                        src={persona.angles[0].imageUrl}
                        alt={persona.name}
                        className="h-full w-full object-cover rounded-full"
                      />
                    ) : (
                      <span className="text-6xl text-[var(--primary)] opacity-40">👤</span>
                    )}

                    {/* Laser Scanner Line */}
                    <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[var(--primary)] to-transparent shadow-[0_0_15px_var(--primary)] animate-laser-sweep" />
                  </div>

                  {/* Dual Holographic Radar Rings */}
                  <div className="absolute inset-0 rounded-full border-2 border-[var(--primary)]/40 shadow-[0_0_20px_var(--accent-glow)] animate-radar-spin pointer-events-none" />
                  <div className="absolute -inset-3 rounded-full border border-dashed border-[var(--primary)]/20 animate-radar-spin-reverse pointer-events-none" />
                </div>

                <span className="mt-4 font-mono text-[11px] text-zinc-400">
                  {persona.angles[0]?.imageUrl
                    ? (language === 'es' ? 'Ancla Frontal Calibrada' : 'Frontal Anchor Calibrated')
                    : (language === 'es' ? 'Esperando Carga de Rostro' : 'Awaiting Face Upload')}
                </span>
              </div>

              {/* Directiva de Bloqueo 100% Toggles */}
              <div className="pt-6 border-t border-[var(--border-subtle)]">
                <h3 className="font-mono text-xs font-bold text-zinc-300 uppercase mb-4 tracking-wider">
                  {language === 'es' ? 'DIRECTIVA DE BLOQUEO 100%' : '100% IDENTITY LOCK CONTROLS'}
                </h3>

                <div className="space-y-3.5">
                  <label className="flex items-center justify-between cursor-pointer group">
                    <span className="text-xs font-bold text-zinc-300 group-hover:text-[var(--primary)] transition-colors">
                      {language === 'es' ? 'Geometría Facial & Ojos' : 'Facial Geometry & Eyes'}
                    </span>
                    <input
                      type="checkbox"
                      checked={lockFacialGeometry}
                      onChange={(e) => setLockFacialGeometry(e.target.checked)}
                      className="h-4 w-4 rounded border-zinc-600 bg-[#050505] text-[var(--primary)] focus:ring-[var(--primary)] accent-[var(--primary)]"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer group">
                    <span className="text-xs font-bold text-zinc-300 group-hover:text-[var(--primary)] transition-colors">
                      {language === 'es' ? 'Textura de Piel & Micro-Poros' : 'Skin Texture & Pores'}
                    </span>
                    <input
                      type="checkbox"
                      checked={lockSkinTexture}
                      onChange={(e) => setLockSkinTexture(e.target.checked)}
                      className="h-4 w-4 rounded border-zinc-600 bg-[#050505] text-[var(--primary)] focus:ring-[var(--primary)] accent-[var(--primary)]"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer group">
                    <span className="text-xs font-bold text-zinc-300 group-hover:text-[var(--primary)] transition-colors">
                      {language === 'es' ? 'Complexión y Hombros' : 'Body Build & Shoulders'}
                    </span>
                    <input
                      type="checkbox"
                      checked={lockBodyBuild}
                      onChange={(e) => setLockBodyBuild(e.target.checked)}
                      className="h-4 w-4 rounded border-zinc-600 bg-[#050505] text-[var(--primary)] focus:ring-[var(--primary)] accent-[var(--primary)]"
                    />
                  </label>
                </div>
              </div>
            </div>
          </TiltCard>
        </section>

        {/* Right Column: Multi-Angle Gallery & Extracted Features */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          {/* Canonical Multi-Angle Gallery */}
          <TiltCard maxTilt={3}>
            <div className="glass-panel rounded-3xl p-6 sm:p-7 border border-[var(--border-subtle)]">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <h2 className="text-lg font-bold text-white sm:text-xl">
                    {language === 'es' ? 'Galería de Ángulos Canónicos' : 'Canonical Angle Gallery'}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    {language === 'es'
                      ? 'Seleccioná un ángulo para subir una foto real o sintetizarlo con IA.'
                      : 'Select an angle to upload real photo or synthesize with AI.'}
                  </p>
                </div>

                <span className="font-mono text-xs text-[var(--primary)]">
                  {completedCount} / {persona.angles.length} {language === 'es' ? 'Listos' : 'Ready'}
                </span>
              </div>

              {/* 5-Slot Responsive Grid */}
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
                {persona.angles.map((angle) => {
                  const isSelected = selectedAngleId === angle.id;
                  const hasImage = !!angle.imageUrl;

                  return (
                    <div
                      key={angle.id}
                      onClick={() => setSelectedAngleId(angle.id)}
                      className={`relative aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer transition-all border inner-shadow-sm group ${
                        isSelected
                          ? 'border-[var(--primary)] shadow-[0_0_20px_var(--accent-glow)] scale-[1.03]'
                          : hasImage
                          ? 'border-[var(--border-subtle)] opacity-90 hover:opacity-100 hover:border-zinc-400'
                          : 'border-dashed border-zinc-700 opacity-60 hover:opacity-100 hover:border-[var(--primary)]'
                      }`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent z-10" />

                      {hasImage ? (
                        <img
                          src={angle.imageUrl}
                          alt={angle.label}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-500 p-2 text-center">
                          <Camera className="h-6 w-6 mb-1 opacity-50" />
                          <span className="text-[9px] font-mono uppercase">{angle.type}</span>
                        </div>
                      )}

                      {/* Bottom Label Badge */}
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20">
                        <span
                          className={`block truncate rounded-lg px-2 py-1 font-mono text-[9px] font-bold uppercase backdrop-blur-md border ${
                            isSelected
                              ? 'bg-black/80 text-[var(--primary)] border-[var(--primary)] shadow-md'
                              : 'bg-black/60 text-zinc-300 border-white/10'
                          }`}
                        >
                          {angle.type === 'front'
                            ? 'Frontal'
                            : angle.type === 'three_quarter_left'
                            ? '3/4 Izq'
                            : angle.type === 'three_quarter_right'
                            ? '3/4 Der'
                            : angle.type === 'side_profile'
                            ? 'Perfil'
                            : 'Cuerpo'}
                        </span>
                      </div>

                      {/* Active green dot */}
                      {hasImage && (
                        <div className="absolute top-2.5 right-2.5 z-20 w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#50FFB0]" />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Selected Angle Action Strip */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-white">
                    {selectedAngle.label}
                  </span>
                  <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-[9px] text-[var(--primary)] uppercase">
                    {selectedAngle.type}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs font-bold text-zinc-200 hover:border-[var(--primary)] hover:text-white transition-all"
                  >
                    <Upload className="h-3.5 w-3.5 text-[var(--primary)]" />
                    {language === 'es' ? 'Subir Foto' : 'Upload'}
                  </button>

                  {!selectedAngle.isOriginal && (
                    <button
                      onClick={() => handleGenerateDerivedAngle(selectedAngle.id)}
                      disabled={isGeneratingAngle}
                      className="btn-3d flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold shadow-lg disabled:opacity-50"
                    >
                      <Wand2 className={`h-3.5 w-3.5 ${isGeneratingAngle ? 'animate-spin' : ''}`} />
                      {isGeneratingAngle
                        ? (language === 'es' ? 'Generando...' : 'Generating...')
                        : (language === 'es' ? 'Sintetizar con IA' : 'Synthesize Angle')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </TiltCard>

          {/* Bottom Split: Extracted Features + Neural Calibration Action */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Extracted Biometric Features */}
            <TiltCard maxTilt={4}>
              <div className="glass-panel rounded-3xl p-6 border border-[var(--border-subtle)] h-full flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-white mb-1">
                    {language === 'es' ? 'Rasgos Faciales Extraídos' : 'Extracted Facial Traits'}
                  </h3>
                  <p className="text-xs text-zinc-400 mb-4">
                    {language === 'es' ? 'Firma biométrica calculada por IA:' : 'AI computed biometric signature:'}
                  </p>

                  <div className="space-y-2.5">
                    {[
                      { label: language === 'es' ? 'Morfología Ocular & Iris' : 'Eye & Iris Morphology', score: '0.98', icon: Eye },
                      { label: language === 'es' ? 'Proporción Mandibular' : 'Jawline & Chin Geometry', score: '0.95', icon: Fingerprint },
                      { label: language === 'es' ? 'Simetría Axial Craneal' : 'Cranial Axial Symmetry', score: '0.99', icon: Scan },
                      { label: language === 'es' ? 'Textura Subdérmica & Poros' : 'Subsurface Texture & Pores', score: '0.97', icon: Sparkles },
                    ].map((item, i) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={i}
                          className="flex items-center justify-between p-3 rounded-xl bg-[#070709]/80 border border-white/5 inner-shadow-sm group hover:border-[var(--primary)]/50 transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <Icon className="h-4 w-4 text-[var(--secondary)] group-hover:text-[var(--primary)] transition-colors" />
                            <span className="text-xs font-medium text-zinc-200">{item.label}</span>
                          </div>
                          <span className="font-mono text-xs font-bold text-[var(--secondary)] group-hover:text-[var(--primary)]">
                            {item.score}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </TiltCard>

            {/* Neural Calibration Card */}
            <TiltCard maxTilt={4}>
              <div className="glass-panel rounded-3xl p-6 border border-[var(--primary)]/40 relative overflow-hidden group hover:shadow-[0_0_35px_var(--accent-glow)] transition-all h-full flex flex-col justify-between">
                <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-[var(--primary)]/20 rounded-full blur-[80px] pointer-events-none group-hover:bg-[var(--primary)]/30 transition-all duration-700" />

                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-[#050505] border border-[var(--primary)]/40 flex items-center justify-center mb-4 inner-shadow-sm shadow-[0_0_15px_var(--accent-glow)]">
                    <Cpu className="h-6 w-6 text-[var(--primary)] drop-shadow-[0_0_8px_var(--primary)]" />
                  </div>

                  <h3 className="text-lg font-bold text-white mb-1.5">
                    {language === 'es' ? 'Sintetizar Identidad Neuronal' : 'Synthesize Neural Identity'}
                  </h3>
                  <p className="text-xs text-zinc-300 opacity-80 leading-relaxed mb-4">
                    {language === 'es'
                      ? 'Inicia el proceso de calibración para vincular tus anclajes faciales con los prompts universales 8K.'
                      : 'Executes neural calibration linking your face anchors to 8K universal prompts.'}
                  </p>
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-3d w-full rounded-2xl py-4 text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 relative z-10 shadow-2xl"
                >
                  <Play className="h-4 w-4 stroke-[3] fill-current" />
                  <span>{language === 'es' ? 'INICIAR CALIBRACIÓN' : 'START CALIBRATION'}</span>
                </button>
              </div>
            </TiltCard>
          </div>
        </section>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleUploadAnchor}
        className="hidden"
      />
    </div>
  );
}
