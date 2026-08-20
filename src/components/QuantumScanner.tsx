import React, { useEffect, useState } from 'react';
import { Sparkles, Scan, Cpu, Layers, Eye } from 'lucide-react';

interface QuantumScannerProps {
  language: 'en' | 'es';
}

const STAGES = {
  es: [
    { text: 'Iniciando escaneo cuántico y óptico...', icon: Scan },
    { text: 'Deconstruyendo sujeto, anatomía y microtexturas...', icon: Eye },
    { text: 'Calculando iluminación Rembrandt y atmósfera volumétrica...', icon: Layers },
    { text: 'Extrayendo óptica, lente y estilo cinematográfico...', icon: Cpu },
    { text: 'Sintetizando Prompt Universal en 5 dimensiones...', icon: Sparkles },
  ],
  en: [
    { text: 'Initiating quantum optical scan...', icon: Scan },
    { text: 'Deconstructing subject, anatomy and micro-textures...', icon: Eye },
    { text: 'Computing Rembrandt lighting & volumetric ambiance...', icon: Layers },
    { text: 'Extracting camera optics & cinematic style...', icon: Cpu },
    { text: 'Synthesizing 5-Dimensional Universal Prompt...', icon: Sparkles },
  ],
};

export function QuantumScanner({ language }: QuantumScannerProps) {
  const [currentStage, setCurrentStage] = useState(0);
  const [progress, setProgress] = useState(0);

  const stageList = STAGES[language] || STAGES.en;

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 98) return 98;
        return prev + 2;
      });
    }, 45);

    const stageInterval = setInterval(() => {
      setCurrentStage((prev) => (prev < stageList.length - 1 ? prev + 1 : prev));
    }, 480);

    return () => {
      clearInterval(interval);
      clearInterval(stageInterval);
    };
  }, [stageList.length]);

  const CurrentIcon = stageList[currentStage]?.icon || Sparkles;

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-black/80 backdrop-blur-md">
      {/* Scanning laser effect */}
      <div className="absolute inset-0 scan-grid opacity-30" />
      <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_20px_#06B6D4] animate-scan-line" />

      {/* Center Holographic Ring */}
      <div className="relative mb-6 flex items-center justify-center">
        <div className="h-24 w-24 rounded-full border border-cyan-500/20 animate-ping" />
        <div className="absolute h-20 w-20 rounded-full border-2 border-dashed border-cyan-400/40 animate-spin-slow" />
        <div className="absolute h-14 w-14 rounded-full bg-gradient-to-br from-[#2563EB]/20 to-[#06B6D4]/30 backdrop-blur-md flex items-center justify-center border border-cyan-500/40 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
          <CurrentIcon className="h-6 w-6 text-cyan-300 animate-pulse" />
        </div>
      </div>

      {/* Stage Text */}
      <div className="z-10 text-center px-6 max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="font-mono text-xs font-bold tracking-widest text-cyan-400 uppercase">
            {language === 'es' ? 'ESCÁNER CUÁNTICO ACTIVO' : 'QUANTUM SCANNER ACTIVE'}
          </span>
        </div>
        <p className="font-mono text-xs text-zinc-300 min-h-[36px] flex items-center justify-center">
          {stageList[currentStage]?.text}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mt-6 w-64">
        <div className="flex justify-between font-mono text-[10px] text-zinc-400 mb-1.5">
          <span>{language === 'es' ? 'ANALIZANDO' : 'ANALYZING'}</span>
          <span className="text-cyan-400 font-bold">{progress}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#16161D] overflow-hidden border border-[#27272A]">
          <div
            className="h-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] transition-all duration-100 ease-out shadow-[0_0_10px_#06B6D4]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
