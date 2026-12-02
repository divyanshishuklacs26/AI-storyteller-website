import type { ImageBackdropKey } from '../types/story';

export interface StoryImageAsset {
  key: ImageBackdropKey;
  label: string;
  src: string;
  alt: string;
  accentGradient: string;
}

export const STORY_IMAGE_ASSETS: Record<ImageBackdropKey, StoryImageAsset> = {
  science_lab: {
    key: 'science_lab',
    label: 'Science Conservatory',
    src: '/src/assets/images/scene_science_lab_1795680496904.jpg',
    alt: 'Sunlit botanical conservatory and scientific discovery desk with glass prisms and greenery',
    accentGradient: 'from-emerald-500/20 via-sky-500/15 to-amber-500/20',
  },
  fictional_world: {
    key: 'fictional_world',
    label: 'Storybook Town',
    src: '/src/assets/images/scene_fictional_world_1795680497730.jpg',
    alt: 'Magical twilight hillside village with glowing lanterns, stone bridges, and paper boats',
    accentGradient: 'from-violet-600/25 via-rose-500/20 to-indigo-600/25',
  },
  historical_voyage: {
    key: 'historical_voyage',
    label: 'Historical Voyage',
    src: '/src/assets/images/scene_historical_voyage_1795680498138.jpg',
    alt: 'Vintage brass astrolabe and locomotive crossing mountain viaducts on parchment',
    accentGradient: 'from-amber-600/20 via-orange-500/15 to-blue-700/20',
  },
  business_prism: {
    key: 'business_prism',
    label: 'Architectural Prism',
    src: '/src/assets/images/scene_business_prism_1795680498230.jpg',
    alt: 'Translucent colorful glass prisms rising in ascending geometric steps',
    accentGradient: 'from-rose-500/15 via-violet-500/15 to-sky-500/20',
  },
  moral_lantern: {
    key: 'moral_lantern',
    label: 'Lantern Fable',
    src: '/src/assets/images/scene_moral_lantern_1795680499339.jpg',
    alt: 'Glowing brass oil lantern illuminating a misty cobblestone mountain road at dusk',
    accentGradient: 'from-indigo-700/25 via-amber-500/20 to-rose-500/20',
  },
  visual_atlas: {
    key: 'visual_atlas',
    label: 'Botanical Diagram',
    src: '/src/assets/images/card_visual_atlas_1795679615586.jpg',
    alt: 'Botanical scientific diagram with interconnected luminous concept nodes',
    accentGradient: 'from-violet-500/20 via-emerald-500/15 to-sky-500/20',
  },
  data_narrative: {
    key: 'data_narrative',
    label: 'Data Ribbon',
    src: '/src/assets/images/card_data_narrative_1795679615480.jpg',
    alt: 'Spreadsheet grid lines transforming into open storybook pages',
    accentGradient: 'from-orange-500/20 via-rose-500/15 to-indigo-500/20',
  },
  hero_atlas: {
    key: 'hero_atlas',
    label: 'Story Atlas',
    src: '/src/assets/images/hero_storysphere_1795679614868.jpg',
    alt: 'Illuminated open storybook atlas with floating lavender and coral data ribbons',
    accentGradient: 'from-violet-500/20 via-fuchsia-500/15 to-sky-500/20',
  },
};
