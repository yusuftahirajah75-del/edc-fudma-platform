import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { ProductCard } from '../ProductCard';
import { AuthProvider } from '../../features/auth/AuthContext';
import { CartProvider } from '../../features/cart/CartContext';
import { Product } from '../../types';

describe('ProductCard Component', () => {
  const mockProduct: Product = {
    id: 'prod-1',
    unitId: 'unit-1',
    name: 'Official FUDMA Science Lab Coat',
    slug: 'fudma-science-lab-coat',
    sku: 'TAIL-LC-001',
    basePrice: 6500,
    isQuotationOnly: false,
    preparationTimeDays: 2,
    description: 'High quality cotton lab coat',
    images: [{ url: 'https://images.unsplash.com/photo-labcoat', altText: 'Science Lab Coat Front View', isPrimary: true }],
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

  it('renders product details and price', () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <ProductCard product={mockProduct} />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    );

    expect(screen.getByText('Official FUDMA Science Lab Coat')).toBeInTheDocument();
    expect(screen.getByText('Tailoring Unit')).toBeInTheDocument();
    expect(screen.getByText(/6,500/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
  });

  it('renders primary product image and alt text', () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <ProductCard product={mockProduct} />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    );

    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', 'https://images.unsplash.com/photo-labcoat');
    expect(img).toHaveAttribute('alt', 'Science Lab Coat Front View');
  });

  it('falls back to unit-specific image when product has no images', () => {
    const productNoImages: Product = {
      ...mockProduct,
      images: []
    };

    render(
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <ProductCard product={productNoImages} />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    );

    const img = screen.getByRole('img');
    expect(img.getAttribute('src')).toBeTruthy();
    expect(img.getAttribute('src')).not.toContain('photo-1523275335684-37898b6baf30');
  });
});
