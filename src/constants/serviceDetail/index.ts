import { ImageSourcePropType } from 'react-native';

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  rating: string;
  reviewCount: string;
  duration: string;
  price: number;
  originalPrice?: number;
  successHighlight: string;
  popular?: boolean;
  image: ImageSourcePropType;
}

export interface ServiceDetailData {
  id: string;
  title: string;
  category: string;
  description: string;
  image: ImageSourcePropType;
  bgColor: string;
  services: ServiceItem[];
}

export const MICROWAVE_SERVICES: ServiceDetailData = {
  id: 'microwave',
  title: 'Microwave Repair',
  category: 'Kitchen Appliances',
  description: 'Expert microwave repair by certified technicians. All brands covered with genuine parts and 30-day service warranty.',
  image: require('@/assets/images/microwave-service.webp') as ImageSourcePropType,
  bgColor: '#FFF7EE',
  services: [
    {
      id: 'mw-1',
      name: 'Microwave Not Heating',
      description: 'Complete diagnosis of magnetron, capacitor, diode and high-voltage transformer. Restore full heating performance.',
      rating: '4.9', reviewCount: '3.2k', duration: '60–90 min',
      price: 299, originalPrice: 499,
      successHighlight: 'Restore heating performance',
      popular: true,
      image: require('@/assets/images/microwave-service.webp') as ImageSourcePropType,
    },
    {
      id: 'mw-2',
      name: 'Turntable Not Rotating',
      description: 'Inspection and replacement of turntable motor, coupling and glass plate. Ensures even cooking.',
      rating: '4.8', reviewCount: '1.8k', duration: '30–45 min',
      price: 199,
      successHighlight: 'Even cooking restored',
      image: require('@/assets/images/microwave-service.webp') as ImageSourcePropType,
    },
    {
      id: 'mw-3',
      name: 'Door Not Closing / Latch Issue',
      description: 'Door latch, hinge and interlock switch repair. Safety-first approach with genuine replacement parts.',
      rating: '4.7', reviewCount: '2.1k', duration: '45–60 min',
      price: 249,
      successHighlight: 'Safe door operation',
      image: require('@/assets/images/microwave-service.webp') as ImageSourcePropType,
    },
    {
      id: 'mw-4',
      name: 'Display / Control Panel Issue',
      description: 'Control board, membrane keypad and display module diagnosis and replacement for all brands.',
      rating: '4.8', reviewCount: '1.4k', duration: '60–75 min',
      price: 349, originalPrice: 499,
      successHighlight: 'Full control restored',
      image: require('@/assets/images/microwave-service.webp') as ImageSourcePropType,
    },
    {
      id: 'mw-5',
      name: 'Sparking / Burning Smell',
      description: 'Thorough inspection for arcing, burnt waveguide cover, and faulty components. Safe to use after service.',
      rating: '4.9', reviewCount: '980', duration: '45–60 min',
      price: 279,
      successHighlight: 'Safe & spark-free operation',
      image: require('@/assets/images/microwave-service.webp') as ImageSourcePropType,
    },
  ],
};

export const AC_SERVICES: ServiceDetailData = {
  id: 'ac',
  title: 'AC Service & Repair',
  category: 'Air Conditioning',
  description: 'Professional AC service by certified technicians. All brands, all types — split, window, cassette. 30-day warranty included.',
  image: require('@/assets/images/ac-service.webp') as ImageSourcePropType,
  bgColor: '#EEF6FF',
  services: [
    {
      id: 'ac-1',
      name: 'AC Not Cooling',
      description: 'Gas refill, filter cleaning, coil inspection and full system checkup to restore optimal cooling.',
      rating: '4.9', reviewCount: '12.4k', duration: '60–90 min',
      price: 499, originalPrice: 799,
      successHighlight: 'Restore full cooling capacity',
      popular: true,
      image: require('@/assets/images/ac-service.webp') as ImageSourcePropType,
    },
    {
      id: 'ac-2',
      name: 'AC Service & Cleaning',
      description: 'Deep cleaning of filters, coils, drain pan and blower. Improves efficiency and air quality.',
      rating: '4.8', reviewCount: '8.7k', duration: '45–60 min',
      price: 299,
      successHighlight: 'Improved air quality & efficiency',
      image: require('@/assets/images/ac-service.webp') as ImageSourcePropType,
    },
    {
      id: 'ac-3',
      name: 'AC Installation',
      description: 'Professional installation of split or window AC with proper mounting, piping and electrical connections.',
      rating: '4.9', reviewCount: '5.2k', duration: '90–120 min',
      price: 699,
      successHighlight: 'Perfect installation guaranteed',
      image: require('@/assets/images/ac-service.webp') as ImageSourcePropType,
    },
  ],
};

export const FRIDGE_SERVICES: ServiceDetailData = {
  id: 'fridge',
  title: 'Refrigerator Repair',
  category: 'Kitchen Appliances',
  description: 'Expert refrigerator repair for all brands. Cooling issues, compressor faults, ice maker problems — all fixed with genuine parts.',
  image: require('@/assets/images/fridge-service.webp') as ImageSourcePropType,
  bgColor: '#E0F7FA',
  services: [
    {
      id: 'fr-1',
      name: 'Fridge Not Cooling',
      description: 'Compressor check, gas recharge, thermostat and condenser coil inspection to restore full cooling.',
      rating: '4.9', reviewCount: '9.2k', duration: '60–90 min',
      price: 549, originalPrice: 799,
      successHighlight: 'Full cooling restored',
      popular: true,
      image: require('@/assets/images/fridge-service.webp') as ImageSourcePropType,
    },
    {
      id: 'fr-2',
      name: 'Water Leaking Inside',
      description: 'Drain pan, defrost drain and door seal inspection. Stops water pooling inside the fridge.',
      rating: '4.8', reviewCount: '4.1k', duration: '45–60 min',
      price: 349,
      successHighlight: 'No more water leakage',
      image: require('@/assets/images/fridge-service.webp') as ImageSourcePropType,
    },
    {
      id: 'fr-3',
      name: 'Ice Maker Not Working',
      description: 'Ice maker module, water inlet valve and ice tray motor diagnosis and repair.',
      rating: '4.7', reviewCount: '2.3k', duration: '45–75 min',
      price: 399,
      successHighlight: 'Ice maker fully functional',
      image: require('@/assets/images/fridge-service.webp') as ImageSourcePropType,
    },
  ],
};

export const WASHING_SERVICES: ServiceDetailData = {
  id: 'washing',
  title: 'Washing Machine Repair',
  category: 'Home Appliances',
  description: 'Professional washing machine repair for all brands and types. Front load, top load — all covered with 30-day warranty.',
  image: require('@/assets/images/washing-machine-service.webp') as ImageSourcePropType,
  bgColor: '#E8F5E9',
  services: [
    {
      id: 'wm-1',
      name: 'Machine Not Spinning',
      description: 'Belt, motor, lid switch and control board inspection. Restores full spin cycle performance.',
      rating: '4.9', reviewCount: '8.7k', duration: '60–90 min',
      price: 399, originalPrice: 599,
      successHighlight: 'Full spin cycle restored',
      popular: true,
      image: require('@/assets/images/washing-machine-service.webp') as ImageSourcePropType,
    },
    {
      id: 'wm-2',
      name: 'Water Leaking',
      description: 'Door seal, pump and hose inspection. Stops leaks and prevents floor damage.',
      rating: '4.8', reviewCount: '5.4k', duration: '45–60 min',
      price: 299,
      successHighlight: 'Leak-free operation',
      image: require('@/assets/images/washing-machine-service.webp') as ImageSourcePropType,
    },
    {
      id: 'wm-3',
      name: 'Not Draining Water',
      description: 'Drain pump, filter and hose blockage clearance. Ensures complete water drainage after each cycle.',
      rating: '4.8', reviewCount: '3.9k', duration: '30–45 min',
      price: 249,
      successHighlight: 'Drains completely every cycle',
      image: require('@/assets/images/washing-machine-service.webp') as ImageSourcePropType,
    },
  ],
};

export const TV_SERVICES: ServiceDetailData = {
  id: 'tv',
  title: 'Television Repair',
  category: 'Entertainment',
  description: 'Expert TV repair for all brands — LED, OLED, Smart TV. Screen issues, no display, sound problems — all fixed at your doorstep.',
  image: require('@/assets/images/tv-service.webp') as ImageSourcePropType,
  bgColor: '#FCE4EC',
  services: [
    {
      id: 'tv-1',
      name: 'No Display / Black Screen',
      description: 'Backlight, T-Con board and panel diagnosis. Restores full picture quality.',
      rating: '4.8', reviewCount: '4.8k', duration: '60–90 min',
      price: 449, originalPrice: 699,
      successHighlight: 'Crystal clear display restored',
      popular: true,
      image: require('@/assets/images/tv-service.webp') as ImageSourcePropType,
    },
    {
      id: 'tv-2',
      name: 'No Sound / Audio Issue',
      description: 'Speaker, audio board and HDMI port inspection and repair for all TV brands.',
      rating: '4.7', reviewCount: '2.6k', duration: '45–60 min',
      price: 299,
      successHighlight: 'Clear audio restored',
      image: require('@/assets/images/tv-service.webp') as ImageSourcePropType,
    },
    {
      id: 'tv-3',
      name: 'Smart TV / Software Issue',
      description: 'Firmware update, app reset, Wi-Fi and smart features troubleshooting for all smart TV platforms.',
      rating: '4.7', reviewCount: '1.9k', duration: '30–45 min',
      price: 199,
      successHighlight: 'Smart features fully working',
      image: require('@/assets/images/tv-service.webp') as ImageSourcePropType,
    },
  ],
};

export const WATER_PURIFIER_SERVICES: ServiceDetailData = {
  id: 'water',
  title: 'Water Purifier Service',
  category: 'Water Solutions',
  description: 'Complete RO and water purifier service by certified technicians. Filter replacement, membrane cleaning, and full system checkup.',
  image: require('@/assets/images/water-purifier-service.webp') as ImageSourcePropType,
  bgColor: '#E8EAF6',
  services: [
    {
      id: 'wp-1',
      name: 'Annual Maintenance Service',
      description: 'Complete filter replacement, membrane cleaning, UV lamp check and full system sanitization.',
      rating: '4.9', reviewCount: '6.3k', duration: '60–90 min',
      price: 599, originalPrice: 899,
      successHighlight: 'Pure water guaranteed',
      popular: true,
      image: require('@/assets/images/water-purifier-service.webp') as ImageSourcePropType,
    },
    {
      id: 'wp-2',
      name: 'Low Water Flow / No Water',
      description: 'Pre-filter, membrane and pump inspection. Restores normal water flow and pressure.',
      rating: '4.8', reviewCount: '3.1k', duration: '45–60 min',
      price: 299,
      successHighlight: 'Normal flow restored',
      image: require('@/assets/images/water-purifier-service.webp') as ImageSourcePropType,
    },
  ],
};

// Mapping from svgType (QuickServices) and numeric id (APPLIANCES) to serviceId
export const SVGTYPE_TO_SERVICE_ID: Record<string, string> = {
  ac: 'ac',
  washing: 'washing',
  fridge: 'fridge',
  microwave: 'microwave',
  water: 'water',
  tv: 'tv',
  zap: 'ac',
  wrench: 'ac',
  dispenser: 'water',
  fan: 'ac',
};

export const APPLIANCE_ID_TO_SERVICE_ID: Record<string, string> = {
  '1': 'ac',
  '2': 'fridge',
  '3': 'washing',
  '4': 'microwave',
  '5': 'water',
  '6': 'tv',
};

export const SERVICE_DETAIL_MAP: Record<string, ServiceDetailData> = {
  microwave: MICROWAVE_SERVICES,
  ac: AC_SERVICES,
  fridge: FRIDGE_SERVICES,
  washing: WASHING_SERVICES,
  tv: TV_SERVICES,
  water: WATER_PURIFIER_SERVICES,
};

export const TRUST_INDICATORS = [
  { id: '1', svgType: 'shield', title: 'Verified Pros', subtitle: 'Background checked', color: '#1565C0', bg: '#EEF6FF' },
  { id: '2', svgType: 'clock', title: 'On-Time', subtitle: 'Guaranteed arrival', color: '#2E7D32', bg: '#F0FAF0' },
  { id: '3', svgType: 'award', title: '30-Day Warranty', subtitle: 'On all services', color: '#E65100', bg: '#FFF7EE' },
  { id: '4', svgType: 'tag', title: 'Best Price', subtitle: 'No hidden charges', color: '#7B1FA2', bg: '#F8F0FC' },
] as const;
