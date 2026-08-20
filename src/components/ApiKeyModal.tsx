import React, { useState } from 'react';
import { X, Key, ExternalLink, Check, ShieldCheck, Zap, AlertCircle } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveKey: (key: string) => Promise<boolean>;
  isKeyConfigured: boolean;
  language: 'en' | 'es';
}

export function ApiKeyModal({
  isOpen,
  onClose,
  onSaveKey,
  isKeyConfigured,
  language,
}: ApiKeyModalProps) {
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!apiKeyInput.trim()) return;
    setIsSaving(true);
    setErrorMsg(null);

    const success = await onSaveKey(apiKeyInput.trim());
    if (success) {
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        onClose();
      }, 1500);
    } else {
      setErrorMsg(
        language === 'es'
          ? 'Hubo un problema al guardar la API Key. Verificá que sea correcta.'
          : 'Failed to save the API Key. Please verify it.'
      );
    }
    setIsSaving(false);
  };

  return (
    <div
      className="glass-overlay fixed inset-0 z-[130] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="glass-strong relative w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl animate-slide-in-up border border-[var(--border-subtle)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 shadow-lg shadow-amber-500/20">
              <Key className="h-5 w-5 text-black" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                {language === 'es' ? 'Conectar Google Gemini API' : 'Connect Google Gemini API'}
              </h3>
              <p className="text-xs text-zinc-400">
                {isKeyConfigured
                  ? (language === 'es' ? '✅ API Key activa y conectada' : '✅ API Key is active & connected')
                  : (language === 'es' ? 'Activá el motor real de visión e Imagen 3' : 'Enable live Vision & Imagen 3 models')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-zinc-400 hover:bg-[#16161D] hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 30-Second Tutorial Guide */}
        <div className="rounded-2xl bg-[var(--bg-primary)] p-4 border border-[var(--border-subtle)] mb-6 text-xs flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold text-amber-400 uppercase tracking-wider">
              {language === 'es' ? 'CÓMO OBTENERLA GRATIS (EN 30 SEGUNDOS):' : 'HOW TO GET IT FREE (30 SECONDS):'}
            </span>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 font-bold text-amber-400 hover:underline"
            >
              Google AI Studio <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <ol className="list-decimal list-inside text-zinc-300 space-y-1">
            <li>{language === 'es' ? 'Entrá a Google AI Studio con tu cuenta de Google.' : 'Go to Google AI Studio with your Google account.'}</li>
            <li>{language === 'es' ? 'Hacé clic en el botón azul "Create API key".' : 'Click the blue "Create API key" button.'}</li>
            <li>{language === 'es' ? 'Copiá la clave (empieza con "AIzaSy...") y pegala acá abajo.' : 'Copy the key (starts with "AIzaSy...") and paste it below.'}</li>
          </ol>
        </div>

        {/* Input */}
        <div className="flex flex-col gap-2 mb-6">
          <label className="font-mono text-[10px] font-bold text-zinc-400 uppercase">
            GEMINI API KEY
          </label>
          <input
            type="password"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder="AIzaSy..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 py-3 font-mono text-xs text-white outline-none focus:border-amber-400/60"
          />
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {saveSuccess && (
          <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300 flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-400 flex-shrink-0" />
            <span>{language === 'es' ? '¡API Key guardada y activada con éxito!' : 'API Key successfully saved & activated!'}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-bold text-zinc-400 hover:bg-[#16161D] hover:text-white"
          >
            {language === 'es' ? 'Cerrar' : 'Close'}
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || !apiKeyInput.trim()}
            className="btn-premium rounded-xl px-5 py-2.5 text-xs font-bold shadow-lg disabled:opacity-50"
          >
            {isSaving
              ? (language === 'es' ? 'Conectando...' : 'Connecting...')
              : (language === 'es' ? 'Conectar y Guardar' : 'Connect & Save')}
          </button>
        </div>
      </div>
    </div>
  );
}
