import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { UnitCard } from '../UnitCard';
import { Unit } from '../../types';

describe('UnitCard Component', () => {
  const mockUnit: Unit = {
    id: 'unit-1',
    code: 'TAILORING',
    name: 'Tailoring Unit',
    slug: 'tailoring-unit',
    description: 'Lab coats, uniforms, corporate outfits, custom sewing.',
    isActive: true,
    allowsCustomOrders: true,
    allowsAppointments: true,
    location: 'Sports Complex Take Off Campus',
  };

  it('renders unit name and description', () => {
    render(
      <BrowserRouter>
        <UnitCard unit={mockUnit} />
      </BrowserRouter>
    );

    expect(screen.getByText('Tailoring Unit')).toBeInTheDocument();
    expect(screen.getByText(/Lab coats, uniforms/)).toBeInTheDocument();
    expect(screen.getByText('Custom Orders')).toBeInTheDocument();
    expect(screen.getByText('Bookings')).toBeInTheDocument();
  });
});

