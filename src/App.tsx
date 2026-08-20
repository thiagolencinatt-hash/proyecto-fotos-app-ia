import React, { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { DimensionCards } from './components/DimensionCards';
import { PromptOutputPanel } from './components/PromptOutputPanel';
import { SampleGalleryModal } from './components/SampleGalleryModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { AlertModal } from './components/AlertModal';
import { IdentityStudio } from './components/IdentityStudio';
import { GenerationStudio } from './components/GenerationStudio';
import { ThemeModal, AppTheme } from './components/ThemeModal';
import { ApiKeyModal } from './components/ApiKeyModal';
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
import { TiltCard } from './components/TiltCard';
import {
  Crown,
  ShieldCheck,
  Camera,
  Layers,
  Bolt,
  User,
  Key,
  ImageIcon,
} from 'lucide-react';

const STORAGE_KEY_HISTORY = 'photoprompt_history_v2';
const STORAGE_KEY_LANG = 'photoprompt_lang_v2';
const STORAGE_KEY_THEME = 'photoprompt_theme_v2';

export default function App() {
  const [currentView, setCurrentView] = useState<'deconstructor' | 'persona' | 'generator'>('deconstructor');
  const [activePersona, setActivePersona] = useState<UserPersona>(getActivePersona());
  const [language, setLanguage] = useState<'en' | 'es'>('es');
  const [theme, setTheme] = useState<AppTheme>('gold');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [currentFile, setCurrentFile] = useState<File | undefined>(undefined);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [targetModel, setTargetModel] = useState<TargetModel>('universal');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isGeminiActive, setIsGeminiActive] = useState<boolean>(false);
  const [promptForGenerator, setPromptForGenerator] = useState<string>('');

  // Modals
  const [showSamplesModal, setShowSamplesModal] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);

  // Settings
  const [settings, setSettings] = useState<CustomizerSettings>({
    aspectRatio: '16:9',
    stylizeLevel: 120,
    lightingTemp: 'rembrandt_dramatic',
    lensFocal: '85mm',
    filmStock: 'kodak_portra',
    rawMode: true,
    qualityLevel: '8k_ultra_photoreal',
    enableIdentityLock: true,
  });

  // Apply Theme to DOM
  useEffect(() => {
    try {
      const savedTheme = (localStorage.getItem(STORAGE_KEY_THEME) as AppTheme) || 'gold';
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    } catch (e) {}
  }, []);

  const handleSelectTheme = (newTheme: AppTheme) => {
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    try {
      localStorage.setItem(STORAGE_KEY_THEME, newTheme);
    } catch (e) {}
  };

  // Check health and load local cache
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

  const handleSaveApiKey = async (apiKey: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/config-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey }),
      });
      const data = await res.json();
      if (data.success) {
        setIsGeminiActive(true);
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  };

  const saveHistoryItem = (item: HistoryItem) => {
    const updated = [item, ...history.filter((h) => h.id !== item.id)].slice(0, 30);
    setHistory(updated);
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
    } catch (e) {}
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
      const remainingTime = Math.max(0, 2000 - elapsed);

      setTimeout(() => {
        setIsScanning(false);
        setAnalysis(result);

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
    <div className="flex min-h-screen bg-[var(--bg-primary)] text-zinc-100 selection:bg-[var(--primary)] selection:text-black">
      {/* Ambient Radial Luxury Cloud Glows */}
      <div className="fixed -top-40 left-1/4 h-[550px] w-[550px] rounded-full bg-[var(--accent-glow)] blur-[160px] pointer-events-none opacity-40" />
      <div className="fixed -bottom-40 right-1/4 h-[500px] w-[500px] rounded-full bg-[var(--emerald-accent-glow)] blur-[160px] pointer-events-none opacity-20" />

      {/* Desktop Left Sidebar (Stitch Core Engine) */}
      <Sidebar
        currentView={currentView}
        onSelectView={setCurrentView}
        activePersona={activePersona}
        onOpenSamples={() => setShowSamplesModal(true)}
        onOpenHistory={() => setShowHistoryDrawer(true)}
        onOpenApiKeyModal={() => setShowApiKeyModal(true)}
        onOpenThemeModal={() => setShowThemeModal(true)}
        historyCount={history.length}
        isGeminiActive={isGeminiActive}
        language={language}
      />

      {/* Main Expansive Content Area (with padding left for desktop sidebar) */}
      <div className="flex flex-1 flex-col md:pl-64 pb-20 md:pb-0">
        {/* Top Navbar */}
        <Header
          currentView={currentView}
          onSelectView={setCurrentView}
          activePersona={activePersona}
          language={language}
          onToggleLanguage={handleToggleLanguage}
          onOpenSamples={() => setShowSamplesModal(true)}
          onOpenHistory={() => setShowHistoryDrawer(true)}
          onOpenThemeModal={() => setShowThemeModal(true)}
          onOpenApiKeyModal={() => setShowApiKeyModal(true)}
          historyCount={history.length}
          isGeminiActive={isGeminiActive}
        />

        {/* VIEW 1: 5D DECONSTRUCTOR */}
        {currentView === 'deconstructor' && (
          <div className="flex flex-col flex-1 animate-fade-in">
            {/* Hero Section */}
            <section className="relative border-b border-[var(--border-subtle)] px-4 py-10 sm:px-8 sm:py-16 overflow-hidden">
              <div className="absolute inset-0 scan-grid opacity-35 pointer-events-none" />

              <div className="relative z-10 mx-auto max-w-6xl text-center">
                {/* 3D Gold Badge */}
                <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-active)] bg-[var(--bg-card)] px-4 py-1.5 backdrop-blur-md mb-5 shadow-xl gold-glow animate-glow-pulse">
                  <Crown className="h-4 w-4 text-[var(--primary)]" />
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--primary)]">
                    {language === 'es'
                      ? 'MOTOR 8K · BLOQUEO FACIAL 100% · CERO ALUCINACIONES'
                      : '8K ENGINE · 100% IDENTITY LOCK · ZERO HALLUCINATION'}
                  </span>
                </div>

                {/* Main Headline */}
                <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl drop-shadow-2xl">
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
                <p className="mt-4 mx-auto max-w-2xl text-sm text-zinc-300 sm:text-base leading-relaxed">
                  {language === 'es'
                    ? 'Subí cualquier referencia (persona a caballo, remera amarilla, ciclista, etc.). Obtené un prompt 8K quirúrgico y preservá al 100% tus facciones y complexión física.'
                    : 'Upload any reference photo (person on horseback, yellow shirt, etc.). Extract surgical 8K prompts and 100% preserve your exact facial likeness & body.'}
                </p>

                {/* Active Persona Pill */}
                <div className="mt-6 flex justify-center">
                  <button
                    onClick={() => setCurrentView('persona')}
                    className="flex items-center gap-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-active)] px-4 py-2 text-xs font-bold text-zinc-100 hover:scale-105 transition-all shadow-xl"
                  >
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span>
                      {language === 'es' ? 'Perfil Calibrado:' : 'Calibrated Persona:'}{' '}
                      <strong className="text-[var(--primary)]">{activePersona.name}</strong>
                    </span>
                  </button>
                </div>
              </div>
            </section>

            {/* Main Studio Workspace */}
            <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 flex-1">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Column: Image Uploader + 5D Cards (5 Cols) */}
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
                    <div className="rounded-3xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 text-center">
                      <Layers className="mx-auto mb-3 h-10 w-10 text-[var(--primary)]/50" />
                      <h3 className="text-sm font-semibold text-zinc-200">
                        {language === 'es' ? 'Esperando Escaneo Óptico' : 'Awaiting Optical Analysis'}
                      </h3>
                      <p className="mx-auto mt-1 max-w-md text-xs text-zinc-400">
                        {language === 'es'
                          ? 'Hacé clic en "Generar Prompt 8K Universal" para deconstruir la foto y aplicar la directiva de Bloqueo Facial 100% de tu perfil.'
                          : 'Click "Generate Universal 8K Prompt" to deconstruct the image and apply 100% Identity Lock with your face profile.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </main>
          </div>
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
            onOpenApiKeyModal={() => setShowApiKeyModal(true)}
            language={language}
          />
        )}

        {/* Footer */}
        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-4 sm:px-8 mt-auto">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 font-mono text-[11px] text-zinc-500 sm:flex-row">
            <div className="flex items-center gap-2">
              <span>STATUS:</span>
              <span className="font-bold text-[var(--primary)]">CORE_ENGINE_V5.0</span>
              <span className="text-zinc-700">|</span>
              <span>IDENTITY_LOCK:</span>
              <span className="text-emerald-400 font-bold">100%_ACTIVE</span>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  GEMINI_API: <strong className="text-zinc-300">{isGeminiActive ? 'CONNECTED' : 'STANDBY'}</strong>
                </span>
              </span>
              <span>
                THEME: <strong className="text-[var(--primary)] uppercase">{theme}</strong>
              </span>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Navigation Bar (Stitch Mobile Engine) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t border-[var(--border-subtle)] bg-[#050505]/90 px-2 backdrop-blur-xl md:hidden shadow-[0_-4px_20px_rgba(242,202,80,0.15)]">
        <button
          onClick={() => setCurrentView('deconstructor')}
          className={`flex flex-col items-center justify-center w-14 py-1 transition-transform active:scale-90 ${
            currentView === 'deconstructor' ? 'text-[var(--primary)] gold-text-glow font-bold' : 'text-zinc-400 opacity-70'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span className="font-mono text-[9px] uppercase tracking-wider mt-1">5D</span>
        </button>

        <button
          onClick={() => setCurrentView('persona')}
          className={`flex flex-col items-center justify-center w-14 py-1 transition-transform active:scale-90 ${
            currentView === 'persona' ? 'text-[var(--primary)] gold-text-glow font-bold' : 'text-zinc-400 opacity-70'
          }`}
        >
          <User className="h-4 w-4" />
          <span className="font-mono text-[9px] uppercase tracking-wider mt-1">Perfil</span>
        </button>

        <button
          onClick={() => setCurrentView('generator')}
          className={`flex flex-col items-center justify-center w-14 py-1 transition-transform active:scale-90 ${
            currentView === 'generator' ? 'text-[var(--primary)] gold-text-glow font-bold' : 'text-zinc-400 opacity-70'
          }`}
        >
          <Bolt className="h-4 w-4" />
          <span className="font-mono text-[9px] uppercase tracking-wider mt-1">Generar</span>
        </button>

        <button
          onClick={() => setShowApiKeyModal(true)}
          className="flex flex-col items-center justify-center w-14 py-1 text-zinc-400 opacity-70 transition-transform active:scale-90"
        >
          <Key className="h-4 w-4 text-amber-400" />
          <span className="font-mono text-[9px] uppercase tracking-wider mt-1">API</span>
        </button>

        <button
          onClick={() => setShowSamplesModal(true)}
          className="flex flex-col items-center justify-center w-14 py-1 text-zinc-400 opacity-70 transition-transform active:scale-90"
        >
          <ImageIcon className="h-4 w-4 text-[var(--primary)]" />
          <span className="font-mono text-[9px] uppercase tracking-wider mt-1">Ref</span>
        </button>
      </nav>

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

      <ThemeModal
        isOpen={showThemeModal}
        onClose={() => setShowThemeModal(false)}
        currentTheme={theme}
        onSelectTheme={handleSelectTheme}
        language={language}
      />

      <ApiKeyModal
        isOpen={showApiKeyModal}
        onClose={() => setShowApiKeyModal(false)}
        onSaveKey={handleSaveApiKey}
        isKeyConfigured={isGeminiActive}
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
