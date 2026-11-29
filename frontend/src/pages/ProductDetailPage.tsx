import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productsService } from '../services/products.service';
import { Product, ProductVariant } from '../types';
import { useCart } from '../features/cart/CartContext';
import { formatNGN } from '../lib/utils';
import {
  getProductPrimaryImage,
  getProductGalleryImages,
  getProductImageAlt,
  handleImageError,
  getUnitFallbackImage
} from '../lib/productImages';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Spinner } from '../components/Spinner';
import { Alert } from '../components/Alert';
import {
  ShoppingCart,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Truck,
  MapPin,
  FileText,
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem, isLoading: cartLoading } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [customizationNotes, setCustomizationNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [addSuccess, setAddSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (!slug) return;
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await productsService.getBySlug(slug);
        if (res.success && res.data) {
          setProduct(res.data);
          if (res.data.variants && res.data.variants.length > 0) {
            setSelectedVariant(res.data.variants[0]);
          }
        } else {
          setError('Product not found');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load product details');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  const handleAddToCart = async () => {
    if (!product) return;
    try {
      await addItem(product, selectedVariant?.id || null, quantity, customizationNotes);
      setAddSuccess(true);
      setTimeout(() => setAddSuccess(false), 3000);
    } catch (err: any) {
      console.error('Add to cart failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex justify-center">
        <Spinner size="lg" label="Loading product specification..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="py-16 max-w-lg mx-auto px-4 text-center">
        <Alert type="error" title="Product Not Found">
          {error || 'The requested product could not be found.'}
        </Alert>
        <div className="mt-4">
          <Link to="/products">
            <Button variant="outline">Back to Catalog</Button>
          </Link>
        </div>
      </div>
    );
  }

  const unitFallback = getUnitFallbackImage(product.unit?.code || product.unit?.slug);
  const images = product.images && product.images.length > 0
    ? product.images
    : [{ id: 'fallback', url: unitFallback, isPrimary: true, altText: product.name }];

  const currentPrice = selectedVariant?.price
    ? Number(selectedVariant.price)
    : product.discountPrice
    ? Number(product.discountPrice)
    : Number(product.basePrice);

  const inStock = product.inventory ? product.inventory.quantityOnHand > 0 : true;

  const currentImageUrl = images[selectedImageIndex]?.url || unitFallback;
  const currentImageAlt = images[selectedImageIndex]?.altText || product.name;

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-fudma-green-700">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/products" className="hover:text-fudma-green-700">
          Products
        </Link>
        {product.unit && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/units/${product.unit.slug}`} className="hover:text-fudma-green-700">
              {product.unit.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="truncate max-w-[200px] text-slate-800 font-medium">{product.name}</span>
      </nav>

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left: Images */}
        <div className="space-y-4">
          <div className="aspect-square w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 relative shadow-sm">
            <img
              src={currentImageUrl}
              alt={currentImageAlt}
              onError={(e) => handleImageError(e, unitFallback)}
              className="w-full h-full object-cover object-center"
            />
            {product.isQuotationOnly && (
              <div className="absolute top-4 left-4">
                <Badge variant="info" size="md">
                  Quotation-Based Item
                </Badge>
              </div>
            )}
          </div>

          {/* Thumbnail row */}
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition flex-shrink-0 ${
                    selectedImageIndex === idx ? 'border-fudma-green-700 shadow-sm' : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.altText || `${product.name} thumbnail ${idx + 1}`}
                    onError={(e) => handleImageError(e, unitFallback)}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & Purchase Controls */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="gold" size="sm">
                {product.unit?.name || 'EDC Unit'}
              </Badge>
              {product.category && (
                <span className="text-xs text-slate-500 font-medium">
                  {product.category.name}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black font-heading text-slate-900 tracking-tight">
              {product.name}
            </h1>

            <p className="text-xs text-slate-400 mt-1 font-mono">SKU: {product.sku}</p>
          </div>

          {/* Price display */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            {product.isQuotationOnly ? (
              <div>
                <span className="text-xs font-semibold text-slate-500">Official Pricing Policy:</span>
                <p className="text-xl font-extrabold text-fudma-blue font-heading mt-1">
                  Quotation Required
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  This customized service or product is built strictly to client dimensions and specifications.
                  Submit your request to receive an approved price quote.
                </p>
              </div>
            ) : (
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-black text-fudma-green-800 font-heading">
                  {formatNGN(currentPrice)}
                </span>
                {product.discountPrice && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatNGN(product.basePrice)}
                  </span>
                )}
                <span className="text-xs text-slate-500">Official EDC Price</span>
              </div>
            )}
          </div>

          {/* Stock & Preparation Time */}
          <div className="flex items-center gap-6 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-fudma-gold flex-shrink-0" />
              <span>Est. Prep Time: <strong>{product.preparationTimeDays} business days</strong></span>
            </div>
            {!product.isQuotationOnly && (
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className={`w-4 h-4 ${inStock ? 'text-emerald-600' : 'text-red-500'}`} />
                <span>
                  {inStock
                    ? `In Stock (${product.inventory?.quantityOnHand || 'Available'})`
                    : 'Out of Stock'}
                </span>
              </div>
            )}
          </div>

          {/* Short Description */}
          {product.shortDescription && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {product.shortDescription}
            </p>
          )}

          {/* Variants Selector if available */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Select Variant / Size</label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map(v => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      selectedVariant?.id === v.id
                        ? 'border-fudma-green-700 bg-fudma-green-50 text-fudma-green-900 ring-2 ring-fudma-green-700/20'
                        : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {v.name} {v.price && `(${formatNGN(v.price)})`}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customization Notes */}
          {!product.isQuotationOnly && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Special Customization Instructions (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Preferred embroidery, size adjustment, or special delivery notes..."
                value={customizationNotes}
                onChange={e => setCustomizationNotes(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
              />
            </div>
          )}

          {/* Quantity & CTA */}
          {addSuccess && (
            <Alert type="success">
              Item added to your cart! You can view your cart or proceed to checkout.
            </Alert>
          )}

          {product.isQuotationOnly ? (
            <div className="space-y-3 pt-2">
              <Link to={`/custom-orders?unit=${product.unit?.code}&product=${product.id}`}>
                <Button size="lg" variant="secondary" className="w-full" leftIcon={<FileText className="w-5 h-5" />}>
                  Request Official Quotation
                </Button>
              </Link>
              <p className="text-center text-[11px] text-slate-500">
                A unit manager will review your submission and issue an itemized quotation within 24 hours.
              </p>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch gap-4 pt-2">
              {/* Quantity */}
              <div className="flex items-center rounded-xl border border-slate-300 bg-white px-3 py-2 w-32 justify-between">
                <button
                  type="button"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="text-slate-500 hover:text-slate-800 text-lg font-bold px-2"
                >
                  -
                </button>
                <span className="text-xs font-bold text-slate-900">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(q => q + 1)}
                  className="text-slate-500 hover:text-slate-800 text-lg font-bold px-2"
                >
                  +
                </button>
              </div>

              {/* Add to Cart */}
              <Button
                size="lg"
                variant="primary"
                className="flex-1"
                onClick={handleAddToCart}
                isLoading={cartLoading}
                disabled={!inStock}
                leftIcon={<ShoppingCart className="w-5 h-5" />}
              >
                Add to Cart • {formatNGN(currentPrice * quantity)}
              </Button>
            </div>
          )}

          {/* Institutional Trust Box */}
          <div className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-fudma-green-700 flex-shrink-0 mt-0.5" />
              <span>100% Official FUDMA Vocational Enterprise Product</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-fudma-gold flex-shrink-0 mt-0.5" />
              <span>Pickup Hub: Sports Complex Take Off Campus</span>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Full Details */}
      {product.description && (
        <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-base font-bold font-heading text-slate-900 mb-4">
            Product Description & Specifications
          </h2>
          <div className="prose prose-sm text-slate-700 max-w-none text-xs sm:text-sm leading-relaxed whitespace-pre-line">
            {product.description}
          </div>
        </div>
      )}
    </div>
  );
};

