import { ImageSourcePropType } from 'react-native';

const LOCAL_WEBP_MAP: Record<string, ImageSourcePropType> = {
  // Appliance & Quick Services local assets
  'ac-service.webp': require('@/assets/images/ac-service.webp'),
  'fridge-service.webp': require('@/assets/images/fridge-service.webp'),
  'washing-machine-service.webp': require('@/assets/images/washing-machine-service.webp'),
  'microwave-service.webp': require('@/assets/images/microwave-service.webp'),
  'water-purifier-service.webp': require('@/assets/images/water-purifier-service.webp'),
  'tv-service.webp': require('@/assets/images/tv-service.webp'),
  'geyser-service.webp': require('@/assets/images/geyser-service.webp'),
  'cooler-service.webp': require('@/assets/images/cooler-service.webp'),
  'Electrician-Services.webp': require('@/assets/images/Electrician-Services.webp'),
  'Plumbing-Services.webp': require('@/assets/images/Plumbing-Services.webp'),
  'Dispenser-Service.webp': require('@/assets/images/Dispenser-Service.webp'),

  // Cleaning Category & Subcategory local assets (19 WebP/JPG files)
  'hero-cleaning-exact.webp': require('@/assets/images/cleaning/hero-cleaning-exact.webp'),
  'hero-cleaning.jpg': require('@/assets/images/cleaning/hero-cleaning-exact.webp'),
  'balcony-outdoor-cleaning.webp': require('@/assets/images/cleaning/balcony-outdoor-cleaning.webp'),
  'bathroom-cleaning.webp': require('@/assets/images/cleaning/bathroom-cleaning.webp'),
  'bedroom-cleaning.webp': require('@/assets/images/cleaning/bedroom-cleaning.webp'),
  'commercial-cleaning.webp': require('@/assets/images/cleaning/commercial-cleaning.webp'),
  'curtain-cleaning.webp': require('@/assets/images/cleaning/curtain-cleaning.webp'),
  'event-cleaning.webp': require('@/assets/images/cleaning/event-cleaning.webp'),
  'floor-cleaning.webp': require('@/assets/images/cleaning/floor-cleaning.webp'),
  'full-home-cleaning.webp': require('@/assets/images/cleaning/full-home-cleaning.webp'),
  'furniture-cleaning.webp': require('@/assets/images/cleaning/furniture-cleaning.webp'),
  'kitchen-cleaning.webp': require('@/assets/images/cleaning/kitchen-cleaning.webp'),
  'living-room-cleaning.webp': require('@/assets/images/cleaning/living-room-cleaning.webp'),
  'office-cleaning.webp': require('@/assets/images/cleaning/office-cleaning.webp'),
  'restaurant-cleaning.webp': require('@/assets/images/cleaning/restaurant-cleaning.webp'),
  'showroom-cleaning.webp': require('@/assets/images/cleaning/showroom-cleaning.webp'),
  'sofa-cleaning.webp': require('@/assets/images/cleaning/sofa-cleaning.webp'),
  'warehouse-cleaning.webp': require('@/assets/images/cleaning/warehouse-cleaning.webp'),
  'watertank-cleaning.webp': require('@/assets/images/cleaning/watertank-cleaning.webp'),
  'window-cleaning.webp': require('@/assets/images/cleaning/window-cleaning.webp'),
};

/**
 * Direct mapping from SubCategory slugs to bundled assets for instant offline resolution
 */
const CLEANING_SLUG_MAP: Record<string, ImageSourcePropType> = {
  'full-home-cleaning': LOCAL_WEBP_MAP['full-home-cleaning.webp'],
  'sofa-cleaning': LOCAL_WEBP_MAP['sofa-cleaning.webp'],
  'bathroom-cleaning': LOCAL_WEBP_MAP['bathroom-cleaning.webp'],
  'kitchen-cleaning': LOCAL_WEBP_MAP['kitchen-cleaning.webp'],
  'bedroom-cleaning': LOCAL_WEBP_MAP['bedroom-cleaning.webp'],
  'living-room-cleaning': LOCAL_WEBP_MAP['living-room-cleaning.webp'],
  'window-glass-cleaning': LOCAL_WEBP_MAP['window-cleaning.webp'],
  'window-cleaning': LOCAL_WEBP_MAP['window-cleaning.webp'],
  'curtain-cleaning': LOCAL_WEBP_MAP['curtain-cleaning.webp'],
  'furniture-cleaning': LOCAL_WEBP_MAP['furniture-cleaning.webp'],
  'floor-tile-cleaning': LOCAL_WEBP_MAP['floor-cleaning.webp'],
  'floor-cleaning': LOCAL_WEBP_MAP['floor-cleaning.webp'],
  'balcony-outdoor-cleaning': LOCAL_WEBP_MAP['balcony-outdoor-cleaning.webp'],
  'water-tank-cleaning': LOCAL_WEBP_MAP['watertank-cleaning.webp'],
  'watertank-cleaning': LOCAL_WEBP_MAP['watertank-cleaning.webp'],
  'commercial-cleaning': LOCAL_WEBP_MAP['commercial-cleaning.webp'],
  'office-cleaning': LOCAL_WEBP_MAP['office-cleaning.webp'],
  'retail-showroom-cleaning': LOCAL_WEBP_MAP['showroom-cleaning.webp'],
  'showroom-cleaning': LOCAL_WEBP_MAP['showroom-cleaning.webp'],
  'restaurant-cafe-cleaning': LOCAL_WEBP_MAP['restaurant-cleaning.webp'],
  'restaurant-cleaning': LOCAL_WEBP_MAP['restaurant-cleaning.webp'],
  'industrial-warehouse-cleaning': LOCAL_WEBP_MAP['warehouse-cleaning.webp'],
  'warehouse-cleaning': LOCAL_WEBP_MAP['warehouse-cleaning.webp'],
  'event-venue-cleaning': LOCAL_WEBP_MAP['event-cleaning.webp'],
  'event-cleaning': LOCAL_WEBP_MAP['event-cleaning.webp'],
  'cleaning-services': LOCAL_WEBP_MAP['hero-cleaning-exact.webp'],
};

const DEFAULT_CLEANING_FALLBACK = LOCAL_WEBP_MAP['hero-cleaning-exact.webp'];
const DEFAULT_PLACEHOLDER = require('@/assets/images/service-placeholder.png');

/**
 * Safely resolves a category, subcategory, or service image path into a React Native Image source prop.
 * Handles local bundled WebP/JPG files, category/subcategory slugs, HTTP(S) URLs, and fallback assets.
 */
export function getCategoryAssetSource(
  imagePath?: string | null,
  slug?: string | null,
  name?: string | null
): ImageSourcePropType {
  const normalizedSlug = (slug || '').trim().toLowerCase();
  const term = (normalizedSlug || (name || '')).toLowerCase().trim();
  const isCleaningContext =
    term.includes('clean') ||
    term.includes('sanitize') ||
    term.includes('sparkle') ||
    term.includes('maid') ||
    term.includes('housekeep') ||
    term.includes('disinfect') ||
    term.includes('hygiene') ||
    term.includes('scrub') ||
    term.includes('vacuum') ||
    term.includes('tank') ||
    term.includes('sofa') ||
    term.includes('carpet') ||
    term.includes('curtain') ||
    term.includes('balcony') ||
    term.includes('floor') ||
    term.includes('tile') ||
    term.includes('outdoor') ||
    normalizedSlug.startsWith('cleaning');

  // 1. Direct match on Subcategory slug for instant 0ms offline bundle resolution
  if (normalizedSlug && CLEANING_SLUG_MAP[normalizedSlug]) {
    return CLEANING_SLUG_MAP[normalizedSlug];
  }

  // 2. Direct match on local asset file name or path
  if (imagePath && typeof imagePath === 'string' && imagePath.trim() !== '') {
    const raw = imagePath.trim();
    const cleanRaw = raw.split('?')[0];
    const basename = cleanRaw.split('/').pop()?.toLowerCase() || '';
    const baseSlug = basename.replace(/\.[^/.]+$/, '');

    if (LOCAL_WEBP_MAP[basename]) {
      return LOCAL_WEBP_MAP[basename];
    }
    if (CLEANING_SLUG_MAP[baseSlug]) {
      return CLEANING_SLUG_MAP[baseSlug];
    }

    if (/^(http|https|data):/i.test(raw)) {
      // Check if remote URL mentions any known cleaning asset slug
      for (const [sKey, sAsset] of Object.entries(CLEANING_SLUG_MAP)) {
        if (cleanRaw.toLowerCase().includes(sKey)) {
          return sAsset;
        }
      }
      return { uri: raw };
    }
  }

  // 3. Keyword heuristic match on Subcategory slug or name
  if (term.includes('balcony') || term.includes('outdoor')) {
    return LOCAL_WEBP_MAP['balcony-outdoor-cleaning.webp'];
  }
  if (term.includes('curtain')) {
    return LOCAL_WEBP_MAP['curtain-cleaning.webp'];
  }
  if (term.includes('window') || term.includes('glass')) {
    return LOCAL_WEBP_MAP['window-cleaning.webp'];
  }
  if (term.includes('bedroom')) {
    return LOCAL_WEBP_MAP['bedroom-cleaning.webp'];
  }
  if (term.includes('living')) {
    return LOCAL_WEBP_MAP['living-room-cleaning.webp'];
  }
  if (term.includes('furniture')) {
    return LOCAL_WEBP_MAP['furniture-cleaning.webp'];
  }
  if (term.includes('sofa') || term.includes('couch')) {
    return LOCAL_WEBP_MAP['sofa-cleaning.webp'];
  }
  if (term.includes('kitchen') || term.includes('chimney')) {
    return LOCAL_WEBP_MAP['kitchen-cleaning.webp'];
  }
  if (term.includes('bathroom') || term.includes('toilet') || term.includes('washroom')) {
    return LOCAL_WEBP_MAP['bathroom-cleaning.webp'];
  }
  if (term.includes('tank')) {
    return LOCAL_WEBP_MAP['watertank-cleaning.webp'];
  }
  if (
    term.includes('full-home') ||
    term.includes('whole-home') ||
    term.includes('apartment') ||
    term.includes('bungalow') ||
    term.includes('villa')
  ) {
    return LOCAL_WEBP_MAP['full-home-cleaning.webp'];
  }
  if (term.includes('floor') || term.includes('tile') || term.includes('marble')) {
    return LOCAL_WEBP_MAP['floor-cleaning.webp'];
  }
  if (term.includes('office')) {
    return LOCAL_WEBP_MAP['office-cleaning.webp'];
  }
  if (term.includes('restaurant') || term.includes('cafe')) {
    return LOCAL_WEBP_MAP['restaurant-cleaning.webp'];
  }
  if (term.includes('showroom') || term.includes('retail')) {
    return LOCAL_WEBP_MAP['showroom-cleaning.webp'];
  }
  if (term.includes('warehouse') || term.includes('industrial')) {
    return LOCAL_WEBP_MAP['warehouse-cleaning.webp'];
  }
  if (term.includes('event') || term.includes('venue')) {
    return LOCAL_WEBP_MAP['event-cleaning.webp'];
  }
  if (term.includes('commercial')) {
    return LOCAL_WEBP_MAP['commercial-cleaning.webp'];
  }
  if (isCleaningContext) {
    return DEFAULT_CLEANING_FALLBACK;
  }

  // 4. Home Appliances & General Services
  if (term.includes('ac') || term.includes('air-conditioner')) {
    return LOCAL_WEBP_MAP['ac-service.webp'];
  }
  if (term.includes('fridge') || term.includes('refrigerator')) {
    return LOCAL_WEBP_MAP['fridge-service.webp'];
  }
  if (term.includes('washing') || term.includes('washer')) {
    return LOCAL_WEBP_MAP['washing-machine-service.webp'];
  }
  if (term.includes('microwave') || term.includes('oven')) {
    return LOCAL_WEBP_MAP['microwave-service.webp'];
  }
  if (term.includes('water') || term.includes('purifier') || term.includes('ro')) {
    return LOCAL_WEBP_MAP['water-purifier-service.webp'];
  }
  if (term.includes('tv') || term.includes('television')) {
    return LOCAL_WEBP_MAP['tv-service.webp'];
  }
  if (term.includes('geyser') || term.includes('heater')) {
    return LOCAL_WEBP_MAP['geyser-service.webp'];
  }
  if (term.includes('cooler')) {
    return LOCAL_WEBP_MAP['cooler-service.webp'];
  }
  if (term.includes('dispenser')) {
    return LOCAL_WEBP_MAP['Dispenser-Service.webp'];
  }
  if (term.includes('electric') || term.includes('wire')) {
    return LOCAL_WEBP_MAP['Electrician-Services.webp'];
  }
  if (term.includes('plumb') || term.includes('pipe') || term.includes('tap')) {
    return LOCAL_WEBP_MAP['Plumbing-Services.webp'];
  }

  return DEFAULT_PLACEHOLDER;
}
