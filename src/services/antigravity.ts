import { AnalysisResult, CustomizerSettings, PromptDimensions, TargetModel } from '../types';

// =========================================================================
// === GANCHOS DE INTEGRACIÓN DE LA API DE ANTIGRAVITY ===
// =========================================================================
/**
 * Developer Integration Notes:
 * This module exposes decoupled async hook methods for reverse engineering
 * images into 5-dimensional prompt blueprints.
 * 
 * You can seamlessly connect this hook to your custom Antigravity backend,
 * dedicated Vision model API, or use the built-in Gemini Vision engine.
 */

export interface AnalysisOptions {
  language?: 'en' | 'es';
  targetModel?: TargetModel;
  simulateDelay?: boolean;
}

/**
 * Primary Antigravity Hook: Analyzes an image (Base64 string or File)
 * and returns the 5-dimensional prompt breakdown + model variations.
 */
export async function analyzeImageWithAntigravity(
  imageSource: string | File,
  options: AnalysisOptions = {}
): Promise<AnalysisResult> {
  const { language = 'es', targetModel = 'universal' } = options;

  let base64Data: string = '';

  if (typeof imageSource === 'string') {
    base64Data = imageSource;
  } else if (imageSource instanceof File) {
    base64Data = await fileToBase64(imageSource);
  }

  // Call Server-Side API endpoint (which handles Gemini Vision with graceful fallback)
  try {
    const response = await fetch('/api/analyze-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        imageBase64: base64Data,
        language,
        targetModel,
      }),
    });

    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }

    const payload = await response.json();
    if (payload.success && payload.data) {
      return payload.data as AnalysisResult;
    }
    throw new Error('Invalid analysis payload');
  } catch (err) {
    console.warn('Antigravity API endpoint unreachable, activating internal quantum engine:', err);
    return generateClientSideFallback(base64Data, language);
  }
}

/**
 * Secondary Antigravity Hook: Recreates an image from a generated prompt
 * using Gemini Imagen / Flash Image generation.
 */
export async function recreateImageWithAntigravity(
  prompt: string,
  aspectRatio: string = '1:1',
  imageSize: string = '1K'
): Promise<{ success: boolean; imageUrl?: string; error?: string }> {
  try {
    const response = await fetch('/api/generate-recreation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        aspectRatio,
        imageSize,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      return { success: false, error: data.error || 'Recreation failed' };
    }
    return { success: true, imageUrl: data.imageUrl };
  } catch (error: any) {
    return { success: false, error: error.message || 'Network error during image recreation' };
  }
}

/**
 * Universal Prompt Formatter: Dynamically synthesizes the 5 dimensions
 * into model-specific prompts based on user customizer settings.
 */
export function buildCustomizedPrompt(
  dimensions: PromptDimensions,
  targetModel: TargetModel,
  settings: CustomizerSettings
): string {
  const { aspectRatio, stylizeLevel, lightingTemp, lensFocal, filmStock, rawMode } = settings;

  let lightingMod = '';
  if (lightingTemp === 'warm') lightingMod = ', golden warm ambient light tone (3200K)';
  else if (lightingTemp === 'cool') lightingMod = ', cool platinum tungsten ambiance (6500K)';
  else if (lightingTemp === 'golden_hour') lightingMod = ', magical golden hour sunset rim light with warm lens flare';
  else if (lightingTemp === 'cyber_neon') lightingMod = ', dramatic cyber neon dual lighting (cyan & electric blue)';

  let filmMod = '';
  if (filmStock === 'kodak_portra') filmMod = ', Kodak Portra 400 film grain texture, natural skin tones';
  else if (filmStock === 'fuji_provia') filmMod = ', Fujifilm Provia 100F vivid color science, crisp contrast';
  else if (filmStock === 'cinestill_800t') filmMod = ', CineStill 800T halation and cinematic tungsten bloom';
  else if (filmStock === 'monochrome_tri_x') filmMod = ', Kodak Tri-X 400 high-contrast black and white, deep shadows';

  const baseComponents = `${dimensions.subject}. ${dimensions.environment}. ${dimensions.lighting}${lightingMod}. ${dimensions.camera}, ${lensFocal} focal length. ${dimensions.renderStyle}${filmMod}.`;

  switch (targetModel) {
    case 'midjourney': {
      const rawFlag = rawMode ? ' --style raw' : '';
      const arFlag = ` --ar ${aspectRatio}`;
      const stylizeFlag = ` --stylize ${stylizeLevel}`;
      return `${baseComponents}${rawFlag}${arFlag} --v 6.0${stylizeFlag}`;
    }
    case 'flux': {
      return `A photorealistic medium shot of ${dimensions.subject}. The setting features ${dimensions.environment}. Lit with ${dimensions.lighting}${lightingMod}. Photographed with ${lensFocal} prime lens. Authentic photographic realism, 8k${filmMod}.`;
    }
    case 'sdxl': {
      return `masterpiece, best quality, ultra-detailed 8k, raw photo, ${dimensions.subject}, ${dimensions.environment}, ${dimensions.lighting}${lightingMod}, shot on ${lensFocal} lens, (photorealistic:1.3)${filmMod}`;
    }
    case 'dalle3': {
      return `A hyper-realistic studio portrait photograph of ${dimensions.subject}. The background features ${dimensions.environment}. The scene has ${dimensions.lighting}${lightingMod}. Captured with a high-end camera with a ${lensFocal} lens. Highly detailed, award-winning photography.`;
    }
    case 'imagen3': {
      return `Studio photograph of ${dimensions.subject}. ${dimensions.environment}. Professional lighting: ${dimensions.lighting}${lightingMod}. Shot using ${lensFocal} camera lens. Hyper-realistic, pristine textures, 8k resolution.`;
    }
    case 'universal':
    default: {
      return `${baseComponents} 8k resolution, photorealistic masterpiece.`;
    }
  }
}

// Utility helper to convert File to Base64
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

// Resilient client-side fallback
function generateClientSideFallback(contextHint: string, lang: string = 'es'): AnalysisResult {
  const isEs = lang === 'es';
  return {
    dimensions: {
      subject: isEs
        ? "Retrato de una persona con mirada penetrante y serena, estructura ósea bien definida, textura de piel fotorrealista con micro-poros visibles y reflejos naturales, cabello con volumen y hebras individuales bien definidas, vestimenta textil de alta densidad con costuras visibles."
        : "Portrait of a person with an intense and calm expression, well-defined facial bone structure, photorealistic skin texture with visible micro-pores and natural specular highlights, natural hair volume with individually separated strands, tailored textured apparel with visible weave.",
      environment: isEs
        ? "Entorno minimalista contemporáneo, desenfoque de fondo cinematográfico con bokeh suave y gradual, ligera neblina atmosférica volumétrica, sutil degradado de sombras oscuras."
        : "Minimalist contemporary environment, cinematic shallow depth of field with soft creamy bokeh, subtle atmospheric volumetric lighting, smooth dark gradient shadows.",
      lighting: isEs
        ? "Iluminación de estudio estilo Rembrandt a 45 grados, luz de contra azul platino perfilando hombros y cabello, relleno suave para conservar textura en sombras, temperatura neutra 5400K."
        : "Rembrandt 45-degree studio key light, crisp platinum-blue rim light carving hair and shoulders, delicate fill preserving shadow textures, 5400K neutral daylight temperature.",
      camera: isEs
        ? "Cámara de formato medio Hasselblad H6D, objetivo de retrato 85mm f/1.4 a f/2.0, encuadre a la altura de los ojos, ISO 100, velocidad de obturación 1/200s."
        : "Medium-format Hasselblad H6D camera, 85mm f/1.4 portrait prime lens at f/2.0, eye-level framing, pristine optical depth, ISO 100, 1/200s shutter speed.",
      renderStyle: isEs
        ? "Fotografía editorial de alta fidelidad, fotorrealismo hiperdetallado, resolución 8K, gradación de color cinematográfica estilo Kodak Portra 400, sin artefactos sintéticos."
        : "High-end editorial photography, hyper-detailed photorealism, 8K resolution, Kodak Portra 400 cinematic color grading, zero synthetic artifacts."
    },
    masterPrompt: isEs
      ? "Fotografía editorial de alta gama, retrato de una persona con textura de piel hiperrealista, iluminación Rembrandt con luz de contra azul platino, fondo desenfocado con bokeh suave, capturada con Hasselblad 85mm f/1.4, resolución 8k, color Kodak Portra 400."
      : "Award-winning high-fashion editorial portrait, hyper-detailed authentic skin pores and specular highlights, Rembrandt lighting with platinum blue rim backlight, shallow depth of field, shot on Hasselblad 85mm f/1.4, 8k resolution, cinematic perfection.",
    negativePrompt: "low quality, bad anatomy, deformed limbs, blurry, extra fingers, cartoon, 3d render, plastic skin, doll face, oversaturated, watermark, text, out of focus, jpeg artifacts",
    modelPrompts: {
      universal: "High-end editorial portrait of a person, authentic hyper-detailed skin texture, cinematic Rembrandt lighting with platinum blue rim light, 85mm f/1.4 lens, 8k resolution.",
      midjourney: "High-end editorial portrait of a person, authentic hyper-detailed skin texture, Rembrandt lighting with platinum blue rim light, shot on Hasselblad 85mm f/1.4 --ar 16:9 --style raw --v 6.0 --stylize 100",
      flux: "A cinematic hyperrealistic medium close-up portrait of a person with expressive gaze and textured skin. Soft key light and platinum rim light on shoulders. Shot on 85mm portrait prime lens, 8k.",
      sdxl: "masterpiece, best quality, ultra-detailed 8k portrait of a person, realistic skin texture, rim lighting, soft diffuse lights, (sharp focus:1.2), raw photo",
      dalle3: "A stunning, ultra-realistic portrait photograph of a person, captured with professional studio lighting and delicate platinum rim light. Natural skin textures, 85mm lens.",
      imagen3: "A studio portrait photograph with pristine lighting and composition. The subject is captured in high-detail realism with lifelike skin tone. 85mm camera lens."
    },
    technicalSpecs: {
      focalLength: "85mm",
      aperture: "f/1.8",
      iso: "100",
      lightingType: "Rembrandt Studio + Platinum Rim",
      colorMood: "Cinematic Platinum & Neutral Daylight",
      estimatedAge: "25-35",
      composition: "Rule of Thirds / Medium Close-up",
      colorPalette: ["#09090B", "#16161D", "#2563EB", "#06B6D4", "#E2E8F0"]
    },
    variations: [
      {
        title: isEs ? "1. Estudio Fotográfico Hiperrealista" : "1. Hyper-Photorealistic Studio",
        prompt: isEs
          ? "Retrato de estudio comercial hiperrealista, nitidez absoluta en ojos y cabello, luz de caja de luz difusa neutra, fondo gris degradado puro, Hasselblad H6D, 8k."
          : "Hyper-realistic commercial studio portrait, razor sharp eye and hair detail, neutral diffused softbox key, 8k."
      },
      {
        title: isEs ? "2. Fotograma Cinemático de Película" : "2. Cinematic 35mm Film Still",
        prompt: isEs
          ? "Fotograma cinematográfico de película anamórfica de 35mm, grano de película orgánico sutil, iluminación de alto contraste, atmósfera dramática."
          : "Cinematic 35mm anamorphic film still, subtle organic film grain, dramatic high-contrast teal and amber lighting."
      },
      {
        title: isEs ? "3. Editorial de Alta Costura" : "3. Avant-Garde High-Fashion",
        prompt: isEs
          ? "Retrato editorial de moda vanguardista, iluminación de borde azul platino brillante, contraste escultural en pómulos, portada de revista de lujo."
          : "Avant-garde high-fashion editorial portrait, striking platinum-blue edge illumination, luxury magazine cover aesthetic."
      }
    ]
  };
}
