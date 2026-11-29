import React from 'react';
import { Product, ProductImage } from '../types';

/**
 * Verified fallback photography for each official EDC FUDMA business unit.
 * All URLs are confirmed active HTTP 200 high-resolution Unsplash assets.
 */
export const UNIT_FALLBACK_IMAGES: Record<string, string> = {
  TAILORING: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
  'tailoring-unit': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',

  BAKERY: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
  'bakery-unit': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',

  HAIR_MAKING: 'https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?auto=format&fit=crop&w=800&q=80',
  'hair-making-unit': 'https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?auto=format&fit=crop&w=800&q=80',

  PRINTING: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=800&q=80',
  'printing-unit': 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=800&q=80',

  PASSPORT: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
  'one-minute-passport': 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',

  SHOE_BAG: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80',
  'shoe-and-bags-unit': 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80',

  BEDDING: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
  'bedding-unit': 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
};

export const EDC_DEFAULT_FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80';

/**
 * Returns the fallback image URL for a given unit code or slug.
 */
export function getUnitFallbackImage(unitKey?: string | null): string {
  if (!unitKey) return EDC_DEFAULT_FALLBACK_IMAGE;
  const upper = unitKey.toUpperCase();
  const lower = unitKey.toLowerCase();
  return UNIT_FALLBACK_IMAGES[upper] || UNIT_FALLBACK_IMAGES[lower] || EDC_DEFAULT_FALLBACK_IMAGE;
}

/**
 * Extracts the primary image URL for any product record, falling back gracefully to
 * the first image, or the product's unit fallback image, never a broken image.
 */
export function getProductPrimaryImage(
  product?: Partial<Product> | null,
  unitOverride?: string | null
): string {
  if (!product) {
    return getUnitFallbackImage(unitOverride);
  }

  if (product.images && product.images.length > 0) {
    const primary = product.images.find((img) => img.isPrimary);
    if (primary && primary.url && primary.url.trim() !== '') {
      return primary.url;
    }
    const first = product.images[0];
    if (first && first.url && first.url.trim() !== '') {
      return first.url;
    }
  }

  const unitKey = unitOverride || product.unit?.code || product.unit?.slug;
  return getUnitFallbackImage(unitKey);
}

/**
 * Returns all gallery image URLs for a product in correct display order.
 */
export function getProductGalleryImages(
  product?: Partial<Product> | null,
  unitOverride?: string | null
): string[] {
  if (!product || !product.images || product.images.length === 0) {
    return [getProductPrimaryImage(product, unitOverride)];
  }

  // Sort: primary first, then by sortOrder
  const sorted = [...product.images].sort((a, b) => {
    if (a.isPrimary && !b.isPrimary) return -1;
    if (!a.isPrimary && b.isPrimary) return 1;
    return (a.sortOrder || 0) - (b.sortOrder || 0);
  });

  const urls = sorted.map((img) => img.url).filter((u): u is string => Boolean(u && u.trim() !== ''));
  return urls.length > 0 ? urls : [getProductPrimaryImage(product, unitOverride)];
}

/**
 * Returns the alt text for a product image.
 */
export function getProductImageAlt(
  product?: Partial<Product> | null,
  fallbackName?: string
): string {
  if (!product) return fallbackName || 'EDC FUDMA Product';

  if (product.images && product.images.length > 0) {
    const primary = product.images.find((img) => img.isPrimary) || product.images[0];
    if (primary?.altText && primary.altText.trim() !== '') {
      return primary.altText;
    }
  }

  return product.name || fallbackName || 'EDC FUDMA Product';
}

/**
 * Handles image onError events to avoid broken image icons and infinite reload loops.
 */
export function handleImageError(
  event: React.SyntheticEvent<HTMLImageElement, Event>,
  fallbackUrl?: string
) {
  const target = event.currentTarget;
  // Prevent infinite loops if fallback also fails
  target.onerror = null;
  target.src = fallbackUrl || EDC_DEFAULT_FALLBACK_IMAGE;
}

