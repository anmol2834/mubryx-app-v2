import { ImageSourcePropType } from 'react-native';

const LOCAL_WEBP_MAP: Record<string, ImageSourcePropType> = {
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
  // Cleaning category and subcategory local assets
  'hero-cleaning.jpg': require('@/assets/images/cleaning/hero-cleaning.jpg'),
  'sofa-cleaning.jpg': require('@/assets/images/cleaning/sofa-cleaning.jpg'),
  'kitchen-cleaning.jpg': require('@/assets/images/cleaning/kitchen-cleaning.jpg'),
  'bathroom-cleaning.jpg': require('@/assets/images/cleaning/bathroom-cleaning.jpg'),
  'full-home-cleaning.jpg': require('@/assets/images/cleaning/full-home-cleaning.jpg'),
  'mattress-cleaning.jpg': require('@/assets/images/cleaning/mattress-cleaning.jpg'),
  'carpet-cleaning.jpg': require('@/assets/images/cleaning/carpet-cleaning.jpg'),
  'floor-cleaning.jpg': require('@/assets/images/cleaning/floor-cleaning.jpg'),
  'window-cleaning.jpg': require('@/assets/images/cleaning/window-cleaning.jpg'),
  'commercial-cleaning.jpg': require('@/assets/images/cleaning/commercial-cleaning.jpg'),
  'office-cleaning.jpg': require('@/assets/images/cleaning/office-cleaning.jpg'),
};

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
  // 1. Direct match on local asset file name
  if (imagePath) {
    const raw = imagePath.trim();
    const filename = raw.replace(/^(\/|images\/|images\/cleaning\/)/, '');
    const basename = raw.split('/').pop() || '';
    if (LOCAL_WEBP_MAP[filename]) {
      return LOCAL_WEBP_MAP[filename];
    }
    if (LOCAL_WEBP_MAP[basename]) {
      return LOCAL_WEBP_MAP[basename];
    }
    if (/^(http|https|data):/i.test(raw)) {
      return { uri: raw };
    }
  }

  // 2. Exact or partial match on Subcategory slug / name
  const term = (slug || name || '').toLowerCase().trim();

  if (term.includes('balcony') || term.includes('outdoor')) {
    return require('@/assets/images/cleaning/window-cleaning.jpg');
  }
  if (term.includes('curtain')) {
    return require('@/assets/images/cleaning/window-cleaning.jpg');
  }
  if (term.includes('window') || term.includes('glass')) {
    return require('@/assets/images/cleaning/window-cleaning.jpg');
  }
  if (term.includes('bedroom')) {
    return require('@/assets/images/cleaning/mattress-cleaning.jpg');
  }
  if (term.includes('mattress') || term.includes('bed')) {
    return require('@/assets/images/cleaning/mattress-cleaning.jpg');
  }
  if (term.includes('furniture') || term.includes('sofa') || term.includes('couch')) {
    return require('@/assets/images/cleaning/sofa-cleaning.jpg');
  }
  if (term.includes('kitchen') || term.includes('chimney') || term.includes('restaurant') || term.includes('cafe')) {
    return require('@/assets/images/cleaning/kitchen-cleaning.jpg');
  }
  if (term.includes('bathroom') || term.includes('toilet') || term.includes('washroom') || term.includes('tank')) {
    return require('@/assets/images/cleaning/bathroom-cleaning.jpg');
  }
  if (term.includes('full-home') || term.includes('whole-home') || term.includes('apartment') || term.includes('bungalow') || term.includes('living')) {
    return require('@/assets/images/cleaning/full-home-cleaning.jpg');
  }
  if (term.includes('floor') || term.includes('tile') || term.includes('marble')) {
    return require('@/assets/images/cleaning/floor-cleaning.jpg');
  }
  if (term.includes('carpet') || term.includes('rug')) {
    return require('@/assets/images/cleaning/carpet-cleaning.jpg');
  }
  if (term.includes('office')) {
    return require('@/assets/images/cleaning/office-cleaning.jpg');
  }
  if (
    term.includes('commercial') ||
    term.includes('industrial') ||
    term.includes('warehouse') ||
    term.includes('retail') ||
    term.includes('showroom') ||
    term.includes('event') ||
    term.includes('venue')
  ) {
    return require('@/assets/images/cleaning/commercial-cleaning.jpg');
  }
  if (term.includes('clean') || term.includes('sanitize') || term.includes('maid') || term.includes('sparkle')) {
    return require('@/assets/images/cleaning/hero-cleaning.jpg');
  }

  // 3. Home Appliances & General Services
  if (term.includes('ac') || term.includes('air-conditioner')) {
    return require('@/assets/images/ac-service.webp');
  }
  if (term.includes('fridge') || term.includes('refrigerator')) {
    return require('@/assets/images/fridge-service.webp');
  }
  if (term.includes('washing') || term.includes('washer')) {
    return require('@/assets/images/washing-machine-service.webp');
  }
  if (term.includes('microwave') || term.includes('oven')) {
    return require('@/assets/images/microwave-service.webp');
  }
  if (term.includes('water') || term.includes('purifier') || term.includes('ro')) {
    return require('@/assets/images/water-purifier-service.webp');
  }
  if (term.includes('tv') || term.includes('television')) {
    return require('@/assets/images/tv-service.webp');
  }
  if (term.includes('geyser') || term.includes('heater')) {
    return require('@/assets/images/geyser-service.webp');
  }
  if (term.includes('cooler')) {
    return require('@/assets/images/cooler-service.webp');
  }
  if (term.includes('dispenser')) {
    return require('@/assets/images/Dispenser-Service.webp');
  }
  if (term.includes('electric') || term.includes('wire')) {
    return require('@/assets/images/Electrician-Services.webp');
  }
  if (term.includes('plumb') || term.includes('pipe') || term.includes('tap')) {
    return require('@/assets/images/Plumbing-Services.webp');
  }

  return DEFAULT_PLACEHOLDER;
}
