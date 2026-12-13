import type { Banner, Category, Product, StoreSettings } from '@/src/types/store';

export const IMG_HERO_WATCH = '/src/assets/images/hero_smartwatch_flagship_1797181936179.jpg';
export const IMG_HERO_AUDIO = '/src/assets/images/hero_audio_flagship_1797181935797.jpg';
export const IMG_PROD_EARBUDS = '/src/assets/images/product_anc_earbuds_1797181936262.jpg';
export const IMG_PROD_CHARGER = '/src/assets/images/product_gan_charger_1797181936629.jpg';
export const IMG_PROD_WATCH = '/src/assets/images/product_smartwatch_pro_1797181939205.jpg';
export const IMG_PROD_KEYBOARD = '/src/assets/images/product_mech_keyboard_1797181938374.jpg';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-smartwatches',
    name: 'Smartwatches',
    slug: 'smartwatches',
    description: 'AMOLED titanium wearables & health trackers',
    imageUrl: IMG_PROD_WATCH,
    displayOrder: 1,
  },
  {
    id: 'cat-audio',
    name: 'Wireless Earbuds',
    slug: 'earbuds',
    description: 'Active noise-cancelling TWS earbuds',
    imageUrl: IMG_PROD_EARBUDS,
    displayOrder: 2,
  },
  {
    id: 'cat-headphones',
    name: 'Headphones',
    slug: 'headphones',
    description: 'Studio ANC over-ear wireless headphones',
    imageUrl: IMG_HERO_AUDIO,
    displayOrder: 3,
  },
  {
    id: 'cat-chargers',
    name: 'GaN Chargers',
    slug: 'chargers',
    description: 'High-wattage GaN fast adapters & cables',
    imageUrl: IMG_PROD_CHARGER,
    displayOrder: 4,
  },
  {
    id: 'cat-keyboards',
    name: 'Keyboards',
    slug: 'keyboards',
    description: 'Wireless CNC aluminum mechanical keyboards',
    imageUrl: IMG_PROD_KEYBOARD,
    displayOrder: 5,
  },
  {
    id: 'cat-flagship',
    name: 'Luxury Editions',
    slug: 'luxury-editions',
    description: 'Signature titanium & limited edition tech',
    imageUrl: IMG_HERO_WATCH,
    displayOrder: 6,
  },
];

export const INITIAL_BANNERS: Banner[] = [
  {
    id: 'ban-1',
    title: 'Obsidian Titanium Watch Series',
    subtitle: 'Sapphire crystal AMOLED display, 14-day endurance & Bluetooth calling.',
    ctaText: 'Shop Now',
    targetCategory: 'cat-smartwatches',
    imageUrl: IMG_HERO_WATCH,
    isActive: true,
    displayOrder: 1,
  },
  {
    id: 'ban-2',
    title: 'Quantum Studio ANC Audio',
    subtitle: 'Lossless wireless spatial sound with 48dB hybrid noise cancellation.',
    ctaText: 'Explore Audio',
    targetCategory: 'cat-headphones',
    imageUrl: IMG_HERO_AUDIO,
    isActive: true,
    displayOrder: 2,
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Obsidian Watch Ultra Ti',
    sku: 'RH-WT-101',
    categoryId: 'cat-smartwatches',
    price: 8990,
    oldPrice: 11500,
    discountPercent: 22,
    stockCount: 14,
    stockStatus: 'in_stock',
    description:
      'Grade-5 brushed titanium chassis with 1.5-inch LTPO AMOLED display, dual-band GPS, Bluetooth calling, and 5ATM water resistance.',
    specs: ['1.5" LTPO AMOLED 2000 nits', '14-Day Battery Life', '5ATM Waterproof', 'Bluetooth 5.3 Calling'],
    imageUrl: IMG_PROD_WATCH,
    isFeatured: true,
    isHotDeal: true,
    isLatest: true,
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'prod-2',
    name: 'Quantum ANC Buds Pro 2',
    sku: 'RH-AU-204',
    categoryId: 'cat-audio',
    price: 4290,
    oldPrice: 5490,
    discountPercent: 22,
    stockCount: 26,
    stockStatus: 'in_stock',
    description:
      '48dB hybrid active noise cancellation with dual coaxial drivers, 36-hour total playtime, and wireless fast-charging slate case.',
    specs: ['48dB Hybrid ANC', 'LDAC Hi-Res Audio', '36h Total Playback', 'IPX5 Sweat Resistant'],
    imageUrl: IMG_PROD_EARBUDS,
    isFeatured: true,
    isHotDeal: true,
    isLatest: false,
    updatedAt: '2026-12-02T10:00:00.000Z',
  },
  {
    id: 'prod-3',
    name: 'Apex 140W GaN Quad Charger',
    sku: 'RH-PW-309',
    categoryId: 'cat-chargers',
    price: 3490,
    oldPrice: 4200,
    discountPercent: 17,
    stockCount: 19,
    stockStatus: 'in_stock',
    description:
      'Compact 4-port PD 3.1 GaN fast charger engineered to power MacBooks, tablets, and flagship smartphones simultaneously with active thermal protection.',
    specs: ['140W PD 3.1 Output', '3x USB-C + 1x USB-A', 'Includes 100W Braided Cable', 'Active Thermal Shield'],
    imageUrl: IMG_PROD_CHARGER,
    isFeatured: true,
    isHotDeal: true,
    isLatest: true,
    updatedAt: '2026-12-04T10:00:00.000Z',
  },
  {
    id: 'prod-4',
    name: 'Keycraft 75 CNC Keyboard',
    sku: 'RH-KB-412',
    categoryId: 'cat-keyboards',
    price: 7490,
    oldPrice: 8800,
    discountPercent: 15,
    stockCount: 5,
    stockStatus: 'low_stock',
    description:
      'Gasket-mounted 75% CNC aluminum mechanical keyboard with hot-swappable tactile switches, tri-mode 2.4GHz/Bluetooth/USB-C, and ice-blue underglow.',
    specs: ['CNC Anodized Aluminum', 'Tri-Mode Wireless', 'Hot-Swappable Switches', '4000mAh Battery'],
    imageUrl: IMG_PROD_KEYBOARD,
    isFeatured: true,
    isHotDeal: true,
    isLatest: true,
    updatedAt: '2026-12-06T10:00:00.000Z',
  },
  {
    id: 'prod-5',
    name: 'Quantum Studio Over-Ear ANC',
    sku: 'RH-AU-218',
    categoryId: 'cat-headphones',
    price: 9490,
    oldPrice: 11900,
    discountPercent: 20,
    stockCount: 9,
    stockStatus: 'in_stock',
    description:
      'Reference-grade 40mm beryllium drivers with adaptive studio ANC, memory-protein ear cushions, and hard-shell travel charging case.',
    specs: ['40mm Beryllium Drivers', '50h ANC Playback', 'Multipoint Bluetooth 5.4', 'USB-C Lossless DAC'],
    imageUrl: IMG_HERO_AUDIO,
    isFeatured: false,
    isHotDeal: false,
    isLatest: true,
    updatedAt: '2026-12-08T10:00:00.000Z',
  },
  {
    id: 'prod-6',
    name: 'Chrono Edge Amoled Watch',
    sku: 'RH-WT-115',
    categoryId: 'cat-flagship',
    price: 6290,
    oldPrice: 7490,
    discountPercent: 16,
    stockCount: 11,
    stockStatus: 'in_stock',
    description:
      'Sculpted octagonal sapphire-bezel smartwatch with continuous SpO2, heart-rate analytics, and stainless link bracelet.',
    specs: ['Octagonal Titanium Bezel', 'Always-On AMOLED', 'Magnetic Fast Charge', '100+ Workout Modes'],
    imageUrl: IMG_HERO_WATCH,
    isFeatured: true,
    isHotDeal: false,
    isLatest: true,
    updatedAt: '2026-12-10T10:00:00.000Z',
  },
  {
    id: 'prod-7',
    name: 'Apex 65W Pocket GaN Adapter',
    sku: 'RH-PW-322',
    categoryId: 'cat-chargers',
    price: 1990,
    oldPrice: 2490,
    discountPercent: 20,
    stockCount: 32,
    stockStatus: 'in_stock',
    description:
      'Ultra-compact 65W dual USB-C travel charger with foldable pins and programmable PPS fast-charging support.',
    specs: ['65W Dual USB-C PPS', '45% Smaller Footprint', 'Surge & Overheat Guard', '18-Month Warranty'],
    imageUrl: IMG_PROD_CHARGER,
    isFeatured: false,
    isHotDeal: false,
    isLatest: true,
    updatedAt: '2026-12-11T10:00:00.000Z',
  },
  {
    id: 'prod-8',
    name: 'Keycraft Pro Low-Profile',
    sku: 'RH-KB-430',
    categoryId: 'cat-keyboards',
    price: 6890,
    oldPrice: 7500,
    discountPercent: 8,
    stockCount: 0,
    stockStatus: 'out_of_stock',
    description:
      'Ultra-slim wireless aluminum mechanical deck designed for Mac & Windows creators with PBT double-shot keycaps.',
    specs: ['Low-Profile PBT Caps', 'Mac/Win Hardware Switch', 'QMK / VIA Programmable', '2.4GHz 1000Hz Polling'],
    imageUrl: IMG_PROD_KEYBOARD,
    isFeatured: false,
    isHotDeal: false,
    isLatest: false,
    updatedAt: '2026-12-12T10:00:00.000Z',
  },
];

export const INITIAL_STORE_SETTINGS: StoreSettings = {
  storeName: 'RH GADGET POINT',
  tagline: 'SMART TECH • BETTER LIFE',
  whatsappNumber: '8801700000000',
  contactPhone: '+880 1700-000000',
  contactEmail: 'rhgadgetpoint@gmail.com',
  storeAddress: 'Level 4, Tech Zone, Bashundhara City, Panthapath, Dhaka 1205',
  deliveryFeeDhaka: 70,
  deliveryFeeOutside: 130,
  freeDeliveryThreshold: 5000,
  serviceHours: 'Daily 10:00 AM – 9:30 PM (BST)',
};

export const BD_DISTRICT_THANAS: Record<string, string[]> = {
  Dhaka: [
    'Dhanmondi',
    'Gulshan',
    'Banani',
    'Uttara',
    'Mirpur',
    'Mohammadpur',
    'Motijheel',
    'Badda',
    'Bashundhara R/A',
    'Tejgaon',
    'Farmgate',
    'Panthapath',
    'Shahbagh',
    'Ramna',
    'Paltan',
    'Khilgaon',
    'Rampura',
    'Malibagh',
    'Jatrabari',
    'Wari',
    'Lalbagh',
    'Savar',
    'Keraniganj',
    'Dohar',
    'Nawabganj',
    'Dhamrai',
  ],
  Chattogram: [
    'Kotwali',
    'Panchlaish',
    'Nasirabad',
    'Agrabad / Double Mooring',
    'Halishahar',
    'Khulshi',
    'Pahartali',
    'Patenga',
    'Chandgaon',
    'Bakalia',
    'Bayazid',
    'Sitakunda',
    'Hathazari',
    'Patiya',
    'Anwara',
    'Mirsharai',
    'Raozan',
    'Rangunia',
    'Boalkhali',
  ],
  Gazipur: ['Gazipur Sadar', 'Tongi', 'Joydebpur', 'Kaliakoir', 'Kaliganj', 'Kapasia', 'Sreepur'],
  Narayanganj: ['Narayanganj Sadar', 'Fatullah', 'Siddhirganj', 'Bandar', 'Araihazar', 'Rupganj', 'Sonargaon'],
  Sylhet: ['Sylhet Sadar', 'Zindabazar', 'Amberkhana', 'Shahporan', 'South Surma', 'Beanibazar', 'Bishwanath', 'Golapganj', 'Jaintiapur', 'Kanaighat', 'Companiganj'],
  Rajshahi: ['Boalia', 'Motihar', 'Rajpara', 'Shah Makhdum', 'Paba', 'Bagha', 'Bagmara', 'Charghat', 'Durgapur', 'Godagari', 'Puthia', 'Tanore'],
  Khulna: ['Khulna Sadar', 'Sonadanga', 'Khalishpur', 'Daulatpur', 'Khan Jahan Ali', 'Batiaghata', 'Dacope', 'Dumuria', 'Fultala', 'Koyra', 'Paikgachha', 'Rupsha', 'Terokhada'],
  Barishal: ['Barishal Sadar', 'Kotwali', 'Airport', 'Bandar', 'Agailjhara', 'Babuganj', 'Bakerganj', 'Banaripara', 'Gaurnadi', 'Hizla', 'Mehendiganj', 'Muladi', 'Wazirpur'],
  Rangpur: ['Rangpur Sadar', 'Kotwali', 'Tajhat', 'Badarganj', 'Gangachhara', 'Kaunia', 'Mithapukur', 'Pirgachha', 'Pirganj', 'Taraganj'],
  Mymensingh: ['Mymensingh Sadar', 'Bhaluka', 'Dhobaura', 'Fulbaria', 'Gaffargaon', 'Gauripur', 'Haluaghat', 'Ishwarganj', 'Muktagachha', 'Nandail', 'Phulpur', 'Trishal'],
  Cumilla: ['Cumilla Sadar', 'Sadar Dakshin', 'Kandirpar', 'Barura', 'Brahmanpara', 'Burichang', 'Chandina', 'Chauddagram', 'Daudkandi', 'Debidwar', 'Homna', 'Laksam', 'Muradnagar', 'Nangalkot'],
  Bogura: ['Bogura Sadar', 'Adamdighi', 'Dhunat', 'Dhupchanchia', 'Gabtali', 'Kahaloo', 'Nandigram', 'Sariakandi', 'Shajahanpur', 'Sherpur', 'Shibganj', 'Sonatala'],
  'Cox’s Bazar': ['Cox’s Bazar Sadar', 'Chakaria', 'Kutubdia', 'Maheshkhali', 'Pekua', 'Ramu', 'Teknaf', 'Ukhiya'],
  Jessore: ['Jashore Sadar', 'Abhaynagar', 'Bagherpara', 'Chaugachha', 'Jhikargachha', 'Keshabpur', 'Manirampur', 'Sharsha'],
  Tangail: ['Tangail Sadar', 'Basail', 'Bhuapur', 'Delduar', 'Dhanbari', 'Ghatail', 'Gopalpur', 'Kalihati', 'Madhupur', 'Mirzapur', 'Nagarpur', 'Sakhipur'],
  Narsingdi: ['Narsingdi Sadar', 'Belabo', 'Monohardi', 'Palash', 'Raipura', 'Shibpur'],
  Feni: ['Feni Sadar', 'Chhagalnaiya', 'Daganbhuiyan', 'Fulgazi', 'Parshuram', 'Sonagazi'],
  Noakhali: ['Noakhali Sadar (Maijdee)', 'Begumganj', 'Chatkhil', 'Companiganj', 'Hatiya', 'Kabirhat', 'Senbagh', 'Sonaimuri', 'Subarnachar'],
  Brahmanbaria: ['Brahmanbaria Sadar', 'Akhaura', 'Ashuganj', 'Bancharampur', 'Bijoynagar', 'Kasba', 'Nabinagar', 'Nasirnagar', 'Sarail'],
  Dinajpur: ['Dinajpur Sadar', 'Birampur', 'Birganj', 'Biral', 'Bochaganj', 'Chirirbandar', 'Fulbari', 'Ghoraghat', 'Hakimpur', 'Kaharole', 'Khansama', 'Nawabganj', 'Parbatipur'],
  Kushtia: ['Kushtia Sadar', 'Bheramara', 'Daulatpur', 'Khoksa', 'Kumarkhali', 'Mirpur'],
  Pabna: ['Pabna Sadar', 'Atgharia', 'Bera', 'Bhangura', 'Chatmohar', 'Faridpur', 'Ishwardi', 'Santhia', 'Sujanagar'],
  Sirajganj: ['Sirajganj Sadar', 'Belkuchi', 'Chauhali', 'Kamarkhanda', 'Kazipur', 'Raiganj', 'Shahjadpur', 'Tarash', 'Ullahpara'],
  Faridpur: ['Faridpur Sadar', 'Alfadanga', 'Bhanga', 'Boalmari', 'Charbhadrasan', 'Madhukhali', 'Nagarkanda', 'Sadarpur', 'Saltha'],
  Jamalpur: ['Jamalpur Sadar', 'Baksiganj', 'Dewanganj', 'Islampur', 'Madarganj', 'Melandaha', 'Sarishabari'],
  Kishoreganj: ['Kishoreganj Sadar', 'Austagram', 'Bajitpur', 'Bhairab', 'Hossainpur', 'Itna', 'Karimganj', 'Katiadi', 'Kuliarchar', 'Mithamain', 'Nikli', 'Pakundia', 'Tarail'],
  Manikganj: ['Manikganj Sadar', 'Daulatpur', 'Ghior', 'Harirampur', 'Saturia', 'Shibalaya', 'Singair'],
  Munshiganj: ['Munshiganj Sadar', 'Gazaria', 'Lohajang', 'Sirajdikhan', 'Sreenagar', 'Tongibari'],
  Moulvibazar: ['Moulvibazar Sadar', 'Barlekha', 'Juri', 'Kamalganj', 'Kulaura', 'Rajnagar', 'Sreemangal'],
  Habiganj: ['Habiganj Sadar', 'Ajmiriganj', 'Bahubal', 'Baniyachong', 'Chunarughat', 'Lakhai', 'Madhabpur', 'Nabiganj', 'Shayestaganj'],
  Sunamganj: ['Sunamganj Sadar', 'Bishwamvarpur', 'Chhatak', 'Dakshin Sunamganj', 'Derai', 'Dharampasha', 'Dowarabazar', 'Jagannathpur', 'Jamalganj', 'Sullah', 'Tahirpur'],
  Satkhira: ['Satkhira Sadar', 'Assasuni', 'Debhata', 'Kalaroa', 'Kaliganj', 'Shyamnagar', 'Tala'],
  Bagerhat: ['Bagerhat Sadar', 'Chitalmari', 'Fakirhat', 'Kachua', 'Mollahat', 'Mongla', 'Morrelganj', 'Rampal', 'Sarankhola'],
  Patuakhali: ['Patuakhali Sadar', 'Bauphal', 'Dashmina', 'Dumki', 'Galachipa', 'Kalapara', 'Mirzaganj', 'Rangabali'],
  Bhola: ['Bhola Sadar', 'Burhanuddin', 'Char Fasson', 'Daulatkhan', 'Lalmohan', 'Manpura', 'Tazumuddin'],
  Chandpur: ['Chandpur Sadar', 'Faridganj', 'Haimchar', 'Hajiganj', 'Kachua', 'Matlab Dakshin', 'Matlab Uttar', 'Shahrasti'],
  Lakshmipur: ['Lakshmipur Sadar', 'Kamalnagar', 'Raipur', 'Ramganj', 'Ramgati'],
  Rangamati: ['Rangamati Sadar', 'Baghaichhari', 'Barkal', 'Belaichhari', 'Juraichhari', 'Kaptai', 'Kawkhali', 'Langadu', 'Naniarchar', 'Rajasthali'],
  Bandarban: ['Bandarban Sadar', 'Alikadam', 'Lama', 'Naikhongchhari', 'Rowangchhari', 'Ruma', 'Thanchi'],
  Khagrachhari: ['Khagrachhari Sadar', 'Dighinala', 'Guimara', 'Lakshmichhari', 'Mahalchhari', 'Manikchhari', 'Matiranga', 'Panchhari', 'Ramgarh'],
  Gopalganj: ['Gopalganj Sadar', 'Kashiani', 'Kotalipara', 'Muksudpur', 'Tungipara'],
  Madaripur: ['Madaripur Sadar', 'Kalkini', 'Rajoir', 'Shibchar'],
  Shariatpur: ['Shariatpur Sadar', 'Bhedarganj', 'Damudya', 'Gosairhat', 'Naria', 'Zajira'],
  Rajbari: ['Rajbari Sadar', 'Baliakandi', 'Goalandaghat', 'Kalukhali', 'Pangsha'],
  Netrokona: ['Netrokona Sadar', 'Atpara', 'Barhatta', 'Durgapur', 'Kalmakanda', 'Kendua', 'Khaliajuri', 'Madan', 'Mohanganj', 'Purbadhala'],
  Sherpur: ['Sherpur Sadar', 'Jhenaigati', 'Nakla', 'Nalitabari', 'Sreebardi'],
  Naogaon: ['Naogaon Sadar', 'Atrai', 'Badalgachhi', 'Dhamoirhat', 'Manda', 'Mohadevpur', 'Niamatpur', 'Patnitala', 'Porsha', 'Raninagar', 'Sapahar'],
  Natore: ['Natore Sadar', 'Bagatipara', 'Baraigram', 'Gurudaspur', 'Lalpur', 'Naldanga', 'Singra'],
  Chapainawabganj: ['Chapainawabganj Sadar', 'Bholahat', 'Gomastapur', 'Nachole', 'Shibganj'],
  Joypurhat: ['Joypurhat Sadar', 'Akkelpur', 'Kalai', 'Khetlal', 'Panchbibi'],
  Gaibandha: ['Gaibandha Sadar', 'Fulchhari', 'Gobindaganj', 'Palashbari', 'Sadullapur', 'Saghata', 'Sundarganj'],
  Kurigram: ['Kurigram Sadar', 'Bhurungamari', 'Char Rajibpur', 'Chilmari', 'Nageshwari', 'Phulbari', 'Rajarhat', 'Raomari', 'Ulipur'],
  Lalmonirhat: ['Lalmonirhat Sadar', 'Aditmari', 'Hatibandha', 'Kaliganj', 'Patgram'],
  Nilphamari: ['Nilphamari Sadar', 'Dimla', 'Domar', 'Jaldhaka', 'Kishoreganj', 'Saidpur'],
  Panchagarh: ['Panchagarh Sadar', 'Atwari', 'Boda', 'Debiganj', 'Tetulia'],
  Thakurgaon: ['Thakurgaon Sadar', 'Baliadangi', 'Haripur', 'Pirganj', 'Ranisankail'],
  Chuadanga: ['Chuadanga Sadar', 'Alamdanga', 'Damurhuda', 'Jibannagar'],
  Jhenaidah: ['Jhenaidah Sadar', 'Harinakunda', 'Kaliganj', 'Kotchandpur', 'Maheshpur', 'Shailkupa'],
  Magura: ['Magura Sadar', 'Mohammadpur', 'Shalikha', 'Sreepur'],
  Meherpur: ['Meherpur Sadar', 'Gangni', 'Mujibnagar'],
  Narail: ['Narail Sadar', 'Kalia', 'Lohagara'],
  Jhalokati: ['Jhalokati Sadar', 'Kathalia', 'Nalchity', 'Rajapur'],
  Pirojpur: ['Pirojpur Sadar', 'Bhandaria', 'Kawkhali', 'Mathbaria', 'Nazirpur', 'Nesarabad', 'Indurkani'],
  Barguna: ['Barguna Sadar', 'Amtali', 'Bamna', 'Betagi', 'Patharghata', 'Taltali'],
};

export const BD_DISTRICTS: string[] = Object.keys(BD_DISTRICT_THANAS).sort((a, b) =>
  a === 'Dhaka' ? -1 : b === 'Dhaka' ? 1 : a.localeCompare(b)
);

export function getThanasForDistrict(district: string): string[] {
  return BD_DISTRICT_THANAS[district] || [`${district} Sadar`, 'City / Municipality Area'];
}

export function calculateDiscountPercent(price: number, oldPrice: number): number {
  if (!oldPrice || oldPrice <= price || price <= 0) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString('en-US')}`;
}

export function validateBangladeshPhone(raw: string): { valid: boolean; normalized: string } {
  const cleaned = raw.replace(/[\s\-()]/g, '');
  const match = cleaned.match(/^(?:\+?88)?(01[3-9]\d{8})$/);
  if (!match) {
    return { valid: false, normalized: cleaned };
  }
  return { valid: true, normalized: `88${match[1]}` };
}

export function validateWhatsAppStoreNumber(raw: string): { valid: boolean; normalized: string } {
  const digits = raw.replace(/\D/g, '');
  if (/^8801[3-9]\d{8}$/.test(digits)) {
    return { valid: true, normalized: digits };
  }
  if (/^01[3-9]\d{8}$/.test(digits)) {
    return { valid: true, normalized: `88${digits}` };
  }
  if (/^\d{10,15}$/.test(digits)) {
    return { valid: true, normalized: digits };
  }
  return { valid: false, normalized: digits };
}
