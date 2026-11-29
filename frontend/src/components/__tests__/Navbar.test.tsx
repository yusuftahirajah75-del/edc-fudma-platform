import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import { Navbar } from '../Navbar';
import { AuthProvider } from '../../features/auth/AuthContext';
import { CartProvider } from '../../features/cart/CartContext';

describe('Navbar Component', () => {
  it('displays the official FUDMA institutional slogan and contact phone', () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <Navbar />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    );

    expect(screen.getByText(/"OUR SKILLS, YOUR SOLUTIONS."/i)).toBeInTheDocument();
    expect(screen.getByText(/\+234 803 695 2915/i)).toBeInTheDocument();
    expect(screen.getByText(/Sports Complex Take Off Campus/i)).toBeInTheDocument();
  });
});

