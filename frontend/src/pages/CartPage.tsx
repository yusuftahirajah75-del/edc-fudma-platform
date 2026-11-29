import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../features/cart/CartContext';
import { useAuth } from '../features/auth/AuthContext';
import { formatNGN } from '../lib/utils';
import {
  getProductPrimaryImage,
  getProductImageAlt,
  handleImageError,
  getUnitFallbackImage
} from '../lib/productImages';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Badge } from '../components/Badge';
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck, MapPin } from 'lucide-react';

export const CartPage: React.FC = () => {
  const { items, itemCount, subtotal, updateItemQuantity, removeItem, clearCart, isLoading } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  if (items.length === 0) {
    return (
      <div className="py-20 max-w-2xl mx-auto px-4">
        <EmptyState
          icon={<ShoppingBag className="w-10 h-10 text-slate-400" />}
          title="Your Shopping Cart is Empty"
          description="Explore our seven official EDC business units for verified campus lab coats, bakery pastries, printing, and custom goods."
          actionLabel="Browse Products"
          actionHref="/products"
        />
      </div>
    );
  }

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-slate-900">
            Shopping Cart ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review your EDC products before proceeding to checkout.
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-semibold text-fudma-red hover:underline flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Cart</span>
        </button>
      </div>

      {/* Cart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Items list */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => {
            const product = item.product;
            const primaryImg = getProductPrimaryImage(product);
            const imageAlt = getProductImageAlt(product);
            const unitFallback = getUnitFallbackImage(product?.unit?.code || product?.unit?.slug);

            return (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={primaryImg}
                    alt={imageAlt}
                    onError={(e) => handleImageError(e, unitFallback)}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover bg-slate-50 flex-shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="gold" size="sm">
                        {product?.unit?.name || 'EDC Unit'}
                      </Badge>
                      {item.variant && (
                        <span className="text-[11px] text-slate-500 font-medium">
                          Variant: {item.variant.name}
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/products/${product?.slug}`}
                      className="text-sm font-bold text-slate-900 hover:text-fudma-green-700 font-heading block mt-1"
                    >
                      {product?.name || 'EDC Product'}
                    </Link>

                    {item.customizationNotes && (
                      <p className="text-[11px] text-slate-500 mt-0.5 italic">
                        Note: "{item.customizationNotes}"
                      </p>
                    )}

                    <span className="text-xs font-bold text-fudma-green-800 block mt-1">
                      {formatNGN(item.unitPrice)} each
                    </span>
                  </div>
                </div>

                {/* Quantity and Actions */}
                <div className="flex items-center justify-between w-full sm:w-auto gap-4 self-end sm:self-center">
                  <div className="flex items-center rounded-lg border border-slate-300 bg-slate-50 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                      className="text-slate-600 hover:text-slate-900 px-2 text-sm font-bold"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold text-slate-900 px-2">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                      className="text-slate-600 hover:text-slate-900 px-2 text-sm font-bold"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-extrabold text-slate-900 font-heading block">
                      {formatNGN(item.subtotal)}
                    </span>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-[11px] text-fudma-red hover:underline inline-flex items-center gap-1 mt-0.5"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Order Summary */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold font-heading text-slate-900 pb-3 border-b border-slate-100">
              Order Summary
            </h2>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({itemCount} items):</span>
                <span className="font-semibold text-slate-900">{formatNGN(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Sports Complex Pickup:</span>
                <span className="font-semibold text-emerald-700">Free</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Campus Delivery:</span>
                <span className="text-slate-500">Calculated at checkout</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
              <span className="text-sm font-bold text-slate-900 font-heading">Total Estimate:</span>
              <span className="text-xl font-black text-fudma-green-800 font-heading">
                {formatNGN(subtotal)}
              </span>
            </div>

            <Button
              size="lg"
              variant="primary"
              className="w-full mt-4"
              onClick={handleProceedToCheckout}
              disabled={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Proceed to Checkout
            </Button>

            {!isAuthenticated && (
              <p className="text-[11px] text-slate-500 text-center">
                You will be prompted to sign in or register so your order can be tracked.
              </p>
            )}
          </div>

          {/* Pickup Hub Assurance */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 space-y-2">
            <div className="flex items-center gap-2 text-fudma-green-800 font-bold">
              <MapPin className="w-4 h-4 text-fudma-gold" />
              <span>Official Campus Collection Hub</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Standard pickup is located at the Sports Complex Take Off Campus, Federal University Dutsin-Ma.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

