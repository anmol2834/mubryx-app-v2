import React, { memo } from 'react';
import Svg, { Path, Rect, Circle, Polyline, SvgXml } from 'react-native-svg';

export interface CategoryIconProps {
  icon?: string;
  slug?: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

/**
 * Dedicated CategoryIcon component for Mubryx-App
 * Renders high-performance native vector SVG icons based on category slug or icon key.
 * Backwards-compatible with legacy XML SVG strings.
 */
export const CategoryIcon = memo(function CategoryIcon({
  icon,
  slug,
  size = 24,
  color = '#0052CC',
  strokeWidth = 2,
}: CategoryIconProps) {
  const rawKey = (icon || slug || '').trim().toLowerCase();

  // If backend still sends raw SVG XML (legacy fallback), render via SvgXml
  if (rawKey.startsWith('<svg')) {
    return <SvgXml xml={icon ?? null} width={size} height={size} color={color} />;
  }

  const s = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (rawKey) {
    case 'ac-repair':
    case 'ac':
      return (
        <Svg {...s}>
          <Rect x="3" y="7" width="18" height="10" rx="2" />
          <Path d="M7 7V5m10 2V5M7 17v2m10-2v2" />
        </Svg>
      );

    case 'geyser-repair':
    case 'geyser':
      return (
        <Svg {...s}>
          <Rect x="6" y="2" width="12" height="16" rx="2" />
          <Path d="M9 18v4M15 18v4M6 8h12" />
        </Svg>
      );

    case 'plumbing':
    case 'wrench':
      return (
        <Svg {...s}>
          <Path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </Svg>
      );

    case 'cleaning-services':
    case 'cleaning':
    case 'sparkles':
      return (
        <Svg width={size} height={size} viewBox="0 0 32 32" fill={color}>
          <Path d="M23.5,13c-0.8,0-1.5,0.7-1.5,1.5v-1c0-0.8-0.7-1.5-1.5-1.5S19,12.7,19,13.5v-1c0-0.8-0.7-1.5-1.5-1.5S16,11.7,16,12.5v1c0-0.8-0.7-1.5-1.5-1.5S13,12.7,13,13.5V21v2.4l-2.5-2.5c-0.6-0.6-1.5-0.7-2.1-0.2c-0.8,0.6-0.9,1.8-0.2,2.5L15,30h8c1.3-3.3,2-6.8,2-10.4v-5.1C25,13.7,24.3,13,23.5,13z" />
          <Path d="M31,16.2c-0.6-1.2-0.8-2.6-0.4-4c0.3-1.1,0.4-2.3,0.2-3.5c-0.5-3.3-3.2-6-6.5-6.6c-1.8-0.3-3.6,0-5.1,0.8c-1.5,0.8-3.2,1-4.8,0.4c-1.2-0.4-2.5-0.5-3.9-0.3C7.3,3.7,4.7,6.3,4.1,9.5l0,0.1C3.6,12.5,2.6,15.4,1,18c-0.9,1.6-1.3,3.5-0.9,5.4c0.6,3.2,3.1,5.8,6.3,6.4C6.9,29.9,7.5,30,8,30c1.2,0,2.4-0.3,3.4-0.8l-4.7-4.7c-0.7-0.7-1.1-1.8-1-2.8c0.1-1.1,0.6-2,1.5-2.6c1.1-0.8,2.6-0.9,3.8-0.2v-5.3c0-1.9,1.6-3.5,3.5-3.5c0.2,0,0.3,0,0.5,0c0.6-0.6,1.5-1,2.5-1s1.9,0.4,2.5,1c1.1-0.2,2.3,0.2,3,1c0.2,0,0.3,0,0.5,0c1.9,0,3.5,1.6,3.5,3.5v5.1c0,2.8-0.4,5.5-1.1,8.2c1.4-0.3,2.6-1,3.7-2c1.6-1.5,2.5-3.6,2.5-5.8C32,18.7,31.7,17.4,31,16.2z" />
        </Svg>
      );

    case 'sofa-cleaning':
    case 'sofa':
    case 'couch':
      return (
        <Svg {...s}>
          <Path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3" />
          <Path d="M2 11a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5z" />
          <Path d="M4 18v2M20 18v2" />
        </Svg>
      );

    case 'kitchen-cleaning':
    case 'kitchen':
    case 'chimney':
      return (
        <Svg {...s}>
          <Rect x="3" y="3" width="18" height="18" rx="2" />
          <Circle cx="8.5" cy="8.5" r="1.5" />
          <Circle cx="15.5" cy="8.5" r="1.5" />
          <Path d="M3 14h18" />
        </Svg>
      );

    case 'bathroom-cleaning':
    case 'bathroom':
    case 'toilet':
      return (
        <Svg {...s}>
          <Path d="M7 12h10a4 4 0 0 1 4 4v2H3v-2a4 4 0 0 1 4-4z" />
          <Path d="M12 4v8M9 4h6" />
        </Svg>
      );

    case 'bedroom-cleaning':
    case 'bedroom':
      return (
        <Svg {...s}>
          <Path d="M2 4v16" />
          <Path d="M2 8h18a2 2 0 0 1 2 2v10" />
          <Path d="M2 17h20" />
          <Path d="M6 8v9" />
        </Svg>
      );

    case 'living-room-cleaning':
    case 'living-room':
      return (
        <Svg {...s}>
          <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <Polyline points="9 22 9 12 15 12 15 22" />
        </Svg>
      );

    case 'mattress-bed-cleaning':
    case 'mattress-cleaning':
    case 'mattress':
    case 'bed':
      return (
        <Svg {...s}>
          <Path d="M2 4v16" />
          <Path d="M2 8h18a2 2 0 0 1 2 2v10" />
          <Path d="M2 17h20" />
          <Path d="M6 8v9" />
        </Svg>
      );

    case 'curtain-cleaning':
    case 'curtain':
      return (
        <Svg {...s}>
          <Path d="M4 4h16M4 4v16M20 4v16M9 4c0 6-3 10-5 12M15 4c0 6 3 10 5 12" />
        </Svg>
      );

    case 'furniture-cleaning':
    case 'furniture':
      return (
        <Svg {...s}>
          <Path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3" />
          <Path d="M2 11a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5z" />
          <Path d="M4 18v2M20 18v2" />
        </Svg>
      );

    case 'carpet-cleaning':
    case 'carpet':
    case 'rug':
      return (
        <Svg {...s}>
          <Rect x="4" y="4" width="16" height="16" rx="2" />
          <Path d="M4 9h16M4 15h16M9 4v16M15 4v16" />
        </Svg>
      );

    case 'window-glass-cleaning':
    case 'window-cleaning':
    case 'window':
    case 'glass':
      return (
        <Svg {...s}>
          <Rect x="3" y="3" width="18" height="18" rx="2" />
          <Path d="M3 12h18M12 3v18" />
        </Svg>
      );

    case 'floor-tile-cleaning':
    case 'floor-cleaning':
    case 'floor':
    case 'tile':
      return (
        <Svg {...s}>
          <Rect x="3" y="3" width="8" height="8" rx="1" />
          <Rect x="13" y="3" width="8" height="8" rx="1" />
          <Rect x="3" y="13" width="8" height="8" rx="1" />
          <Rect x="13" y="13" width="8" height="8" rx="1" />
        </Svg>
      );

    case 'balcony-outdoor-cleaning':
    case 'balcony-cleaning':
    case 'balcony':
    case 'outdoor':
      return (
        <Svg {...s}>
          <Path d="M3 12h18M3 18h18M5 12v8M19 12v8M12 12v8M8 6h8" />
        </Svg>
      );

    case 'water-tank-cleaning':
    case 'watertank-cleaning':
    case 'watertank':
    case 'water-tank':
      return (
        <Svg {...s}>
          <Path d="M6 9a6 6 0 0 1 12 0v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9zM6 14h12M12 3v3" />
        </Svg>
      );

    case 'full-home-cleaning':
    case 'home-cleaning':
    case 'full-home':
      return (
        <Svg {...s}>
          <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <Polyline points="9 22 9 12 15 12 15 22" />
        </Svg>
      );

    case 'commercial-cleaning':
    case 'commercial':
      return (
        <Svg {...s}>
          <Path d="M3 3h18v18H3z" />
          <Path d="M9 3v18M14 9h4M14 15h4" />
        </Svg>
      );

    case 'retail-showroom-cleaning':
    case 'showroom-cleaning':
    case 'showroom':
    case 'retail':
      return (
        <Svg {...s}>
          <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <Rect x="8" y="13" width="8" height="8" rx="1" />
        </Svg>
      );

    case 'restaurant-cafe-cleaning':
    case 'restaurant-cleaning':
    case 'restaurant':
    case 'cafe':
      return (
        <Svg {...s}>
          <Path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3" />
        </Svg>
      );

    case 'industrial-warehouse-cleaning':
    case 'warehouse-cleaning':
    case 'warehouse':
    case 'industrial':
      return (
        <Svg {...s}>
          <Path d="M3 21V9l9-5 9 5v12H3zM9 21v-7h6v7" />
        </Svg>
      );

    case 'event-venue-cleaning':
    case 'event-cleaning':
    case 'event':
    case 'venue':
      return (
        <Svg {...s}>
          <Path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" />
        </Svg>
      );

    case 'office-cleaning':
    case 'office':
      return (
        <Svg {...s}>
          <Rect x="4" y="2" width="16" height="20" rx="2" />
          <Path d="M9 6h.01M15 6h.01M9 10h.01M15 10h.01M9 14h.01M15 14h.01M10 22v-4h4v4" />
        </Svg>
      );

    case 'washing-machine':
    case 'washing':
      return (
        <Svg {...s}>
          <Rect x="2" y="3" width="20" height="18" rx="2" />
          <Circle cx="12" cy="13" r="4" />
          <Circle cx="7" cy="7" r="1" fill={color} />
        </Svg>
      );

    case 'tv-repair':
    case 'tv':
    case 'television':
      return (
        <Svg {...s}>
          <Rect width="20" height="15" x="2" y="7" rx="2" ry="2" />
          <Polyline points="17 2 12 7 7 2" />
        </Svg>
      );

    case 'electrician':
    case 'zap':
      return (
        <Svg {...s}>
          <Polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </Svg>
      );

    case 'water-purifier':
    case 'water':
      return (
        <Svg {...s}>
          <Path d="M12 2C6 9 4 13 4 16a8 8 0 0 0 16 0c0-3-2-7-8-14z" />
        </Svg>
      );

    case 'microwave':
      return (
        <Svg {...s}>
          <Rect x="2" y="5" width="20" height="14" rx="2" />
          <Rect x="14" y="9" width="4" height="6" rx="1" />
          <Circle cx="8" cy="12" r="2" />
        </Svg>
      );

    case 'air-cooler':
    case 'cooler':
    case 'fan':
      return (
        <Svg {...s}>
          <Path d="M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z" />
          <Path d="M12 12v.01" />
        </Svg>
      );

    case 'water-dispenser':
    case 'dispenser':
      return (
        <Svg {...s}>
          <Rect x="6" y="2" width="12" height="20" rx="2" />
          <Path d="M6 10h12" />
          <Path d="M10 14v3" />
          <Path d="M14 14v3" />
        </Svg>
      );

    case 'refrigerator':
    case 'fridge':
      return (
        <Svg {...s}>
          <Rect x="4" y="2" width="16" height="20" rx="2" />
          <Path d="M4 10h16" />
          <Path d="M9 6v2M9 14v4" />
        </Svg>
      );

    default:
      return (
        <Svg {...s}>
          <Circle cx="12" cy="12" r="9" />
          <Path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <Path d="M12 17h.01" />
        </Svg>
      );
  }
});
