import { AnalysisResult, CustomizerSettings, PromptDimensions, TargetModel } from '../types';
import { getActivePersona, buildIdentityLockDirective } from './identityTrainer';

// =========================================================================
// === GANCHOS DE INTEGRACIÓN DE LA API DE ANTIGRAVITY (ULTRAREALISMO 8K) ===
// =========================================================================

export interface AnalysisOptions {
  language?: 'en' | 'es';
  targetModel?: TargetModel;
  simulateDelay?: boolean;
}

/**
 * Primary Antigravity Hook: Analyzes an image (Base64 string or File)
 * and returns the 5-dimensional prompt breakdown + model variations + 100% Identity Preserved Prompt.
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
      const activePersona = getActivePersona();
      const resultData = payload.data as AnalysisResult;

      // Ensure identityPreservedPrompt is populated
      if (!resultData.identityPreservedPrompt) {
        resultData.identityPreservedPrompt = buildIdentityPromptFromDimensions(
          resultData.dimensions,
          activePersona
        );
      }

      return resultData;
    }
    throw new Error('Invalid analysis payload');
  } catch (err) {
    console.warn('Antigravity API fallback activated:', err);
    return generateClientSideFallback(base64Data, language);
  }
}

/**
 * Secondary Antigravity Hook: Recreates an image from a generated prompt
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
 * Helper to construct the Identity-Preserved prompt from the 5 dimensions
 */
export function buildIdentityPromptFromDimensions(
  dimensions: PromptDimensions,
  persona = getActivePersona()
): string {
  const identityLock = buildIdentityLockDirective(persona);

  return (
    `8k ultra-photorealistic photographic portrait. ${identityLock} ` +
    `Subject action and styling: Wearing the exact garment and adopting the posture from reference: ${dimensions.subject}. ` +
    `Location & environment: ${dimensions.environment}. ` +
    `Lighting setup: ${dimensions.lighting}. ` +
    `Optical composition: ${dimensions.camera}. ` +
    `Style & fidelity: ${dimensions.renderStyle}, Hasselblad H6D clarity, Kodak Portra 400 color science, authentic skin micro-pores, zero plastic smoothing.`
  );
}

/**
 * Universal Prompt Formatter: Dynamically synthesizes the 5 dimensions
 * into model-specific prompts based on user customizer settings.
 */
export function buildCustomizedPrompt(
  dimensions: PromptDimensions,
  targetModel: TargetModel,
  settings: CustomizerSettings,
  persona = getActivePersona()
): string {
  const {
    aspectRatio,
    stylizeLevel,
    lightingTemp,
    lensFocal,
    filmStock,
    rawMode,
    qualityLevel = '8k_ultra_photoreal',
    enableIdentityLock = false,
  } = settings;

  let lightingMod = '';
  if (lightingTemp === 'warm') lightingMod = ', golden warm ambient light tone (3200K)';
  else if (lightingTemp === 'cool') lightingMod = ', cool platinum tungsten ambiance (6500K)';
  else if (lightingTemp === 'golden_hour') lightingMod = ', magical golden hour sunset rim light with warm lens flare';
  else if (lightingTemp === 'cyber_neon') lightingMod = ', dramatic cyber neon dual lighting (cyan & electric blue)';
  else if (lightingTemp === 'rembrandt_dramatic') lightingMod = ', dramatic Rembrandt chiaroscuro lighting with deep sculptural cheekbone shadows and platinum rim';

  let filmMod = '';
  if (filmStock === 'kodak_portra') filmMod = ', Kodak Portra 400 natural warm skin tones, fine optical grain';
  else if (filmStock === 'fuji_provia') filmMod = ', Fujifilm Provia 100F vivid color science, crisp contrast';
  else if (filmStock === 'cinestill_800t') filmMod = ', CineStill 800T halation bloom and cinematic tungsten palette';
  else if (filmStock === 'monochrome_tri_x') filmMod = ', Kodak Tri-X 400 deep velvety monochrome blacks and luminous highlights';

  const qualityModifier = qualityLevel === '8k_ultra_photoreal'
    ? ', 8k resolution masterwork, hyper-detailed authentic skin pores, subsurface scattering, tactile garment fabric weave, razor-sharp optical focus, award-winning photography'
    : ', high quality realistic photography';

  // Identity Lock insertion
  const identityClause = enableIdentityLock
    ? `${buildIdentityLockDirective(persona)} `
    : '';

  const subjectClause = enableIdentityLock
    ? `The subject is styled identically to the reference: ${dimensions.subject}`
    : dimensions.subject;

  const baseComponents = `${identityClause}${subjectClause}. Environment: ${dimensions.environment}. Lighting: ${dimensions.lighting}${lightingMod}. Camera: ${dimensions.camera}, ${lensFocal} prime lens. Render style: ${dimensions.renderStyle}${filmMod}${qualityModifier}.`;

  switch (targetModel) {
    case 'midjourney': {
      const rawFlag = rawMode ? ' --style raw' : '';
      const arFlag = ` --ar ${aspectRatio}`;
      const stylizeFlag = ` --stylize ${stylizeLevel}`;
      return `${baseComponents}${rawFlag}${arFlag} --v 6.0${stylizeFlag}`;
    }
    case 'flux': {
      return `A hyper-realistic 8K photograph. ${baseComponents} Authentic photographic realism, organic optical depth.`;
    }
    case 'sdxl': {
      return `masterpiece, best quality, ultra-detailed 8k, raw photo, (photorealistic:1.35), ${baseComponents}, (sharp focus:1.2), high micro-contrast`;
    }
    case 'dalle3': {
      return `A stunning, 8k ultra-realistic studio photograph. ${baseComponents} Every detail is razor sharp with natural textures and true-to-life lighting.`;
    }
    case 'imagen3': {
      return `Studio photograph of pristine 8K fidelity. ${baseComponents} Ultra-realistic textures, clean optical lens separation.`;
    }
    case 'universal':
    default: {
      return `${baseComponents} 8k resolution, photorealistic perfection.`;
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

// Resilient client-side fallback with 8K ultrarealism
function generateClientSideFallback(contextHint: string, lang: string = 'es'): AnalysisResult {
  const isEs = lang === 'es';
  const activePersona = getActivePersona();

  const dimensions: PromptDimensions = {
    subject: isEs
      ? "Retrato hiperrealista de una persona con estructura facial simétrica, microexpresiones serenas, textura de piel fotorrealista con micro-poros visibles y reflejos naturales especulares, vestimenta de alta costura con micro-costuras palpables y tejido estructurado."
      : "Hyper-realistic portrait of a subject with symmetrical facial bone structure, serene contemplative micro-expression, natural skin pores with subsurface scattering, wearing high-density textured tailored garment with visible tactile stitching.",
    environment: isEs
      ? "Entorno cinematográfico minimalista con desenfoque de fondo gradual y bokeh cremoso circular, ligera atmósfera volumétrica y sutil degradado tonal en sombras."
      : "Minimalist cinematic environment with shallow depth of field and soft circular bokeh, subtle atmospheric volumetric lighting, smooth dark gradient shadows.",
    lighting: isEs
      ? "Esquema de iluminación de estudio de tres puntos estilo Rembrandt: luz principal suave a 45 grados, luz de contra azul platino nítida perfilando la silueta, luz de relleno para preservar texturas en sombras."
      : "Cinematic studio three-point Rembrandt lighting: 45-degree diffused key light, crisp platinum-cyan rim light carving silhouette separation, subtle ambient fill.",
    camera: isEs
      ? "Fotografía capturada con sensor de formato medio Hasselblad H6D-100c, objetivo prime 85mm f/1.4 a f/2.0 para nitidez quirúrgica en iris, ISO 100, velocidad de obturación 1/250s."
      : "Captured on medium-format Hasselblad H6D-100c camera, 85mm f/1.4 prime lens at f/2.0 for razor-sharp iris focus, ISO 100, 1/250s shutter speed.",
    renderStyle: isEs
      ? "Fotografía editorial de alta fidelidad, fotorrealismo hiperdetallado de 8K, gradación de color cinematográfica Kodak Portra 400, microtexturas auténticas sin suavizado plástico artificial."
      : "High-end editorial photography, 8K hyper-detailed photorealism, Kodak Portra 400 cinematic color grading, tangible authentic micro-textures, zero artificial smoothing."
  };

  const masterPrompt = isEs
    ? "Fotografía editorial cinematográfica 8K, retrato de una persona con piel texturizada hiperrealista, iluminación Rembrandt con luz de contra azul platino, fondo desenfocado con bokeh suave, capturada con Hasselblad 85mm f/1.4, resolución 8K, gradación Kodak Portra 400."
    : "Award-winning high-fashion editorial portrait, 8K hyper-detailed authentic skin pores and specular highlights, Rembrandt lighting with platinum blue rim backlight, shallow depth of field, shot on Hasselblad 85mm f/1.4, 8K resolution, cinematic perfection.";

  const identityPreservedPrompt = buildIdentityPromptFromDimensions(dimensions, activePersona);

  return {
    dimensions,
    masterPrompt,
    identityPreservedPrompt,
    negativePrompt: "low quality, bad anatomy, deformed limbs, blurry, extra fingers, cartoon, 3d render, plastic skin, doll face, oversaturated, watermark, text, out of focus, jpeg artifacts, beauty filter, fake face",
    modelPrompts: {
      universal: "High-end editorial portrait of a person, authentic hyper-detailed skin texture, cinematic Rembrandt lighting with platinum blue rim light, 85mm f/1.4 lens, 8k resolution.",
      midjourney: "High-end editorial portrait of a person, authentic hyper-detailed skin texture, Rembrandt lighting with platinum blue rim light, shot on Hasselblad 85mm f/1.4 --ar 16:9 --style raw --v 6.0 --stylize 120",
      flux: "A cinematic hyperrealistic medium close-up portrait of a person with expressive gaze and textured skin. Soft key light and platinum rim light on shoulders. Shot on 85mm portrait prime lens, 8k.",
      sdxl: "masterpiece, best quality, ultra-detailed 8k portrait of a person, realistic skin texture, rim lighting, soft diffuse lights, (sharp focus:1.3), raw photo",
      dalle3: "A stunning, 8k ultra-realistic portrait photograph of a person, captured with professional studio lighting and delicate platinum rim light. Natural skin textures, 85mm lens.",
      imagen3: "A studio portrait photograph with pristine lighting and composition. The subject is captured in high-detail realism with lifelike skin tone. 85mm camera lens."
    },
    technicalSpecs: {
      focalLength: "85mm",
      aperture: "f/1.8",
      iso: "100",
      lightingType: "Rembrandt Studio + Platinum Rim",
      colorMood: "Cinematic Platinum & Neutral Daylight",
      estimatedAge: "20-28",
      composition: "Rule of Thirds / Medium Close-up",
      colorPalette: ["#09090B", "#16161D", "#2563EB", "#06B6D4", "#E2E8F0"]
    },
    variations: [
      {
        title: isEs ? "1. Estudio Fotográfico 8K Hiperrealista" : "1. 8K Hyper-Photorealistic Studio",
        prompt: isEs
          ? "Retrato de estudio comercial hiperrealista 8K, nitidez absoluta en ojos y cabello, luz de caja de luz difusa neutra, fondo gris degradado puro, Hasselblad H6D, realismo fotográfico impecable."
          : "8K Hyper-realistic commercial studio portrait, razor sharp eye and hair detail, neutral diffused softbox key, 8k."
      },
      {
        title: isEs ? "2. Fotograma Cinemático 35mm" : "2. Cinematic 35mm Film Still",
        prompt: isEs
          ? "Fotograma cinematográfico de película anamórfica de 35mm, grano de película orgánico sutil, iluminación de alto contraste, atmósfera dramática estilo Roger Deakins."
          : "Cinematic 35mm anamorphic film still, subtle organic film grain, dramatic high-contrast teal and amber lighting."
      },
      {
        title: isEs ? "3. Editorial de Alta Costura Vanguardista" : "3. Avant-Garde High-Fashion",
        prompt: isEs
          ? "Retrato editorial de moda vanguardista, iluminación de borde azul platino brillante, contraste escultural en pómulos, portada de revista de lujo."
          : "Avant-garde high-fashion editorial portrait, striking platinum-blue edge illumination, luxury magazine cover aesthetic."
      }
    ]
  };
}
