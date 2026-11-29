import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { formatNGN } from '../lib/utils';
import {
  getProductPrimaryImage,
  getProductImageAlt,
  handleImageError,
  getUnitFallbackImage,
} from '../lib/productImages';
import { Badge } from './Badge';
import { Button } from './Button';
import { ShoppingCart, FileText, Check } from 'lucide-react';
import { useCart } from '../features/cart/CartContext';

export interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addItem, isLoading } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const primaryImage = getProductPrimaryImage(product);
  const imageAlt = getProductImageAlt(product);
  const unitFallback = getUnitFallbackImage(product.unit?.code || product.unit?.slug);

  const inStock = product.inventory ? product.inventory.quantityOnHand > 0 : true;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await addItem(product, null, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-fudma-green-400 hover:shadow-[0_16px_36px_rgba(11,79,38,0.10)]">
      {/* Image Thumbnail */}
      <Link
        to={`/products/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100"
      >
        <img
          src={primaryImage}
          alt={imageAlt}
          onError={(e) => handleImageError(e, unitFallback)}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Unit Tag badge */}
        <div className="absolute top-3 left-3">
          <Badge variant="gold" size="sm" className="shadow-sm">
            {product.unit?.name || 'EDC Unit'}
          </Badge>
        </div>

        {/* Stock / Quotation Tag */}
        <div className="absolute top-3 right-3">
          {product.isQuotationOnly ? (
            <Badge variant="info" size="sm">
              Quotation Required
            </Badge>
          ) : inStock ? (
            <Badge variant="success" size="sm">
              In Stock
            </Badge>
          ) : (
            <Badge variant="danger" size="sm">
              Out of Stock
            </Badge>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        {product.category && (
          <span className="text-[10px] font-bold uppercase tracking-widest text-fudma-green-700">
            {product.category.name}
          </span>
        )}

        <Link to={`/products/${product.slug}`} className="mt-1">
          <h3 className="line-clamp-2 text-base font-extrabold text-slate-900 group-hover:text-fudma-green-700 font-heading transition-colors">
            {product.name}
          </h3>
        </Link>

        {product.shortDescription && (
          <p className="mt-1.5 line-clamp-2 text-xs text-slate-500 leading-relaxed">
            {product.shortDescription}
          </p>
        )}

        {/* Pricing & Actions */}
        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            {product.isQuotationOnly ? (
              <div>
                <span className="text-[11px] font-semibold text-slate-400">Custom Quote</span>
                <p className="text-sm font-extrabold text-fudma-blue">Request Price</p>
              </div>
            ) : (
              <div>
                {product.discountPrice ? (
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-black text-fudma-green-800">
                      {formatNGN(product.discountPrice)}
                    </span>
                    <span className="text-xs text-slate-400 line-through">
                      {formatNGN(product.basePrice)}
                    </span>
                  </div>
                ) : (
                  <span className="text-base font-black text-fudma-green-800">
                    {formatNGN(product.basePrice)}
                  </span>
                )}
                <p className="text-[10px] text-slate-400 font-medium">Official Campus Price</p>
              </div>
            )}
          </div>

          <div>
            {product.isQuotationOnly ? (
              <Link to={`/custom-orders?unit=${product.unit?.code}&product=${product.id}`}>
                <Button
                  size="sm"
                  variant="secondary"
                  className="rounded-xl"
                  leftIcon={<FileText className="w-3.5 h-3.5" />}
                >
                  Quote
                </Button>
              </Link>
            ) : (
              <Button
                size="sm"
                variant={justAdded ? 'secondary' : 'primary'}
                className="rounded-xl shadow-sm"
                onClick={handleAddToCart}
                isLoading={isLoading}
                disabled={!inStock}
                leftIcon={
                  justAdded ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <ShoppingCart className="w-3.5 h-3.5" />
                  )
                }
              >
                {justAdded ? 'Added' : 'Add'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
