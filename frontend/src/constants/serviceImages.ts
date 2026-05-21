/** Локальные изображения услуг (public/images/services) */
export const SERVICE_IMAGES: Record<string, string> = {
  Диван: '/images/services/divan.jpg',
  Кресло: '/images/services/kreslo.jpg',
  Шкаф: '/images/services/shkaf.jpg',
  Стол: '/images/services/stol.jpg',
  Кровать: '/images/services/krovat.jpg',
  Другое: '/images/services/drugoe.jpg',
};

export const FALLBACK_SERVICE_IMAGE = '/images/services/drugoe.jpg';

export const getServiceImage = (name: string, imageUrl?: string | null): string =>
  imageUrl || SERVICE_IMAGES[name] || FALLBACK_SERVICE_IMAGE;
