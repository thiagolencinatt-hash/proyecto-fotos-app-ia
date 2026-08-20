import { ApiProviderConfig, GeneratedImageRecord } from '../types';

const STORAGE_KEY_GEN_HISTORY = 'photoprompt_gen_images_v2';
const STORAGE_KEY_API_CONFIG = 'photoprompt_api_config_v2';

export const DEFAULT_API_CONFIG: ApiProviderConfig = {
  provider: 'gemini',
  geminiApiKey: '',
  replicateApiToken: '',
  customWebhookUrl: '',
};

export function getApiProviderConfig(): ApiProviderConfig {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_API_CONFIG);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return DEFAULT_API_CONFIG;
}

export function saveApiProviderConfig(config: ApiProviderConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY_API_CONFIG, JSON.stringify(config));
  } catch (e) {}
}

export function getGeneratedImagesHistory(): GeneratedImageRecord[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_GEN_HISTORY);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return [];
}

export function saveGeneratedImageRecord(record: GeneratedImageRecord): void {
  try {
    const current = getGeneratedImagesHistory();
    const updated = [record, ...current.filter((r) => r.id !== record.id)].slice(0, 50);
    localStorage.setItem(STORAGE_KEY_GEN_HISTORY, JSON.stringify(updated));
  } catch (e) {}
}

/**
 * Direct generation engine supporting Gemini Imagen 3, Replicate Flux, or custom backend
 */
export async function generateStudioImage(
  prompt: string,
  options: {
    aspectRatio?: string;
    model?: string;
    seed?: number;
  } = {}
): Promise<{ success: boolean; imageUrl?: string; error?: string }> {
  const { aspectRatio = '1:1', model = 'imagen-3.0-generate-002', seed } = options;

  try {
    const response = await fetch('/api/generate-recreation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        aspectRatio,
        model,
        seed,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      return {
        success: false,
        error:
          data.error ||
          'No se pudo conectar con el motor de generación. Asegúrate de configurar GEMINI_API_KEY o tu proveedor en los ajustes.',
      };
    }

    // Save record to local generation studio gallery
    if (data.imageUrl) {
      saveGeneratedImageRecord({
        id: `gen-${Date.now()}`,
        timestamp: Date.now(),
        prompt,
        imageUrl: data.imageUrl,
        model,
        aspectRatio,
        seed,
      });
    }

    return {
      success: true,
      imageUrl: data.imageUrl,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Error de red al intentar generar la imagen.',
    };
  }
}
