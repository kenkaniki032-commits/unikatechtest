export interface Order {
  id: string;
  customer: string;
  date: string;
  total: string;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  email: string;
  phone: string;
  city: string;
  thana: string;
  fullLocation: string;
  email_sent?: boolean;
  paymentMethod: 'Cash on Delivery' | 'bKash' | 'Nagad' | 'Upay';
  transactionId?: string;
  items: { name: string, price: string, qty: number, image?: string }[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  specs: Record<string, string>;
  isSeasonal?: boolean;
  season?: 'Spring' | 'Summer' | 'Fall' | 'Winter' | 'None';
  ram?: string;
  rom?: string;
}

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Unika Pro X1',
    description: 'The ultimate workstation for creators and developers.',
    price: 1999.99,
    category: 'Laptops',
    image: 'https://picsum.photos/seed/laptop1/800/600',
    specs: {
      CPU: 'M3 Max Equivalent',
      RAM: '64GB',
      Storage: '2TB NVMe',
      Display: '16" Liquid Retina'
    }
  },
  {
    id: '2',
    name: 'Sonic Buds Ultra',
    description: 'Immersive spatial audio with industry-leading noise cancellation.',
    price: 249.99,
    category: 'Audio',
    image: 'https://picsum.photos/seed/audio1/800/600',
    specs: {
      Battery: '40 Hours',
      ANC: 'Adaptive',
      Waterproof: 'IPX4'
    }
  },
  {
    id: '3',
    name: 'Unika Phone 15',
    description: 'Redefining the smartphone experience with a titanium finish.',
    price: 999.99,
    category: 'Smartphones',
    image: 'https://picsum.photos/seed/phone1/800/600',
    specs: {
      Camera: '48MP Main',
      Chip: 'A17 Pro Equivalent',
      Screen: '6.7" OLED'
    }
  },
  {
    id: '4',
    name: 'Mechanical Key-G',
    description: 'Precision typing with hot-swappable mechanical switches.',
    price: 159.99,
    category: 'Accessories',
    image: 'https://picsum.photos/seed/keyboard1/800/600',
    specs: {
      Switches: 'Linear Red',
      Backlight: 'RGB',
      Connectivity: 'Tri-mode'
    }
  },
  {
    id: '5',
    name: 'Unika Watch S',
    description: 'Your health, always on your wrist.',
    price: 399.99,
    category: 'Accessories',
    image: 'https://picsum.photos/seed/watch1/800/600',
    specs: {
      Sensors: 'ECG, SpO2',
      Battery: '18 Hours',
      Case: 'Aluminum'
    }
  },
  {
    id: '6',
    name: 'Vision Pro Max',
    description: 'The future of spatial computing is here.',
    price: 3499.99,
    category: 'Accessories',
    image: 'https://picsum.photos/seed/vision1/800/600',
    specs: {
      Resolution: '4K per eye',
      OS: 'UnikaOS',
      Tracking: 'Eye & Hand'
    }
  },
  {
    id: '7',
    name: 'Eco-Charge Solar',
    description: 'Spring special: Ultra-efficient solar power bank for your outdoor adventures.',
    price: 89.99,
    category: 'Accessories',
    image: 'https://picsum.photos/seed/solar1/800/600',
    specs: {
      Capacity: '20000mAh',
      Panel: 'Monocrystalline',
      Ports: 'USB-C PD'
    },
    isSeasonal: true
  }
];
