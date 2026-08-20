import React from 'react';
import { AlertTriangle, Upload, X } from 'lucide-react';

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBrowseClick: () => void;
  language: 'en' | 'es';
}

export function AlertModal({ isOpen, onClose, onBrowseClick, language }: AlertModalProps) {
  if (!isOpen) return null;

  return (
    <div className="glass-overlay fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div
        className="glass-strong relative w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-slide-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute right-3 top-3 rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-[#27272A] hover:text-white">
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10">
            <AlertTriangle className="h-7 w-7 text-amber-400" />
          </div>
          <h3 className="text-lg font-bold text-white">
            {language === 'es' ? '¡Imagen Requerida!' : 'Image Required!'}
          </h3>
          <p className="mt-2 text-sm text-zinc-400">
            {language === 'es'
              ? 'Necesitás cargar una imagen antes de generar el prompt. Arrastrá o seleccioná una foto para continuar.'
              : 'You need to upload an image before generating the prompt. Drag or select a photo to continue.'}
          </p>
          <div className="mt-5 flex w-full gap-2">
            <button
              onClick={onClose}
              className="flex-1 rounded-xl border border-[#27272A] px-4 py-2.5 text-sm font-medium text-zinc-400 transition-all hover:bg-[#16161D] hover:text-white"
            >
              {language === 'es' ? 'Cancelar' : 'Cancel'}
            </button>
            <button
              onClick={() => { onBrowseClick(); onClose(); }}
              className="btn-premium flex-1 rounded-xl px-4 py-2.5 text-sm font-bold text-white"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <Upload className="h-4 w-4" />
                {language === 'es' ? 'Subir Foto' : 'Upload Photo'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
