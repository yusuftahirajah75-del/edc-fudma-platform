import { describe, it, expect } from 'vitest';
import {
  getProductPrimaryImage,
  getProductGalleryImages,
  getProductImageAlt,
  getUnitFallbackImage,
  UNIT_FALLBACK_IMAGES,
  EDC_DEFAULT_FALLBACK_IMAGE
} from '../productImages';
import { Product } from '../../types';

describe('productImages Library', () => {
  const sampleProduct: Product = {
    id: 'prod-tail-1',
    unitId: 'unit-1',
    name: 'Official FUDMA Science Lab Coat',
    slug: 'fudma-science-lab-coat',
    sku: 'TAIL-LC-001',
    basePrice: 6500,
    isQuotationOnly: false,
    preparationTimeDays: 2,
    description: 'High quality cotton lab coat',
    images: [
      {
        url: 'https://images.unsplash.com/photo-secondary',
        altText: 'Secondary View',
        isPrimary: false,
        sortOrder: 1
      },
      {
        url: 'https://images.unsplash.com/photo-primary',
        altText: 'Primary Showcase View',
        isPrimary: true,
        sortOrder: 0
      }
    ],
    variants: [],
    unit: {
      id: 'unit-1',
      code: 'TAILORING',
      name: 'Tailoring Unit',
      slug: 'tailoring-unit',
      description: 'Tailoring',
      isActive: true,
    },
    createdAt: new Date().toISOString(),
  };

  it('selects the designated isPrimary image as primary', () => {
    const primary = getProductPrimaryImage(sampleProduct);
    expect(primary).toBe('https://images.unsplash.com/photo-primary');
  });

  it('falls back to the first available image if isPrimary is not set', () => {
    const productWithoutPrimary: Product = {
      ...sampleProduct,
      images: [
        { url: 'https://images.unsplash.com/first-photo', isPrimary: false, sortOrder: 0 },
        { url: 'https://images.unsplash.com/second-photo', isPrimary: false, sortOrder: 1 }
      ]
    };
    const primary = getProductPrimaryImage(productWithoutPrimary);
    expect(primary).toBe('https://images.unsplash.com/first-photo');
  });

  it('falls back to the official unit image when product has no images', () => {
    const productNoImages: Product = {
      ...sampleProduct,
      images: []
    };
    const primary = getProductPrimaryImage(productNoImages);
    expect(primary).toBe(UNIT_FALLBACK_IMAGES['TAILORING']);
    expect(primary).not.toContain('photo-1523275335684-37898b6baf30');
  });

  it('returns appropriate fallbacks for all 7 official EDC business units', () => {
    const units = ['TAILORING', 'BAKERY', 'HAIR_MAKING', 'PRINTING', 'PASSPORT', 'SHOE_BAG', 'BEDDING'];
    for (const u of units) {
      const fallback = getUnitFallbackImage(u);
      expect(fallback).toBeTruthy();
      expect(fallback.startsWith('https://images.unsplash.com/')).toBe(true);
      expect(fallback).not.toContain('photo-1523275335684-37898b6baf30');
    }
  });

  it('sorts gallery images with primary photo first', () => {
    const gallery = getProductGalleryImages(sampleProduct);
    expect(gallery).toHaveLength(2);
    expect(gallery[0]).toBe('https://images.unsplash.com/photo-primary');
    expect(gallery[1]).toBe('https://images.unsplash.com/photo-secondary');
  });

  it('extracts alt text correctly from primary image or product name', () => {
    const altWithImage = getProductImageAlt(sampleProduct);
    expect(altWithImage).toBe('Primary Showcase View');

    const productWithoutAlt: Product = {
      ...sampleProduct,
      images: [{ url: 'https://example.com/img.jpg', isPrimary: true, altText: null }]
    };
    const altFallback = getProductImageAlt(productWithoutAlt);
    expect(altFallback).toBe('Official FUDMA Science Lab Coat');
  });
});

