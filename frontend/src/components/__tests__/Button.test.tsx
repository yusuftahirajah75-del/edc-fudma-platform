import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Button } from '../Button';

describe('Button Component', () => {
  it('renders children correctly', () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
  });

  it('renders primary variant by default', () => {
    render(<Button>Primary Action</Button>);
    const btn = screen.getByRole('button');
    expect(btn.className).toContain('bg-fudma-green-700');
  });

  it('renders secondary variant with gold background', () => {
    render(<Button variant="secondary">Gold Button</Button>);
    const btn = screen.getByRole('button');
    expect(btn.className).toContain('bg-fudma-gold');
  });

  it('handles loading state properly', () => {
    render(<Button isLoading>Loading Action</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
  });
});

