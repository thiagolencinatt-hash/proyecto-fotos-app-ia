import { SamplePortrait } from '../types';

export const MODEL_TABS = [
  { id: 'universal', name: 'Universal 8K', badge: '🌐' },
  { id: 'midjourney', name: 'Midjourney v6', badge: '🎨' },
  { id: 'flux', name: 'FLUX.1 Pro', badge: '⚡' },
  { id: 'sdxl', name: 'SDXL Raw', badge: '🔮' },
  { id: 'dalle3', name: 'DALL-E 3', badge: '✨' },
  { id: 'imagen3', name: 'Imagen 3', badge: '💎' },
] as const;

export const SAMPLE_PORTRAITS: SamplePortrait[] = [
  {
    id: 'sample-1',
    title: 'Cyberpunk Platinum Blade',
    subtitle: 'Cyberpunk Portrait · Dual Neon Rim Light',
    category: 'cyberpunk',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80',
    presetData: {
      dimensions: {
        subject: "Close-up portrait of a woman with sharp facial features, cybernetic eyeliner accents, wet-look sleek black hair strands framing the face, natural skin pores with dew-like specular highlights, wearing a matte black techwear collar with subtle luminescence.",
        environment: "Futuristic neon-drenched cityscape night background, blurred holographic advertising signs, subtle rain mist with anamorphic horizontal blue streaks.",
        lighting: "Dual-tone volumetric lighting: cool platinum cyan key light from the left, vivid electric magenta-purple rim light defining the jawline and hair, deep moody contrast.",
        camera: "Sony A7R V with 85mm f/1.4 GM lens at f/1.8, eye-level cinematic framing, razor sharp iris focus with circular bokeh.",
        renderStyle: "Blade Runner 2049 aesthetic, cinematic color grading, 8K resolution, octane render hyper-realism, fine digital grain."
      },
      masterPrompt: "Cinematic cyberpunk portrait of a woman with intense gaze, wet sleek hair, cybernetic aesthetics, dual cyan and magenta rim lighting, rainy neon city bokeh, shot on Sony A7R V 85mm f/1.4, 8k resolution, photorealistic masterpiece.",
      negativePrompt: "low quality, bad anatomy, deformed limbs, blurry, extra fingers, cartoon, 3d render, plastic skin, doll face, oversaturated, watermark, signature",
      modelPrompts: {
        universal: "Cinematic cyberpunk portrait of a woman, wet sleek hair, dual cyan and magenta rim lighting, neon bokeh background, 85mm f/1.4 lens, 8k.",
        midjourney: "Cinematic cyberpunk portrait of a woman, intense gaze, wet sleek hair, dual cyan and magenta rim lighting, rainy neon city bokeh, shot on Sony A7R V 85mm f/1.4 --ar 16:9 --style raw --v 6.0 --stylize 150",
        flux: "A stunning photorealistic cyberpunk portrait of a woman with sleek dark hair and expressive eyes. Dual neon lighting in cyan and magenta sculpts her cheekbones. Anamorphic lens flare in the background with rainy city bokeh. 8k.",
        sdxl: "masterpiece, best quality, ultra-detailed 8k, raw photo, cyberpunk portrait woman, wet hair, neon lighting, rim light, bokeh city, (sharp focus:1.2)",
        dalle3: "A cinematic, ultra-detailed portrait of a woman in a cyberpunk setting. Dramatic cyan and magenta rim lights highlight her features against a moody, blurred rainy neon cityscape.",
        imagen3: "A cinematic cyberpunk portrait with striking dual lighting. Realistic skin textures and atmospheric neon city depth of field. Shot with 85mm portrait prime."
      },
      technicalSpecs: {
        focalLength: "85mm",
        aperture: "f/1.8",
        iso: "200",
        lightingType: "Dual Neon Rim (Cyan/Magenta)",
        colorMood: "Cyberpunk Platinum & Neon",
        estimatedAge: "24-30",
        composition: "Close-up / Eye-level",
        colorPalette: ["#09090B", "#06B6D4", "#EC4899", "#1E1B4B", "#F8FAFC"]
      },
      variations: [
        {
          title: "1. Neo-Tokyo Cinematic",
          prompt: "Cinematic movie still, neo-tokyo rainy alleyway background, anamorphic blue flare, high contrast noir lighting, 35mm film."
        },
        {
          title: "2. Techwear Editorial",
          prompt: "High-fashion techwear magazine cover, minimalist studio with subtle blue LED bar, crisp ultra-sharp detail, 8k."
        },
        {
          title: "3. Holographic Sci-Fi",
          prompt: "Sci-fi portrait with faint floating holographic data particles reflecting in iris, clean platinum rim light, ethereal atmosphere."
        }
      ]
    }
  },
  {
    id: 'sample-2',
    title: 'Minimalist Steel Studio',
    subtitle: 'High-Fashion Editorial · Hasselblad 85mm',
    category: 'studio',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=80',
    presetData: {
      dimensions: {
        subject: "Medium close-up portrait of a man with well-groomed short beard, calm contemplative gaze, natural skin texture with visible micro-pores and light stubble, wearing a charcoal merino wool turtleneck sweater with visible knit texture.",
        environment: "Monochromatic seamless studio backdrop in cool brushed steel gray, soft gradient falloff, clean negative space.",
        lighting: "Large 150cm octabox key light overhead at 45 degrees, subtle silver reflector bounce for soft fill, cool platinum edge light along the shoulders.",
        camera: "Hasselblad H6D-100c medium format, 100mm f/2.2 lens at f/2.8, eye-level portrait framing, surgical sharpness.",
        renderStyle: "Vogue Hommes editorial photography, authentic natural skin tones, Kodak Portra 400 color curve, zero artificial smoothing."
      },
      masterPrompt: "Editorial studio portrait of a man in charcoal turtleneck, calm expression, natural skin pores, soft diffused octabox lighting, platinum rim light, cool gray studio background, shot on Hasselblad H6D 100mm f/2.8, 8k, award-winning photography.",
      negativePrompt: "low quality, bad anatomy, deformed limbs, blurry, extra fingers, cartoon, plastic skin, oversaturated, watermark, signature",
      modelPrompts: {
        universal: "Editorial studio portrait of a man in charcoal turtleneck, authentic skin texture, soft diffused lighting, cool gray background, 100mm lens, 8k.",
        midjourney: "Editorial studio portrait of a man in charcoal turtleneck, calm expression, natural skin pores, soft diffused octabox lighting, platinum rim light, shot on Hasselblad H6D 100mm --ar 4:5 --style raw --v 6.0 --stylize 90",
        flux: "A clean high-fashion studio portrait of a man in a textured dark turtleneck. Soft daylight-balanced studio lighting sculpts the face with gentle shadows. Minimalist background, 8k photorealism.",
        sdxl: "masterpiece, best quality, ultra-detailed 8k, raw photo, studio portrait man, turtleneck, softbox lighting, clean gray background, (sharp focus:1.3)",
        dalle3: "A professional studio portrait of a man in a dark knit turtleneck against a clean neutral gray background. The lighting is soft and flattering, highlighting natural skin textures.",
        imagen3: "Studio portrait photograph with clean lighting and neutral backdrop. High fidelity skin tones and garment texture. Shot on medium-format camera."
      },
      technicalSpecs: {
        focalLength: "100mm",
        aperture: "f/2.8",
        iso: "64",
        lightingType: "Large Octabox Studio Setup",
        colorMood: "Monochrome Steel & Neutral Warmth",
        estimatedAge: "30-38",
        composition: "Medium Close-up / Centered",
        colorPalette: ["#16161D", "#27272A", "#71717A", "#E4E4E7", "#2563EB"]
      },
      variations: [
        {
          title: "1. Luxury Commercial",
          prompt: "High-end fragrance commercial portrait, elegant pose, subtle platinum blue backlight, deep obsidian background, 8k."
        },
        {
          title: "2. Dramatic Rembrandt",
          prompt: "Classical dramatic Rembrandt lighting with deep triangle light on cheek, moody chiaroscuro contrast, oil painting depth."
        },
        {
          title: "3. Black & White Silver Gelatin",
          prompt: "Silver gelatin black and white print, deep velvety blacks, luminous skin highlights, timeless master portrait."
        }
      ]
    }
  },
  {
    id: 'sample-3',
    title: 'Golden Sunset Solitude',
    subtitle: 'Cinematic Golden Hour · 35mm Film Still',
    category: 'natural',
    imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
    presetData: {
      dimensions: {
        subject: "Close-up portrait of a young woman with natural wind-blown chestnut hair catching golden rays, warm gentle smile with soft eye crinkles, freckles across nose bridge and cheeks, wearing a light linen button-up shirt.",
        environment: "Open coastal cliff landscape during sunset, soft blurred golden grass in foreground, distant twilight sea horizon with warm haze.",
        lighting: "Low-angle natural golden hour sun serving as a warm back-rim light with subtle lens flare, soft ambient sky fill.",
        camera: "Leica M11 with Summilux-M 50mm f/1.4 ASPH lens at f/1.4, eye-level framing, dreamy creamy bokeh circles.",
        renderStyle: "Terrence Malick film aesthetic, warm Kodak Gold 200 color palette, nostalgic organic film grain, ethereal mood."
      },
      masterPrompt: "Golden hour sunset portrait of a woman with wind-blown hair and natural freckles, warm backlighting with soft lens flare, coastal background with creamy bokeh, shot on Leica 50mm f/1.4, Kodak Gold color science, 8k cinematic masterpiece.",
      negativePrompt: "low quality, bad anatomy, deformed limbs, blurry, extra fingers, cartoon, plastic skin, fake sun, oversaturated, text",
      modelPrompts: {
        universal: "Golden hour portrait of a woman, natural freckles, wind-blown hair, warm rim light, coastal bokeh, 50mm f/1.4 lens, 8k.",
        midjourney: "Golden hour sunset portrait of a woman with wind-blown hair and natural freckles, warm backlighting with soft lens flare, coastal background, shot on Leica 50mm f/1.4 --ar 16:9 --style raw --v 6.0 --stylize 120",
        flux: "A cinematic natural light portrait of a woman bathed in warm sunset glow. Freckles and textured skin, soft wind in hair. Shot with 50mm prime lens at f/1.4, warm cinematic color grading.",
        sdxl: "masterpiece, best quality, ultra-detailed 8k, raw photo, golden hour portrait woman, sunset backlight, lens flare, coastal bokeh, (natural lighting:1.2)",
        dalle3: "A warm and dreamy portrait of a woman in golden hour sunlight. Sunbeams catch her hair and highlight natural freckles against a gently blurred landscape.",
        imagen3: "Outdoor sunset portrait photograph with natural golden light. Realistic skin details and soft optical bokeh. 50mm focal length."
      },
      technicalSpecs: {
        focalLength: "50mm",
        aperture: "f/1.4",
        iso: "100",
        lightingType: "Golden Hour Natural Backlight",
        colorMood: "Warm Amber & Sunset Gold",
        estimatedAge: "20-26",
        composition: "Rule of Thirds / Eye-level",
        colorPalette: ["#451A03", "#D97706", "#FDE68A", "#1E293B", "#06B6D4"]
      },
      variations: [
        {
          title: "1. Nostalgic 70s Film",
          prompt: "Vintage 1970s warm color photography, analog chromatic saturation, sun flare streaks, nostalgic roadtrip atmosphere."
        },
        {
          title: "2. Blue Hour Twilight",
          prompt: "Twilight blue hour moment immediately after sunset, cool sky reflections with faint lingering warm horizon glow, moody."
        },
        {
          title: "3. Summer Editorial",
          prompt: "High-end summer fashion editorial, crisp breeze motion, warm solar glow, vibrant natural tones, 8k."
        }
      ]
    }
  },
  {
    id: 'sample-4',
    title: 'Avant-Garde Obsidian Noir',
    subtitle: 'Sculptural Lighting · Platinum Highlights',
    category: 'editorial',
    imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80',
    presetData: {
      dimensions: {
        subject: "Intense dramatic portrait of a man with strong jawline and deep-set piercing eyes, micro-texture on skin with high micro-contrast, crisp dark structured blazer with satin lapels.",
        environment: "Deep obsidian black void with a single subtle vertical light beam creating spatial separation.",
        lighting: "High-contrast chiaroscuro split lighting: razor-sharp platinum blue rim on one profile, subtle warm fill on the other, dramatic shadow sculpting.",
        camera: "Canon EOS R5 with RF 85mm f/1.2L USM at f/2.0, low angle shot, imposing heroic presence.",
        renderStyle: "Dark luxury fashion editorial, high dynamic range with deep deep blacks (#09090B), surgical sharpness, 8k master quality."
      },
      masterPrompt: "Dark luxury editorial portrait of a man, strong jawline, intense gaze, dramatic chiaroscuro split lighting with platinum blue rim, deep obsidian black background, shot on 85mm f/1.2, 8k resolution, cinematic masterpiece.",
      negativePrompt: "low quality, bad anatomy, deformed limbs, blurry, extra fingers, cartoon, plastic skin, flat lighting, oversaturated",
      modelPrompts: {
        universal: "Dark luxury editorial portrait of a man, strong jawline, chiaroscuro lighting with platinum blue rim, obsidian background, 85mm lens, 8k.",
        midjourney: "Dark luxury editorial portrait of a man, strong jawline, dramatic chiaroscuro split lighting with platinum blue rim, deep obsidian black background, shot on 85mm f/1.2 --ar 2:3 --style raw --v 6.0 --stylize 140",
        flux: "A moody high-contrast portrait of a man emerging from deep shadows. A sharp platinum blue edge light highlights his profile while the other side is softly illuminated. 85mm prime lens.",
        sdxl: "masterpiece, best quality, ultra-detailed 8k, raw photo, dark noir portrait man, chiaroscuro lighting, platinum rim light, obsidian void, (dramatic contrast:1.3)",
        dalle3: "A striking, high-contrast portrait of a man with dramatic side lighting. Deep black shadows contrast with crisp platinum highlights defining his facial structure.",
        imagen3: "Dramatic studio portrait with split lighting and deep shadows. Exceptional micro-contrast and realistic textures. 85mm lens perspective."
      },
      technicalSpecs: {
        focalLength: "85mm",
        aperture: "f/2.0",
        iso: "100",
        lightingType: "Chiaroscuro Split + Platinum Rim",
        colorMood: "Deep Obsidian & Platinum Blue",
        estimatedAge: "28-36",
        composition: "Low Angle / Heroic Framing",
        colorPalette: ["#09090B", "#16161D", "#2563EB", "#06B6D4", "#E2E8F0"]
      },
      variations: [
        {
          title: "1. Sculptural Bronze & Steel",
          prompt: "Sculptural lighting with warm bronze key and cool steel rim, dramatic Greek statue proportions, high fashion."
        },
        {
          title: "2. Cinematic Cyber Noir",
          prompt: "Cyber noir detective frame, subtle rain glass refraction, platinum rim light, smoke curl in light beam, 35mm anamorphic."
        },
        {
          title: "3. Minimalist Profile Silhouette",
          prompt: "Ultra-sharp razor thin profile silhouette illuminated entirely by a platinum cyan outline, black void, striking elegance."
        }
      ]
    }
  }
];
