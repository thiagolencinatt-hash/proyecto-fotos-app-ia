import React, { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { DimensionCards } from './components/DimensionCards';
import { PromptOutputPanel } from './components/PromptOutputPanel';
import { SampleGalleryModal } from './components/SampleGalleryModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { RecreationModal } from './components/RecreationModal';
import { AlertModal } from './components/AlertModal';
import { IdentityStudio } from './components/IdentityStudio';
import { GenerationStudio } from './components/GenerationStudio';
import { SAMPLE_PORTRAITS } from './data/samples';
import {
  AnalysisResult,
  CustomizerSettings,
  HistoryItem,
  PromptDimensions,
  SamplePortrait,
  TargetModel,
  UserPersona,
} from './types';
import { analyzeImageWithAntigravity, buildCustomizedPrompt } from './services/antigravity';
import { getActivePersona, saveActivePersona } from './services/identityTrainer';
import {
  Sparkles,
  Zap,
  Layers,
  Cpu,
  ShieldCheck,
  Camera,
  Terminal,
  User,
  Wand2,
} from 'lucide-react';

const STORAGE_KEY_HISTORY = 'photoprompt_history_v2';
const STORAGE_KEY_LANG = 'photoprompt_lang_v2';

export default function App() {
  const [currentView, setCurrentView] = useState<'deconstructor' | 'persona' | 'generator'>('deconstructor');
  const [activePersona, setActivePersona] = useState<UserPersona>(getActivePersona());
  const [language, setLanguage] = useState<'en' | 'es'>('es');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [currentFile, setCurrentFile] = useState<File | undefined>(undefined);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [targetModel, setTargetModel] = useState<TargetModel>('universal');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isGeminiActive, setIsGeminiActive] = useState<boolean>(false);
  const [promptForGenerator, setPromptForGenerator] = useState<string>('');

  // Modals & Drawers
  const [showSamplesModal, setShowSamplesModal] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [showRecreationModal, setShowRecreationModal] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);

  // Customizer Settings
  const [settings, setSettings] = useState<CustomizerSettings>({
    aspectRatio: '16:9',
    stylizeLevel: 120,
    lightingTemp: 'neutral',
    lensFocal: '85mm',
    filmStock: 'none',
    rawMode: true,
    qualityLevel: '8k_ultra_photoreal',
    enableIdentityLock: true,
  });

  // Load preferences and initial history
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(STORAGE_KEY_LANG);
      if (savedLang === 'en' || savedLang === 'es') {
        setLanguage(savedLang);
      }

      const savedHistory = localStorage.getItem(STORAGE_KEY_HISTORY);
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }

    // Check server health
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        setIsGeminiActive(!!data.geminiConfigured);
      })
      .catch(() => {
        setIsGeminiActive(false);
      });

    // Auto-load first sample portrait for instant visual impact
    const defaultSample = SAMPLE_PORTRAITS[0];
    setImagePreview(defaultSample.imageUrl);
    if (defaultSample.presetData) {
      setAnalysis(defaultSample.presetData);
    }
  }, []);

  const saveHistoryItem = (item: HistoryItem) => {
    const updated = [item, ...history.filter((h) => h.id !== item.id)].slice(0, 30);
    setHistory(updated);
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  };

  const handleToggleLanguage = () => {
    const newLang = language === 'es' ? 'en' : 'es';
    setLanguage(newLang);
    try {
      localStorage.setItem(STORAGE_KEY_LANG, newLang);
    } catch (e) {}
  };

  const handleImageSelected = (base64OrUrl: string, file?: File) => {
    setImagePreview(base64OrUrl);
    setCurrentFile(file);
    setAnalysis(null);
  };

  const handleClearImage = () => {
    setImagePreview(null);
    setCurrentFile(undefined);
    setAnalysis(null);
  };

  const handleGeneratePrompt = async () => {
    if (!imagePreview) {
      setShowAlertModal(true);
      return;
    }

    setIsScanning(true);

    try {
      const startTime = Date.now();
      const result = await analyzeImageWithAntigravity(currentFile || imagePreview, {
        language,
        targetModel,
      });

      const elapsed = Date.now() - startTime;
      const remainingTime = Math.max(0, 2500 - elapsed);

      setTimeout(() => {
        setIsScanning(false);
        setAnalysis(result);

        // Auto-save to history
        const finalPrompt = buildCustomizedPrompt(
          result.dimensions,
          targetModel,
          settings,
          activePersona
        );

        saveHistoryItem({
          id: `hist-${Date.now()}`,
          timestamp: Date.now(),
          thumbnail: imagePreview,
          prompt: finalPrompt,
          targetModel,
          dimensions: result.dimensions,
          aspectRatio: settings.aspectRatio,
          withIdentityLock: settings.enableIdentityLock,
        });
      }, remainingTime);
    } catch (error) {
      console.error('Analysis failed:', error);
      setIsScanning(false);
    }
  };

  const handleSelectSample = (sample: SamplePortrait) => {
    setImagePreview(sample.imageUrl);
    setCurrentFile(undefined);
    if (sample.presetData) {
      setAnalysis(sample.presetData);
    } else {
      // If user uploaded a custom sample without preset, initiate prompt generation
      setAnalysis(null);
    }
  };

  const handleDimensionChange = (key: keyof PromptDimensions, value: string) => {
    if (!analysis) return;
    const updatedDimensions = {
      ...analysis.dimensions,
      [key]: value,
    };
    setAnalysis({
      ...analysis,
      dimensions: updatedDimensions,
    });
  };

  const handleLoadHistoryItem = (item: HistoryItem) => {
    setImagePreview(item.thumbnail);
    setTargetModel(item.targetModel);
    setSettings((prev) => ({
      ...prev,
      aspectRatio: item.aspectRatio || '16:9',
      enableIdentityLock: !!item.withIdentityLock,
    }));
    if (analysis) {
      setAnalysis({
        ...analysis,
        dimensions: item.dimensions,
      });
    }
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = history.filter((h) => h.id !== id);
    setHistory(updated);
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
    } catch (e) {}
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY_HISTORY);
    } catch (e) {}
  };

  const handleOpenGeneratorWithPrompt = (promptText: string) => {
    setPromptForGenerator(promptText);
    setCurrentView('generator');
  };

  const activeMasterPrompt = analysis
    ? buildCustomizedPrompt(analysis.dimensions, targetModel, settings, activePersona)
    : '';

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] text-zinc-100 selection:bg-[#06B6D4] selection:text-black">
      {/* Top Navbar */}
      <Header
        currentView={currentView}
        onSelectView={setCurrentView}
        activePersona={activePersona}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        onOpenSamples={() => setShowSamplesModal(true)}
        onOpenHistory={() => setShowHistoryDrawer(true)}
        historyCount={history.length}
        isGeminiActive={isGeminiActive}
      />

      {/* VIEW 1: 5D DECONSTRUCTOR */}
      {currentView === 'deconstructor' && (
        <>
          {/* Hero Showcase Section */}
          <section className="hero-bg relative border-b border-[#27272A] px-4 py-10 sm:px-8 sm:py-16">
            <div className="relative z-10 mx-auto max-w-7xl">
              <div className="flex flex-col items-center text-center">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 backdrop-blur-md mb-4 animate-glow-pulse">
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-300">
                    {language === 'es'
                      ? 'MOTOR 8K · BLOQUEO FACIAL 100% · ZERO HALLUCINATION'
                      : '8K ENGINE · 100% IDENTITY LOCK · ZERO HALLUCINATION'}
                  </span>
                </div>

                {/* Headline */}
                <h1 className="max-w-4xl text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                  {language === 'es' ? (
                    <>
                      Deconstruí cualquier foto y recreala con{' '}
                      <span className="gradient-text">Tu Propio Rostro</span>
                    </>
                  ) : (
                    <>
                      Deconstruct any photo & recreate with{' '}
                      <span className="gradient-text">Your Exact Face</span>
                    </>
                  )}
                </h1>

                {/* Subtitle */}
                <p className="mt-4 max-w-2xl text-sm text-zinc-400 sm:text-base">
                  {language === 'es'
                    ? 'Subí cualquier referencia (persona a caballo, remera amarilla, etc.). Obtené un prompt 8K quirúrgico y preservá al 100% tus facciones y complexión física.'
                    : 'Upload any reference photo (person on horseback, yellow shirt, etc.). Extract surgical 8K prompts and 100% preserve your exact facial likeness & body.'}
                </p>

                {/* Quick Persona Status Pill */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => setCurrentView('persona')}
                    className="flex items-center gap-2 rounded-2xl bg-[#16161D] border border-cyan-500/40 px-4 py-2 text-xs font-bold text-cyan-300 hover:bg-[#1E1E28] transition-all shadow-lg shadow-cyan-500/10"
                  >
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span>
                      {language === 'es' ? 'Perfil Calibrado:' : 'Calibrated Persona:'}{' '}
                      <strong className="text-white">{activePersona.name}</strong>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Main Studio Content Canvas */}
          <main className="mx-auto flex-1 w-full max-w-7xl px-4 py-8 sm:px-8">
            {/* Studio Subheader */}
            <div className="mb-6 flex flex-col justify-between gap-3 border-b border-[#27272A] pb-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-[#06B6D4] shadow-[0_0_10px_#06B6D4]" />
                  <span className="font-mono text-xs font-bold tracking-widest text-[#06B6D4] uppercase">
                    {language === 'es' ? 'DECONSTRUCTOR DE IMAGEN EN VIVO' : 'LIVE IMAGE DECONSTRUCTOR'}
                  </span>
                </div>
                <h2 className="mt-1 text-lg font-bold text-white sm:text-xl">
                  {language === 'es'
                    ? 'Deconstrucción Óptica e Inyección de Identidad 8K'
                    : 'Optical Deconstruction & 8K Identity Injection'}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowSamplesModal(true)}
                  className="flex items-center gap-1.5 rounded-xl bg-[#16161D] border border-[#27272A] px-3.5 py-2 text-xs font-bold text-zinc-300 hover:bg-[#1E1E28] hover:text-white transition-all"
                >
                  <Camera className="h-4 w-4 text-cyan-400" />
                  {language === 'es' ? 'Cargar / Subir Referencias' : 'Load / Upload References'}
                </button>
              </div>
            </div>

            {/* 2-Column Responsive Workspace */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Column: Image Upload + 5D Cards (5 Cols) */}
              <div className="flex flex-col gap-6 lg:col-span-5">
                <ImageUploader
                  imagePreview={imagePreview}
                  onImageSelected={handleImageSelected}
                  onClearImage={handleClearImage}
                  onGeneratePrompt={handleGeneratePrompt}
                  onSelectSample={handleSelectSample}
                  isScanning={isScanning}
                  language={language}
                />

                {analysis && (
                  <DimensionCards
                    dimensions={analysis.dimensions}
                    onDimensionChange={handleDimensionChange}
                    language={language}
                  />
                )}
              </div>

              {/* Right Column: Prompt Output Panel (7 Cols) */}
              <div className="flex flex-col gap-6 lg:col-span-7">
                <PromptOutputPanel
                  analysis={analysis}
                  targetModel={targetModel}
                  onTargetModelChange={setTargetModel}
                  settings={settings}
                  onSettingsChange={setSettings}
                  onOpenGeneratorWithPrompt={handleOpenGeneratorWithPrompt}
                  language={language}
                />

                {!analysis && !isScanning && (
                  <div className="rounded-3xl border border-dashed border-[#27272A] bg-[#16161D]/40 p-8 text-center">
                    <Layers className="mx-auto mb-3 h-10 w-10 text-cyan-500/40" />
                    <h3 className="text-sm font-semibold text-zinc-300">
                      {language === 'es' ? 'Esperando Escaneo Óptico' : 'Awaiting Optical Analysis'}
                    </h3>
                    <p className="mx-auto mt-1 max-w-md text-xs text-zinc-500">
                      {language === 'es'
                        ? 'Hacé clic en "Generar Prompt Universal" para deconstruir la foto y aplicar la directiva de Bloqueo Facial 100% de tu perfil.'
                        : 'Click "Generate Universal Prompt" to deconstruct the image and apply 100% Identity Lock with your face profile.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </main>
        </>
      )}

      {/* VIEW 2: IDENTITY PERSONA TRAINER */}
      {currentView === 'persona' && (
        <IdentityStudio
          persona={activePersona}
          onUpdatePersona={(p) => {
            setActivePersona(p);
            saveActivePersona(p);
          }}
          language={language}
        />
      )}

      {/* VIEW 3: IN-APP GENERATION STUDIO */}
      {currentView === 'generator' && (
        <GenerationStudio
          initialPrompt={promptForGenerator || activeMasterPrompt}
          language={language}
        />
      )}

      {/* Professional Footer */}
      <footer className="border-t border-[#27272A] bg-[#09090B] px-4 py-4 sm:px-8 mt-auto">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 font-mono text-[11px] text-[#A1A1AA] sm:flex-row">
          <div className="flex items-center gap-2">
            <span>STATUS:</span>
            <span className="font-bold text-blue-400">8K_STUDIO_V2.5</span>
            <span className="text-[#27272A]">|</span>
            <span>IDENTITY_LOCK:</span>
            <span className="text-emerald-400 font-bold">100%_CALIBRATED</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                ANTIGRAVITY_READY: <strong className="text-zinc-200">TRUE</strong>
              </span>
            </span>
            <span>
              COLOR: <strong className="text-cyan-400">PLATINUM_OBSIDIAN</strong>
            </span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <SampleGalleryModal
        isOpen={showSamplesModal}
        onClose={() => setShowSamplesModal(false)}
        onSelectSample={handleSelectSample}
        language={language}
      />

      <HistoryDrawer
        isOpen={showHistoryDrawer}
        onClose={() => setShowHistoryDrawer(false)}
        history={history}
        onLoadItem={handleLoadHistoryItem}
        onDeleteItem={handleDeleteHistoryItem}
        onClearHistory={handleClearHistory}
        language={language}
      />

      <AlertModal
        isOpen={showAlertModal}
        onClose={() => setShowAlertModal(false)}
        onBrowseClick={() => {
          const uploaderBtn = document.getElementById('btn-browse-file');
          uploaderBtn?.click();
        }}
        language={language}
      />
    </div>
  );
}
