import React, { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { DimensionCards } from './components/DimensionCards';
import { PromptOutputPanel } from './components/PromptOutputPanel';
import { SampleGalleryModal } from './components/SampleGalleryModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { RecreationModal } from './components/RecreationModal';
import { AlertModal } from './components/AlertModal';
import { SAMPLE_PORTRAITS } from './data/samples';
import {
  AnalysisResult,
  CustomizerSettings,
  HistoryItem,
  PromptDimensions,
  SamplePortrait,
  TargetModel,
} from './types';
import { analyzeImageWithAntigravity, buildCustomizedPrompt } from './services/antigravity';
import { Sparkles, Zap, Layers, Cpu, ShieldCheck, ArrowRight, Camera, Terminal, Sliders } from 'lucide-react';

const STORAGE_KEY_HISTORY = 'photoprompt_history_v2';
const STORAGE_KEY_LANG = 'photoprompt_lang_v2';

export default function App() {
  const [language, setLanguage] = useState<'en' | 'es'>('es');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [currentFile, setCurrentFile] = useState<File | undefined>(undefined);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [targetModel, setTargetModel] = useState<TargetModel>('universal');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isGeminiActive, setIsGeminiActive] = useState<boolean>(false);

  // Modals & Drawers
  const [showSamplesModal, setShowSamplesModal] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [showRecreationModal, setShowRecreationModal] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);

  // Customizer Settings
  const [settings, setSettings] = useState<CustomizerSettings>({
    aspectRatio: '16:9',
    stylizeLevel: 100,
    lightingTemp: 'neutral',
    lensFocal: '85mm',
    filmStock: 'none',
    rawMode: true,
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
    setAnalysis(defaultSample.presetData);
  }, []);

  // Save history to localStorage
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
        const finalPrompt = buildCustomizedPrompt(result.dimensions, targetModel, settings);
        saveHistoryItem({
          id: `hist-${Date.now()}`,
          timestamp: Date.now(),
          thumbnail: imagePreview,
          prompt: finalPrompt,
          targetModel,
          dimensions: result.dimensions,
          aspectRatio: settings.aspectRatio,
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
    setAnalysis(sample.presetData);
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
    setSettings((prev) => ({ ...prev, aspectRatio: item.aspectRatio || '16:9' }));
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

  const activeMasterPrompt = analysis
    ? buildCustomizedPrompt(analysis.dimensions, targetModel, settings)
    : '';

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] text-zinc-100 selection:bg-[#06B6D4] selection:text-black">
      {/* Top Navbar */}
      <Header
        language={language}
        onToggleLanguage={handleToggleLanguage}
        onOpenSamples={() => setShowSamplesModal(true)}
        onOpenHistory={() => setShowHistoryDrawer(true)}
        historyCount={history.length}
        isGeminiActive={isGeminiActive}
      />

      {/* Hero Showcase Section */}
      <section className="hero-bg relative border-b border-[#27272A] px-4 py-10 sm:px-8 sm:py-16">
        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="flex flex-col items-center text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 backdrop-blur-md mb-4 animate-glow-pulse">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-300">
                {language === 'es' ? 'MOTOR CUÁNTICO 5D · PLATINUM & OBSIDIAN' : '5D QUANTUM ENGINE · PLATINUM & OBSIDIAN'}
              </span>
            </div>

            {/* Headline */}
            <h1 className="max-w-4xl text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {language === 'es' ? (
                <>
                  Transformá cualquier foto en un{' '}
                  <span className="gradient-text">Prompt Perfecto de IA</span>
                </>
              ) : (
                <>
                  Transform any photo into a{' '}
                  <span className="gradient-text">Flawless AI Prompt</span>
                </>
              )}
            </h1>

            {/* Subtitle */}
            <p className="mt-4 max-w-2xl text-sm text-zinc-400 sm:text-base">
              {language === 'es'
                ? 'Deconstrucción óptica y anatómica en 5 dimensiones obligatorias: Sujeto, Entorno, Iluminación, Cámara y Estilo. Compatible con Midjourney v6, FLUX.1, SDXL, DALL·E 3 e Imagen 3.'
                : 'Optical and anatomical deconstruction in 5 mandatory dimensions: Subject, Environment, Lighting, Camera, and Render Style. Fully compatible with Midjourney v6, FLUX.1, SDXL, DALL·E 3, and Imagen 3.'}
            </p>

            {/* Key feature pills */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 font-mono text-xs text-zinc-400">
              <span className="flex items-center gap-1.5 rounded-lg bg-[#16161D] px-3 py-1.5 border border-[#27272A]">
                <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                Gemini Vision 3.7
              </span>
              <span className="flex items-center gap-1.5 rounded-lg bg-[#16161D] px-3 py-1.5 border border-[#27272A]">
                <Layers className="h-3.5 w-3.5 text-blue-400" />
                5 Optical Dimensions
              </span>
              <span className="flex items-center gap-1.5 rounded-lg bg-[#16161D] px-3 py-1.5 border border-[#27272A]">
                <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                Antigravity Ready Hooks
              </span>
              <span className="flex items-center gap-1.5 rounded-lg bg-[#16161D] px-3 py-1.5 border border-[#27272A]">
                <ShieldCheck className="h-3.5 w-3.5 text-purple-400" />
                Zero Empty Prompts
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Studio Content Canvas */}
      <main className="mx-auto flex-1 w-full max-w-7xl px-4 py-8 sm:px-8" id="studio-workspace">
        {/* Studio Subheader */}
        <div className="mb-6 flex flex-col justify-between gap-3 border-b border-[#27272A] pb-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-[#06B6D4] shadow-[0_0_10px_#06B6D4]" />
              <span className="font-mono text-xs font-bold tracking-widest text-[#06B6D4] uppercase">
                {language === 'es' ? 'ESPACIO DE TRABAJO EN VIVO' : 'LIVE STUDIO WORKSPACE'}
              </span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-white sm:text-xl">
              {language === 'es'
                ? 'Panel de Análisis Óptico e Inyección de Prompts'
                : 'Optical Analysis & Prompt Injection Panel'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSamplesModal(true)}
              className="flex items-center gap-1.5 rounded-lg bg-[#16161D] border border-[#27272A] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-[#1E1E28] hover:text-white transition-all"
            >
              <Camera className="h-3.5 w-3.5 text-cyan-400" />
              {language === 'es' ? 'Cargar Ejemplo' : 'Load Sample'}
            </button>
            <button
              onClick={() => setShowHistoryDrawer(true)}
              className="flex items-center gap-1.5 rounded-lg bg-[#16161D] border border-[#27272A] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-[#1E1E28] hover:text-white transition-all"
            >
              <Layers className="h-3.5 w-3.5 text-blue-400" />
              {language === 'es' ? 'Historial' : 'History'} ({history.length})
            </button>
          </div>
        </div>

        {/* 2-Column Responsive Workspace */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column (5 Cols on LG): Image Upload + Sample Strip + 5D Cards */}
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

          {/* Right Column (7 Cols on LG): Master Prompt Output + Controls + Variations */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <PromptOutputPanel
              analysis={analysis}
              targetModel={targetModel}
              onTargetModelChange={setTargetModel}
              settings={settings}
              onSettingsChange={setSettings}
              onRecreateWithAI={() => setShowRecreationModal(true)}
              language={language}
            />

            {/* If analysis is not generated yet, show intuitive guide banner */}
            {!analysis && !isScanning && (
              <div className="rounded-2xl border border-dashed border-[#27272A] bg-[#16161D]/40 p-8 text-center">
                <Layers className="mx-auto mb-3 h-10 w-10 text-cyan-500/40" />
                <h3 className="text-sm font-semibold text-zinc-300">
                  {language === 'es' ? 'Esperando Escaneo Óptico' : 'Awaiting Optical Analysis'}
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-zinc-500">
                  {language === 'es'
                    ? 'Haz clic en "Generar Prompt Universal" para activar el escaneo cuántico y deconstruir Sujeto, Entorno, Iluminación, Cámara y Estilo.'
                    : 'Click "Generate Universal Prompt" to initiate quantum scanning and expand Subject, Environment, Lighting, Camera, and Style.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Professional Polish System Footer */}
      <footer className="border-t border-[#27272A] bg-[#09090B] px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 font-mono text-[11px] text-[#A1A1AA] sm:flex-row">
          <div className="flex items-center gap-2">
            <span>STATUS:</span>
            <span className="font-bold text-blue-400">READY_SYSTEM_V2</span>
            <span className="text-[#27272A]">|</span>
            <span>DIMENSIONS:</span>
            <span className="text-[#06B6D4]">5D_QUANTUM</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                ANTIGRAVITY_READY: <strong className="text-zinc-200">TRUE</strong>
              </span>
            </span>
            <span>
              COLOR: <strong className="text-cyan-400">PLATINUM_BLUE</strong>
            </span>
            <span>
              BUILD: <strong className="text-zinc-200">PRO_v2.0</strong>
            </span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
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

      <RecreationModal
        isOpen={showRecreationModal}
        onClose={() => setShowRecreationModal(false)}
        prompt={activeMasterPrompt}
        sourceImage={imagePreview}
        aspectRatio={settings.aspectRatio}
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
