import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { productsService } from '../../services/products.service';
import { unitsService } from '../../services/units.service';
import { uploadsService } from '../../services/uploads.service';
import { Product, Unit, ProductImage } from '../../types';
import { formatNGN } from '../../lib/utils';
import {
  getProductPrimaryImage,
  getProductImageAlt,
  handleImageError,
  getUnitFallbackImage
} from '../../lib/productImages';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import { Modal } from '../../components/Modal';
import { Alert } from '../../components/Alert';
import { Plus, Trash2, Search, ImageIcon, Star, Upload, ExternalLink, Check } from 'lucide-react';

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Add Product Modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [sku, setSku] = useState('');
  const [unitId, setUnitId] = useState('');
  const [basePrice, setBasePrice] = useState('0');
  const [isQuotationOnly, setIsQuotationOnly] = useState(false);
  const [preparationTimeDays, setPreparationTimeDays] = useState(2);
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // Image Management Modal
  const [imageModalProduct, setImageModalProduct] = useState<Product | null>(null);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageAlt, setNewImageAlt] = useState('');
  const [newImageIsPrimary, setNewImageIsPrimary] = useState(false);
  const [imageActionLoading, setImageActionLoading] = useState(false);
  const [imageModalError, setImageModalError] = useState<string | null>(null);
  const [imageModalSuccess, setImageModalSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchCatalog = async () => {
    try {
      const [prodRes, unitRes] = await Promise.all([
        productsService.getAll({ limit: 100 }),
        unitsService.getAll(),
      ]);
      if (prodRes.success && prodRes.data) {
        setProducts(prodRes.data);
        // If modal is open, refresh the active product in state
        if (imageModalProduct) {
          const fresh = prodRes.data.find(p => p.id === imageModalProduct.id);
          if (fresh) setImageModalProduct(fresh);
        }
      }
      if (unitRes.success && unitRes.data) {
        setUnits(unitRes.data);
        if (unitRes.data.length > 0 && !unitId) setUnitId(unitRes.data[0].id);
      }
    } catch (err) {
      console.error('Failed to load catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await productsService.create({
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        sku,
        unitId,
        basePrice: isQuotationOnly ? 0 : Number(basePrice),
        isQuotationOnly,
        preparationTimeDays,
        shortDescription,
        description,
        images: imageUrl ? [{ url: imageUrl, isPrimary: true }] : undefined,
      });

      if (res.success) {
        setSuccess('Product successfully added to the EDC catalog!');
        setTimeout(() => {
          setAddModalOpen(false);
          setSuccess(null);
          setName('');
          setSlug('');
          setSku('');
          setBasePrice('0');
          setImageUrl('');
          fetchCatalog();
        }, 1200);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to create product.');
    } finally {
      setSaving(false);
    }
  };

  // Image Management Actions
  const handleAddImageUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageModalProduct || !newImageUrl.trim()) return;

    setImageActionLoading(true);
    setImageModalError(null);
    setImageModalSuccess(null);

    try {
      await productsService.addImage(imageModalProduct.id, {
        url: newImageUrl.trim(),
        altText: newImageAlt.trim() || imageModalProduct.name,
        isPrimary: newImageIsPrimary,
        sortOrder: (imageModalProduct.images?.length || 0) + 1,
      });

      setImageModalSuccess('Image successfully added!');
      setNewImageUrl('');
      setNewImageAlt('');
      setNewImageIsPrimary(false);
      await fetchCatalog();
    } catch (err: any) {
      setImageModalError(err.response?.data?.message || err.message || 'Failed to add image.');
    } finally {
      setImageActionLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !imageModalProduct) return;

    setImageActionLoading(true);
    setImageModalError(null);
    setImageModalSuccess(null);

    try {
      const uploadRes = await uploadsService.uploadFile(file, 'PUBLIC');
      if (uploadRes.success && uploadRes.data?.url) {
        await productsService.addImage(imageModalProduct.id, {
          url: uploadRes.data.url,
          altText: `${imageModalProduct.name} - Official Photograph`,
          isPrimary: (imageModalProduct.images?.length || 0) === 0,
          sortOrder: (imageModalProduct.images?.length || 0) + 1,
        });
        setImageModalSuccess('Photo uploaded and added to product!');
        await fetchCatalog();
      }
    } catch (err: any) {
      setImageModalError(err.response?.data?.message || err.message || 'Failed to upload photo.');
    } finally {
      setImageActionLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSetPrimaryImage = async (imageId?: string) => {
    if (!imageModalProduct || !imageId) return;
    setImageActionLoading(true);
    setImageModalError(null);
    try {
      await productsService.setPrimaryImage(imageModalProduct.id, imageId);
      setImageModalSuccess('Primary product image updated!');
      await fetchCatalog();
    } catch (err: any) {
      setImageModalError(err.response?.data?.message || err.message || 'Failed to set primary image.');
    } finally {
      setImageActionLoading(false);
    }
  };

  const handleDeleteImage = async (imageId?: string) => {
    if (!imageModalProduct || !imageId) return;
    setImageActionLoading(true);
    setImageModalError(null);
    try {
      await productsService.deleteImage(imageModalProduct.id, imageId);
      setImageModalSuccess('Image removed from product.');
      await fetchCatalog();
    } catch (err: any) {
      setImageModalError(err.response?.data?.message || err.message || 'Failed to delete image.');
    } finally {
      setImageActionLoading(false);
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
            Products & Inventory Catalog
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage approved merchandise, official product photography, pricing, quotation tags, and stock.
          </p>
        </div>

        <Button
          size="sm"
          variant="primary"
          onClick={() => setAddModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add New Product
        </Button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search catalog by name or SKU..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full text-xs rounded-xl border border-slate-300 pl-10 pr-3 py-2 bg-white"
          />
        </div>
      </div>

      {/* Catalog Table */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Loading product catalog..." />
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Product & Visuals</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(product => {
                const primaryImg = getProductPrimaryImage(product);
                const imageAlt = getProductImageAlt(product);
                const unitFallback = getUnitFallbackImage(product.unit?.code || product.unit?.slug);
                const imageCount = product.images?.length || 0;

                return (
                  <tr key={product.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 flex-shrink-0">
                          <img
                            src={primaryImg}
                            alt={imageAlt}
                            onError={(e) => handleImageError(e, unitFallback)}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block">{product.name}</span>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] text-slate-400 font-mono">/{product.slug}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                              {imageCount} {imageCount === 1 ? 'image' : 'images'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="gold" size="sm">
                        {product.unit?.name || 'Unit'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 font-medium">{product.sku}</td>
                    <td className="py-3 px-4">
                      {product.isQuotationOnly ? (
                        <Badge variant="info" size="sm">
                          Quotation
                        </Badge>
                      ) : (
                        <span className="font-bold text-fudma-green-800">
                          {formatNGN(product.basePrice)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-700">
                        {product.inventory?.quantityOnHand ?? '—'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setImageModalProduct(product);
                            setImageModalError(null);
                            setImageModalSuccess(null);
                          }}
                          leftIcon={<ImageIcon className="w-3.5 h-3.5" />}
                        >
                          Images
                        </Button>
                        <Link to={`/products/${product.slug}`} target="_blank">
                          <Button size="sm" variant="ghost" leftIcon={<ExternalLink className="w-3.5 h-3.5" />}>
                            View
                          </Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Image Management Modal */}
      {imageModalProduct && (
        <Modal
          isOpen={Boolean(imageModalProduct)}
          onClose={() => setImageModalProduct(null)}
          title={`Product Images: ${imageModalProduct.name}`}
          description={`Manage high-resolution photography and display order for SKU ${imageModalProduct.sku}.`}
        >
          <div className="space-y-6">
            {imageModalError && <Alert type="error">{imageModalError}</Alert>}
            {imageModalSuccess && <Alert type="success">{imageModalSuccess}</Alert>}

            {/* Existing Images Grid */}
            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5">
                Current Gallery ({imageModalProduct.images?.length || 0} Photos)
              </h4>

              {(!imageModalProduct.images || imageModalProduct.images.length === 0) ? (
                <div className="p-4 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
                  No custom images attached. Currently using unit fallback photo.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {imageModalProduct.images.map((img: ProductImage, idx: number) => (
                    <div
                      key={img.id || idx}
                      className={`relative rounded-xl border overflow-hidden p-1.5 bg-slate-50 flex flex-col justify-between ${
                        img.isPrimary ? 'border-fudma-green-600 ring-2 ring-fudma-green-500/20' : 'border-slate-200'
                      }`}
                    >
                      <div className="aspect-square w-full rounded-lg overflow-hidden bg-white mb-2 relative">
                        <img
                          src={img.url}
                          alt={img.altText || imageModalProduct.name}
                          className="w-full h-full object-cover"
                        />
                        {img.isPrimary && (
                          <div className="absolute top-1.5 left-1.5">
                            <Badge variant="success" size="sm">
                              Primary
                            </Badge>
                          </div>
                        )}
                      </div>

                      <p className="text-[10px] text-slate-500 truncate mb-2 px-1" title={img.altText || img.url}>
                        {img.altText || 'No description'}
                      </p>

                      <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-200">
                        {!img.isPrimary ? (
                          <button
                            type="button"
                            onClick={() => handleSetPrimaryImage(img.id)}
                            disabled={imageActionLoading}
                            className="text-[11px] font-semibold text-fudma-green-700 hover:underline flex items-center gap-1"
                          >
                            <Star className="w-3 h-3" />
                            <span>Set Primary</span>
                          </button>
                        ) : (
                          <span className="text-[10px] text-fudma-green-700 font-bold flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            <span>Main Photo</span>
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteImage(img.id)}
                          disabled={imageActionLoading}
                          className="text-[11px] font-semibold text-fudma-red hover:underline p-1"
                          title="Remove image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Upload or Add New Image */}
            <div className="border-t border-slate-200 pt-4 space-y-4">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Add New Product Photograph
              </h4>

              {/* Upload file directly */}
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/png, image/jpeg, image/webp"
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  isLoading={imageActionLoading}
                  leftIcon={<Upload className="w-3.5 h-3.5" />}
                >
                  Upload Image from Device
                </Button>
                <span className="text-[11px] text-slate-500">Supports JPG, PNG, WEBP</span>
              </div>

              {/* Add via URL */}
              <form onSubmit={handleAddImageUrl} className="space-y-3 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Image URL *</label>
                    <input
                      type="url"
                      required
                      value={newImageUrl}
                      onChange={e => setNewImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Alt / Description Text</label>
                    <input
                      type="text"
                      value={newImageAlt}
                      onChange={e => setNewImageAlt(e.target.value)}
                      placeholder="e.g. Front View of Lab Coat"
                      className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={newImageIsPrimary}
                      onChange={e => setNewImageIsPrimary(e.target.checked)}
                      className="rounded text-fudma-green-700"
                    />
                    <span>Set as Primary Showcase Image</span>
                  </label>

                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    isLoading={imageActionLoading}
                    disabled={!newImageUrl.trim()}
                  >
                    Add Image URL
                  </Button>
                </div>
              </form>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setImageModalProduct(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Product Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Create New EDC Catalog Product"
        description="Add a verified product to the public storefront."
      >
        <form onSubmit={handleCreateProduct} className="space-y-4">
          {error && <Alert type="error">{error}</Alert>}
          {success && <Alert type="success">{success}</Alert>}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => {
                  setName(e.target.value);
                  if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
                }}
                placeholder="e.g. FUDMA Science Lab Coat"
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">SKU Code *</label>
              <input
                type="text"
                required
                value={sku}
                onChange={e => setSku(e.target.value)}
                placeholder="e.g. TAIL-LC-001"
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">EDC Business Unit *</label>
              <select
                value={unitId}
                onChange={e => setUnitId(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 bg-white"
              >
                {units.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Prep Time (Days)</label>
              <input
                type="number"
                min={0}
                value={preparationTimeDays}
                onChange={e => setPreparationTimeDays(Number(e.target.value))}
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={isQuotationOnly}
                onChange={e => setIsQuotationOnly(e.target.checked)}
                className="rounded text-fudma-green-700"
              />
              <span>Quotation-Based Product (Pricing determined by bespoke specs)</span>
            </label>
          </div>

          {!isQuotationOnly && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Base Price (NGN) *</label>
              <input
                type="number"
                required={!isQuotationOnly}
                value={basePrice}
                onChange={e => setBasePrice(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Initial Primary Image URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Short Summary</label>
            <input
              type="text"
              value={shortDescription}
              onChange={e => setShortDescription(e.target.value)}
              placeholder="e.g. Standard 100% white cotton embroidered lab coat"
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAddModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={saving}>
              Create Product
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
