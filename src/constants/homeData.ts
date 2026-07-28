export const QUICK_SERVICES = [
  { id: '1', title: 'AC Service', svgType: 'ac', iconBg: '#BBDEFB', iconColor: '#1565C0' },
  { id: '2', title: 'Washing Machine', svgType: 'washing', iconBg: '#C8E6C9', iconColor: '#2E7D32' },
  { id: '3', title: 'Refrigerator', svgType: 'fridge', iconBg: '#B2EBF2', iconColor: '#00838F' },
  { id: '4', title: 'Microwave', svgType: 'microwave', iconBg: '#FFE0B2', iconColor: '#E65100' },
  { id: '5', title: 'Water Purifier', svgType: 'water', iconBg: '#C5CAE9', iconColor: '#3949AB' },
  { id: '6', title: 'Television', svgType: 'tv', iconBg: '#F8BBD0', iconColor: '#C2185B' },
  { id: '7', title: 'Electrician', svgType: 'zap', iconBg: '#FFF9C4', iconColor: '#F9A825' },
  { id: '8', title: 'Plumbing', svgType: 'wrench', iconBg: '#E1BEE7', iconColor: '#7B1FA2' },
  { id: '9', title: 'Water Dispenser', svgType: 'dispenser', iconBg: '#B2DFDB', iconColor: '#00695C' },
  { id: '10', title: 'Air Cooler', svgType: 'fan', iconBg: '#B3E5FC', iconColor: '#0277BD' },
] as const;

export const HERO_BANNERS = [
  {
    id: '1',
    title: 'Expert AC Service\nat Your Doorstep',
    subtitle: 'Certified technicians • Same day service',
    cta: 'Book Now',
    badge: '⭐ 4.9 Rated',
    gradient: ['#0D47A1', '#1565C0', '#1E88E5'] as readonly [string, string, string],
    tag: 'Most Popular',
  },
  {
    id: '2',
    title: 'Refrigerator Not\nCooling? We Fix It',
    subtitle: 'All brands • 90-day warranty',
    cta: 'Get Quote',
    badge: '🔧 Expert Repair',
    gradient: ['#1A237E', '#283593', '#3949AB'] as readonly [string, string, string],
    tag: 'Top Rated',
  },
  {
    id: '3',
    title: 'Washing Machine\nRepair in 2 Hours',
    subtitle: 'Genuine parts • Doorstep service',
    cta: 'Book Now',
    badge: '⚡ Fast Service',
    gradient: ['#004D40', '#00695C', '#00897B'] as readonly [string, string, string],
    tag: 'Quick Fix',
  },
] as const;

export const APPLIANCES = [
  { id: '1', name: 'AC Repair', price: '₹299', rating: '4.9', reviews: '12.4k', emoji: '❄️', color: '#E3F2FD' },
  { id: '2', name: 'Refrigerator', price: '₹349', rating: '4.8', reviews: '9.2k', emoji: '🧊', color: '#E0F7FA' },
  { id: '3', name: 'Washing Machine', price: '₹399', rating: '4.9', reviews: '8.7k', emoji: '🫧', color: '#E8F5E9' },
  { id: '4', name: 'Microwave', price: '₹249', rating: '4.7', reviews: '5.1k', emoji: '📡', color: '#FFF3E0' },
  { id: '5', name: 'Water Purifier', price: '₹199', rating: '4.8', reviews: '6.3k', emoji: '💧', color: '#E8EAF6' },
  { id: '6', name: 'Television', price: '₹449', rating: '4.7', reviews: '4.8k', emoji: '📺', color: '#FCE4EC' },
] as const;

export const POPULAR_PROBLEMS = [
  {
    id: '1',
    icon: '🥵',
    title: 'AC Not Cooling',
    desc: 'Gas refill, filter clean & full checkup',
    rating: '4.9',
    price: '₹499',
    tag: 'Most Booked',
    tagColor: '#1565C0',
    tagBg: '#E3F2FD',
  },
  {
    id: '2',
    icon: '💦',
    title: 'Washing Machine Leak',
    desc: 'Seal replacement & drum inspection',
    rating: '4.8',
    price: '₹399',
    tag: 'Quick Fix',
    tagColor: '#00695C',
    tagBg: '#E0F2F1',
  },
  {
    id: '3',
    icon: '🌡️',
    title: 'Fridge Not Cooling',
    desc: 'Compressor check & gas recharge',
    rating: '4.9',
    price: '₹549',
    tag: 'Expert Care',
    tagColor: '#6A1B9A',
    tagBg: '#F3E5F5',
  },
  {
    id: '4',
    icon: '📡',
    title: 'Microwave Not Heating',
    desc: 'Magnetron & capacitor inspection',
    rating: '4.7',
    price: '₹299',
    tag: 'Same Day',
    tagColor: '#E65100',
    tagBg: '#FFF3E0',
  },
] as const;

export const SPECIAL_OFFERS = [
  {
    id: '1',
    title: 'AC Summer Special',
    desc: 'Complete service + gas refill',
    discount: '40% OFF',
    original: '₹999',
    price: '₹599',
    expires: 'Ends tonight',
    gradient: ['#E65100', '#F57C00'] as readonly [string, string],
  },
  {
    id: '2',
    title: 'Combo Service Pack',
    desc: 'AC + Refrigerator service',
    discount: '35% OFF',
    original: '₹1499',
    price: '₹999',
    expires: '2 days left',
    gradient: ['#6A1B9A', '#8E24AA'] as readonly [string, string],
  },
  {
    id: '3',
    title: 'New User Offer',
    desc: 'First service at flat discount',
    discount: '₹200 OFF',
    original: '₹699',
    price: '₹499',
    expires: 'Limited slots',
    gradient: ['#1565C0', '#0288D1'] as readonly [string, string],
  },
] as const;

export const WHY_MUBRYX = [
  { id: '1', icon: '✅', title: 'Verified Technicians', desc: 'Background checked & certified', color: '#E3F2FD' },
  { id: '2', icon: '⚡', title: 'Fast Service', desc: 'Same day & 2-hour slots', color: '#FFF3E0' },
  { id: '3', icon: '🛡️', title: '90-Day Warranty', desc: 'On all repairs & parts', color: '#E8F5E9' },
  { id: '4', icon: '💰', title: 'Best Pricing', desc: 'Transparent, no hidden fees', color: '#F3E5F5' },
  { id: '5', icon: '🔩', title: 'Genuine Parts', desc: 'OEM & branded spares only', color: '#E0F7FA' },
  { id: '6', icon: '📞', title: '24×7 Support', desc: 'Always here to help you', color: '#FCE4EC' },
] as const;

export const REVIEWS = [
  {
    id: '1',
    name: 'Priya Sharma',
    service: 'AC Repair',
    rating: 5,
    review: 'Excellent service! The technician arrived on time and fixed my AC in under an hour. Very professional.',
    avatar: 'PS',
    avatarColor: '#1565C0',
    date: '2 days ago',
  },
  {
    id: '2',
    name: 'Rahul Verma',
    service: 'Refrigerator Service',
    rating: 5,
    review: 'Amazing experience. Transparent pricing, genuine parts used. My fridge is working perfectly now.',
    avatar: 'RV',
    avatarColor: '#00695C',
    date: '1 week ago',
  },
  {
    id: '3',
    name: 'Anita Patel',
    service: 'Washing Machine',
    rating: 5,
    review: 'Booked at 9 AM, technician arrived by 11 AM. Fixed the leak issue with 90-day warranty. Highly recommend!',
    avatar: 'AP',
    avatarColor: '#6A1B9A',
    date: '3 days ago',
  },
] as const;

export const POPULAR_SEARCHES = [
  'AC Not Cooling',
  'Washing Machine Leak',
  'Fridge Repair',
  'Microwave Fix',
  'RO Service',
  'TV Repair',
] as const;
