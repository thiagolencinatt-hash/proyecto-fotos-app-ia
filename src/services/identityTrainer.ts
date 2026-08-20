import { PersonaAngle, UserPersona } from '../types';

const STORAGE_KEY_PERSONA = 'photoprompt_active_persona_v2';
const STORAGE_KEY_ALL_PERSONAS = 'photoprompt_personas_list_v2';

export const DEFAULT_ANGLES_TEMPLATE: Omit<PersonaAngle, 'imageUrl' | 'status'>[] = [
  { id: 'angle-front', label: '1. Rostro Frontal (Identity Anchor Principal)', type: 'front', isOriginal: true },
  { id: 'angle-tq-left', label: '2. Tres Cuartos Izquierdo (3/4 Left Angle)', type: 'three_quarter_left', isOriginal: false },
  { id: 'angle-tq-right', label: '3. Tres Cuartos Derecho (3/4 Right Angle)', type: 'three_quarter_right', isOriginal: false },
  { id: 'angle-side', label: '4. Perfil Lateral (Profile Angle)', type: 'side_profile', isOriginal: false },
  { id: 'angle-body', label: '5. Cuerpo Entero / Complexión (Body Anchor)', type: 'body_full', isOriginal: false },
];

export const INITIAL_DEFAULT_PERSONA: UserPersona = {
  id: 'persona-primary',
  name: 'Mi Perfil de Identidad (Thiago)',
  gender: 'male',
  ageRange: '20-25 años',
  hairStyle: 'Cabello castaño oscuro corto con volumen natural y textura definida',
  eyeColor: 'Ojos marrones intensos y expresivos con brillo especular natural',
  skinTone: 'Tono de piel caucásico/trigueño claro con poros reales y textura orgánica',
  facialFeatures: 'Estructura ósea facial simétrica, mandíbula bien esculpida, pómulos definidos, puente nasal recto, mirada serena y segura',
  bodyBuild: 'Complexión atlética proporcionada, hombros anchos y porte erguido',
  customLoraPromptToken: 'thiago_identity_anchor',
  isActive: true,
  angles: [
    {
      id: 'angle-front',
      label: '1. Rostro Frontal (Identity Anchor Principal)',
      type: 'front',
      imageUrl: '',
      isOriginal: true,
      status: 'empty',
    },
    {
      id: 'angle-tq-left',
      label: '2. Tres Cuartos Izquierdo (3/4 Left Angle)',
      type: 'three_quarter_left',
      imageUrl: '',
      isOriginal: false,
      status: 'empty',
    },
    {
      id: 'angle-tq-right',
      label: '3. Tres Cuartos Derecho (3/4 Right Angle)',
      type: 'three_quarter_right',
      imageUrl: '',
      isOriginal: false,
      status: 'empty',
    },
    {
      id: 'angle-side',
      label: '4. Perfil Lateral (Profile Angle)',
      type: 'side_profile',
      imageUrl: '',
      isOriginal: false,
      status: 'empty',
    },
    {
      id: 'angle-body',
      label: '5. Cuerpo Entero / Complexión (Body Anchor)',
      type: 'body_full',
      imageUrl: '',
      isOriginal: false,
      status: 'empty',
    },
  ],
};

export function getActivePersona(): UserPersona {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_PERSONA);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.warn('Could not load persona from localStorage:', e);
  }
  return INITIAL_DEFAULT_PERSONA;
}

export function saveActivePersona(persona: UserPersona): void {
  try {
    localStorage.setItem(STORAGE_KEY_PERSONA, JSON.stringify(persona));
  } catch (e) {
    console.warn('Could not save persona to localStorage:', e);
  }
}

/**
 * Builds the Identity Lock clause that forces image generators (Midjourney / Flux / SDXL / Imagen)
 * to 100% preserve the user's exact facial biometric geometry, eyes, nose, and body proportions.
 */
export function buildIdentityLockDirective(persona: UserPersona): string {
  if (!persona || !persona.name) return '';

  return (
    `[IDENTITY LOCK — 100% FACIAL LIKENESS & ZERO FACIAL HALLUCINATION]: ` +
    `Exact facial identity of ${persona.name}. The subject's face MUST strictly reproduce the identical facial bone structure, ` +
    `exact eye shape and color (${persona.eyeColor}), nose bridge, lips, and sculpted jawline (${persona.facialFeatures}). ` +
    `${persona.hairStyle}. ${persona.skinTone} with authentic micro-pores and natural subsurface scattering. ` +
    `Body build: ${persona.bodyBuild}. ` +
    `Maintain 100% biometric facial geometry consistency without distortion, beauty filters, or artificial smoothing.`
  );
}

/**
 * Injects the User's Persona into a reference scene (e.g. person on a horse, yellow t-shirt, etc.)
 */
export function buildIdentityPreservedScenePrompt(
  referenceSceneDescription: {
    clothingAndPose: string;
    environment: string;
    lighting: string;
    camera: string;
    renderStyle: string;
  },
  persona: UserPersona
): string {
  const identityLock = buildIdentityLockDirective(persona);

  return (
    `8k ultra-photorealistic cinematic photograph. ${identityLock} ` +
    `The subject is captured performing: ${referenceSceneDescription.clothingAndPose}. ` +
    `Environment and backdrop: ${referenceSceneDescription.environment}. ` +
    `Master studio lighting: ${referenceSceneDescription.lighting}. ` +
    `Camera setup: ${referenceSceneDescription.camera}. ` +
    `Visual aesthetic: ${referenceSceneDescription.renderStyle}, maximum 8K fidelity, zero plastic skin, tangible fabric micro-textures.`
  );
}
