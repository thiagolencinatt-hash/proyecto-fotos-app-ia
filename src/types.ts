export interface PromptDimensions {
  subject: string;
  environment: string;
  lighting: string;
  camera: string;
  renderStyle: string;
}

export type TargetModel = 'universal' | 'midjourney' | 'flux' | 'sdxl' | 'dalle3' | 'imagen3';

export interface ModelPrompts {
  universal: string;
  midjourney: string;
  flux: string;
  sdxl: string;
  dalle3: string;
  imagen3: string;
}

export interface TechnicalSpecs {
  focalLength: string;
  aperture: string;
  iso: string;
  lightingType: string;
  colorMood: string;
  estimatedAge: string;
  composition: string;
  colorPalette: string[];
}

export interface PromptVariation {
  title: string;
  prompt: string;
}

export interface AnalysisResult {
  dimensions: PromptDimensions;
  masterPrompt: string;
  identityPreservedPrompt: string; // Special prompt engineered with 100% Face & Body identity lock
  negativePrompt: string;
  modelPrompts: ModelPrompts;
  technicalSpecs: TechnicalSpecs;
  variations: PromptVariation[];
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  thumbnail: string;
  prompt: string;
  targetModel: TargetModel;
  dimensions: PromptDimensions;
  aspectRatio: string;
  withIdentityLock?: boolean;
}

export interface SamplePortrait {
  id: string;
  title: string;
  subtitle: string;
  category: 'studio' | 'cinematic' | 'cyberpunk' | 'editorial' | 'natural' | 'custom';
  imageUrl: string;
  presetData?: AnalysisResult;
  isUserCustom?: boolean;
}

export interface CustomizerSettings {
  aspectRatio: string;
  stylizeLevel: number;
  lightingTemp: 'neutral' | 'warm' | 'cool' | 'golden_hour' | 'cyber_neon' | 'rembrandt_dramatic';
  lensFocal: '24mm' | '35mm' | '50mm' | '85mm' | '135mm';
  filmStock: 'none' | 'kodak_portra' | 'fuji_provia' | 'cinestill_800t' | 'monochrome_tri_x';
  rawMode: boolean;
  qualityLevel: 'standard' | '8k_ultra_photoreal';
  enableIdentityLock: boolean;
}

// ── User Persona & Multi-Angle Face Training Profile ──
export interface PersonaAngle {
  id: string;
  label: string;
  type: 'front' | 'three_quarter_left' | 'three_quarter_right' | 'side_profile' | 'body_full';
  imageUrl: string;
  isOriginal: boolean;
  status: 'empty' | 'generating' | 'approved' | 'rejected';
}

export interface UserPersona {
  id: string;
  name: string;
  gender: 'male' | 'female' | 'non_binary';
  ageRange: string;
  hairStyle: string;
  eyeColor: string;
  skinTone: string;
  facialFeatures: string; // e.g. "strong jawline, sharp nose bridge, natural stubble, high cheekbones"
  bodyBuild: string; // e.g. "athletic, broad shoulders, 180cm, lean proportions"
  angles: PersonaAngle[];
  isActive: boolean;
  customLoraPromptToken: string; // e.g. "thiago_persona_v1"
}

// ── In-App Generation Studio ──
export interface GeneratedImageRecord {
  id: string;
  timestamp: number;
  prompt: string;
  imageUrl: string;
  model: string;
  aspectRatio: string;
  seed?: number;
}

export interface ApiProviderConfig {
  provider: 'gemini' | 'replicate' | 'custom_webhook';
  geminiApiKey: string;
  replicateApiToken: string;
  customWebhookUrl: string;
}
