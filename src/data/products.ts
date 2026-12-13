export interface ProductLook {
  index: number;
  id: string;
  variantIds: { size: 'L' | '2XL'; id: number }[];
  lookNumberLabel: string;
  shortTitle: string;
  name: string;
  color: string;
  price: number;
  sizes: ('L' | '2XL')[];
  modelImage640: string;
  modelImageFull: string;
  thumbImage: string;
  pin: {
    x: number;
    y: number;
  };
}

export const WHATSAPP_NUMBER = '201114979913';

export const PRODUCT_LOOKS: ProductLook[] = [
  {
    index: 0,
    id: 'double-zip-butterfly-black',
    variantIds: [
      { size: 'L', id: 1011 },
      { size: '2XL', id: 1012 },
    ],
    lookNumberLabel: '01',
    shortTitle: 'زنط الفراشة أسود',
    name: 'جاكت دبل سوسته زنط الفراشه مستورد',
    color: 'أسود',
    price: 550,
    sizes: ['L', '2XL'],
    modelImage640: '/assets/runway/look-1-640.webp',
    modelImageFull: '/assets/runway/look-1.webp',
    thumbImage: '/assets/runway/look-1-thumb.webp',
    pin: { x: 50, y: 36 },
  },
  {
    index: 1,
    id: 'imported-round-pink',
    variantIds: [
      { size: 'L', id: 1021 },
      { size: '2XL', id: 1022 },
    ],
    lookNumberLabel: '02',
    shortTitle: 'رواند مستورد',
    name: 'رواند مستورد',
    color: '—',
    price: 300,
    sizes: ['L', '2XL'],
    modelImage640: '/assets/runway/look-2-640.webp',
    modelImageFull: '/assets/runway/look-2.webp',
    thumbImage: '/assets/runway/look-2-thumb.webp',
    pin: { x: 50, y: 36 },
  },
  {
    index: 2,
    id: 'nik-tracksuit',
    variantIds: [
      { size: 'L', id: 1031 },
      { size: '2XL', id: 1032 },
    ],
    lookNumberLabel: '03',
    shortTitle: 'ترنج NIK',
    name: 'ترنج NIK',
    color: '—',
    price: 450,
    sizes: ['L', '2XL'],
    modelImage640: '/assets/runway/look-3-640.webp',
    modelImageFull: '/assets/runway/look-3.webp',
    thumbImage: '/assets/runway/look-3-thumb.webp',
    pin: { x: 50, y: 37 },
  },
  {
    index: 3,
    id: 'double-zip-butterfly-white',
    variantIds: [
      { size: 'L', id: 1041 },
      { size: '2XL', id: 1042 },
    ],
    lookNumberLabel: '04',
    shortTitle: 'زنط الفراشة أبيض',
    name: 'جاكت دبل سوسته زنط الفراشه مستورد',
    color: 'أبيض',
    price: 550,
    sizes: ['L', '2XL'],
    modelImage640: '/assets/runway/look-4-640.webp',
    modelImageFull: '/assets/runway/look-4.webp',
    thumbImage: '/assets/runway/look-4-thumb.webp',
    pin: { x: 50, y: 36 },
  },
  {
    index: 4,
    id: 'spider-jacket',
    variantIds: [
      { size: 'L', id: 1051 },
      { size: '2XL', id: 1052 },
    ],
    lookNumberLabel: '05',
    shortTitle: 'جاكت العنكبوت',
    name: 'جاكت العنكبوت',
    color: '—',
    price: 450,
    sizes: ['L', '2XL'],
    modelImage640: '/assets/runway/look-5-640.webp',
    modelImageFull: '/assets/runway/look-5.webp',
    thumbImage: '/assets/runway/look-5-thumb.webp',
    pin: { x: 50, y: 38 },
  },
  {
    index: 5,
    id: 'imported-embroidered-tshirt',
    variantIds: [
      { size: 'L', id: 1061 },
      { size: '2XL', id: 1062 },
    ],
    lookNumberLabel: '06',
    shortTitle: 'تيشرت تطريز مستورد',
    name: 'تيشرت تطريز مستورد',
    color: '—',
    price: 600,
    sizes: ['L', '2XL'],
    modelImage640: '/assets/runway/look-6-640.webp',
    modelImageFull: '/assets/runway/look-6.webp',
    thumbImage: '/assets/runway/look-6-thumb.webp',
    pin: { x: 50, y: 35 },
  },
];

export function formatEGP(amount: number): string {
  return `${amount.toLocaleString('en-US')} ج.م`;
}

export function findProductVariant(variantId: number): {
  product: ProductLook;
  size: 'L' | '2XL';
} | null {
  for (const product of PRODUCT_LOOKS) {
    const match = product.variantIds.find((v) => v.id === variantId);
    if (match) {
      return { product, size: match.size };
    }
  }
  return null;
}
