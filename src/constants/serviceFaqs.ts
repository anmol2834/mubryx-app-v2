/**
 * Comprehensive Service & Sub-Service FAQ Knowledge Base for Mubryx-App
 * Provides highly targeted, accurate FAQs for all service categories and sub-services.
 */

export interface FAQItem {
  q: string;
  a: string;
}

export const SERVICE_FAQS: Record<string, FAQItem[]> = {
  // ─── WASHING MACHINE ──────────────────────────────────────────────────────────
  'wm-deep-cleaning': [
    {
      q: 'Why is washing machine deep cleaning necessary?',
      a: 'Over time, detergent residue, lint, hard water limescale, and mold accumulate behind the inner drum where normal cycles cannot reach. Deep cleaning eliminates foul odours and bacteria.',
    },
    {
      q: 'How often should I get my washing machine deep cleaned?',
      a: 'We recommend scheduling a professional deep cleaning every 6 to 12 months, especially in hard water regions.',
    },
    {
      q: 'Does this deep cleaning cover both Front Load and Top Load machines?',
      a: 'Yes, our certified technicians are trained to service Front Load, Top Load fully automatic, and semi-automatic machines of all major brands.',
    },
    {
      q: 'Do I need to arrange descaling chemicals or tools?',
      a: 'No, our technician arrives equipped with specialized, appliance-safe descaling solutions and pressure tools.',
    },
  ],
  'wm-spin-drain': [
    {
      q: 'Why is my washing machine not spinning or draining water?',
      a: 'Common reasons include a clogged drain pump filter (coins/pins/lint), a faulty drain pump motor, or a worn drive belt.',
    },
    {
      q: 'Can spinning and draining problems be fixed on the same day?',
      a: 'Yes, in over 90% of cases, drain blockages or pump issues are resolved in a single visit within 45 to 60 minutes.',
    },
    {
      q: 'Are replacement spare parts covered under warranty?',
      a: 'Any replacement spare parts come with genuine manufacturer warranty, plus Mubryx’s 30-day service warranty.',
    },
  ],

  // ─── AIR CONDITIONER ─────────────────────────────────────────────────────────
  'ac-jet-wash': [
    {
      q: 'What is included in the AC Deep Cleaning / Jet Wash service?',
      a: 'It includes high-pressure jet pump cleaning of both indoor cooling coils and outdoor condenser unit, blower wheel sanitization, filter cleaning, and drain tray flush.',
    },
    {
      q: 'Will the jet pump cause any water mess on my walls or floor?',
      a: 'No. Our technician installs a specialized waterproof AC service jacket with an outlet pipe that drains water safely into a bucket.',
    },
    {
      q: 'Does AC deep cleaning improve cooling and reduce electricity bills?',
      a: 'Yes, removing dirt and choked debris allows optimal heat exchange, restoring peak cooling while lowering power consumption by up to 20-25%.',
    },
    {
      q: 'Is there a warranty included with the service?',
      a: 'Yes, all AC deep cleaning services come with a 30-day Mubryx service warranty.',
    },
  ],
  'ac-gas-refill': [
    {
      q: 'How do I know if my AC needs a gas refill?',
      a: 'Signs include weak or no cooling, ice formation on cooling coils or copper pipes, or the compressor running continuously without cooling.',
    },
    {
      q: 'Do you fix the gas leak before refilling the refrigerant?',
      a: 'Yes. Gas is never filled blindly. Our technician first performs nitrogen/soap leak testing, repairs the leak point, draws vacuum, and only then charges 100% genuine refrigerant by weight.',
    },
    {
      q: 'Which refrigerants do you use?',
      a: 'We use genuine manufacturer-recommended gases (R32, R410A, and R22) with digital weight scales.',
    },
  ],
  'ac-general': [
    {
      q: 'What issues can Mubryx AC technicians repair?',
      a: 'We handle low cooling, water leakage, strange noises, PCB circuit board repairs, compressor/capacitor issues, and routine servicing.',
    },
    {
      q: 'What is the visiting and diagnosis policy?',
      a: 'If you proceed with the repair service, the inspection fee is completely waived. If you choose not to proceed, a nominal inspection fee applies.',
    },
    {
      q: 'Are technicians verified and experienced?',
      a: 'Yes, all Mubryx pros undergo strict background checks, skill certifications, and carry professional diagnostic meters.',
    },
  ],

  // ─── AIR COOLER ─────────────────────────────────────────────────────────────
  'air-cooler': [
    {
      q: 'What does air cooler service include?',
      a: 'Complete cooling pad cleaning/replacement (honeycomb/wood wool), water pump check, submersible motor inspection, fan blade alignment, and water tank descaling.',
    },
    {
      q: 'Why has my air cooler stopped blowing cold air?',
      a: 'Often the water pump is choked with mineral deposits or the cooling pads are dry and hardened. Our expert cleans or replaces the pump and pads to restore cold air.',
    },
    {
      q: 'Do you provide spare parts like submersible water pumps and fan motors?',
      a: 'Yes, our technicians carry high-quality branded copper-wound pumps and fan motors with warranty.',
    },
  ],

  // ─── GEYSER / WATER HEATER ──────────────────────────────────────────────────
  'geyser-repair': [
    {
      q: 'Why is my geyser water taking too long to heat up?',
      a: 'In hard water areas, calcium limescale coats the heating element, acting as an insulator and slowing heat transfer. Descaling or element replacement restores instant heating.',
    },
    {
      q: 'Is water leakage from the geyser tank dangerous?',
      a: 'Yes, leakage near electrical joints or thermostats can create electrical hazard. We recommend switching off the power and booking a technician promptly.',
    },
    {
      q: 'Do you service instant, storage, and gas geysers?',
      a: 'Yes, we service electric instant, electric storage, and gas geysers of all leading brands.',
    },
  ],

  // ─── REFRIGERATOR ────────────────────────────────────────────────────────────
  'refrigerator': [
    {
      q: 'Why is the freezer cooling but the lower fridge section is warm?',
      a: 'In frost-free refrigerators, this is typically caused by a choked air damper, faulty defrost timer/bimetal sensor, or ice buildup blocking internal air ducts.',
    },
    {
      q: 'Can compressor issues and gas leaks be fixed at home?',
      a: 'Yes, our technicians carry portable welding kits, vacuum pumps, and refrigerant cylinders to complete repairs at your doorstep.',
    },
    {
      q: 'Do you replace refrigerator door rubber gaskets?',
      a: 'Yes, we provide magnetic food-grade door gaskets that prevent cold air leakage and lower compressor strain.',
    },
  ],

  // ─── WATER PURIFIER / RO ────────────────────────────────────────────────────
  'water-purifier': [
    {
      q: 'How frequently should RO sediment and carbon filters be replaced?',
      a: 'Pre-filters should be replaced every 3 to 6 months. Carbon block and RO membranes are typically replaced every 12 to 18 months depending on input TDS.',
    },
    {
      q: 'Do your technicians test water TDS before and after service?',
      a: 'Yes, our technician always measures input and output TDS using calibrated digital TDS meters to ensure 100% safe drinking water.',
    },
  ],

  // ─── MICROWAVE ──────────────────────────────────────────────────────────────
  'microwave': [
    {
      q: 'Why is my microwave turntable spinning but not heating food?',
      a: 'This usually indicates a failed high-voltage magnetron, high-voltage diode, or capacitor. Our technicians can replace these components safely at your home.',
    },
    {
      q: 'What should I do if there are sparks inside the microwave cavity?',
      a: 'Stop using the unit immediately. Sparks are usually caused by a burned mica waveguide cover plate or food debris on internal walls.',
    },
  ],

  // ─── GENERAL HOME SERVICES ──────────────────────────────────────────────────
  'cleaning': [
    {
      q: 'What chemicals and equipment do you use for deep cleaning?',
      a: 'We use professional, eco-friendly, non-hazardous cleaning solutions from Taski/Diversey along with heavy-duty scrubbers and wet-vacuum machines.',
    },
    {
      q: 'How much time does full home or bathroom deep cleaning take?',
      a: 'A single bathroom takes 60–90 minutes. A full 2BHK/3BHK home deep cleaning takes between 4 to 6 hours depending on the condition.',
    },
  ],
};

/**
 * Resolves targeted FAQs for any service by slug, name, or category.
 */
export function getFaqsForService(
  serviceSlug?: string | null,
  serviceName?: string | null,
  categoryName?: string | null
): FAQItem[] {
  const combined = `${serviceSlug || ''} ${serviceName || ''} ${categoryName || ''}`.toLowerCase();

  if (combined.includes('cooler')) {
    return SERVICE_FAQS['air-cooler'];
  }
  if (combined.includes('wash') || combined.includes('dryer') || combined.includes('wm')) {
    if (combined.includes('drain') || combined.includes('spin')) return SERVICE_FAQS['wm-spin-drain'];
    return SERVICE_FAQS['wm-deep-cleaning'];
  }
  if (combined.includes('ac') || combined.includes('air-conditioner') || combined.includes('cooling')) {
    if (combined.includes('jet') || combined.includes('clean')) return SERVICE_FAQS['ac-jet-wash'];
    if (combined.includes('gas') || combined.includes('refill')) return SERVICE_FAQS['ac-gas-refill'];
    return SERVICE_FAQS['ac-general'];
  }
  if (combined.includes('geyser') || combined.includes('water heater') || combined.includes('heating')) {
    return SERVICE_FAQS['geyser-repair'];
  }
  if (combined.includes('fridge') || combined.includes('refrigerator')) {
    return SERVICE_FAQS['refrigerator'];
  }
  if (combined.includes('purifier') || combined.includes(' ro ') || combined.includes('water filter')) {
    return SERVICE_FAQS['water-purifier'];
  }
  if (combined.includes('microwave') || combined.includes('oven')) {
    return SERVICE_FAQS['microwave'];
  }
  if (combined.includes('clean') || combined.includes('sofa') || combined.includes('bathroom') || combined.includes('kitchen')) {
    return SERVICE_FAQS['cleaning'];
  }

  // Universal high-trust fallback FAQs
  const sTitle = serviceName || 'this service';
  return [
    {
      q: `What is included in ${sTitle}?`,
      a: `Our verified technician arrives with professional diagnostic tools to thoroughly inspect, repair, and test the appliance according to manufacturer standards.`,
    },
    {
      q: `Is there a warranty on ${sTitle}?`,
      a: `Yes, all services are backed by Mubryx’s 30-day service warranty. If any issue re-occurs, we re-inspect and fix it free of charge.`,
    },
    {
      q: `Are the technicians verified and trained?`,
      a: `Yes, every Mubryx technician undergoes comprehensive background checks and practical skill validation before visiting customer homes.`,
    },
    {
      q: `Do I need to arrange any tools or parts?`,
      a: `No, our technician arrives fully equipped with specialized tools. Any necessary replacement spare parts are provided with genuine warranties.`,
    },
  ];
}
