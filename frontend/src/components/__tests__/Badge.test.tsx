import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Badge } from '../Badge';

describe('Badge Component', () => {
  it('renders badge text', () => {
    render(<Badge>Tailoring Unit</Badge>);
    expect(screen.getByText('Tailoring Unit')).toBeInTheDocument();
  });

  it('applies success variant classes', () => {
    render(<Badge variant="success">In Stock</Badge>);
    const badge = screen.getByText('In Stock');
    expect(badge.className).toContain('text-emerald-700');
  });

  it('applies gold variant classes', () => {
    render(<Badge variant="gold">Official</Badge>);
    const badge = screen.getByText('Official');
    expect(badge.className).toContain('bg-amber-100');
  });
});

