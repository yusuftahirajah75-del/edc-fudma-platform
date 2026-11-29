import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productsService } from '../services/products.service';
import { unitsService } from '../services/units.service';
import { Product, Unit } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Spinner } from '../components/Spinner';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Alert } from '../components/Alert';
import { Search, Filter, SlidersHorizontal, RotateCcw, RefreshCw } from 'lucide-react';

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Filter States
  const query = searchParams.get('q') || '';
  const selectedUnit = searchParams.get('unitSlug') || '';
  const isQuotationOnly = searchParams.get('isQuotationOnly') === 'true';
  const sortBy = searchParams.get('sortBy') || 'newest';

  const [searchInput, setSearchInput] = useState(query);

  useEffect(() => {
    const fetchUnits = async () => {
      try {
        const res = await unitsService.getAll();
        if (res.success && res.data) {
          setUnits(res.data);
        }
      } catch (err) {
        console.error('Error fetching units:', err);
      }
    };
    fetchUnits();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await productsService.getAll({
          q: query || undefined,
          unitSlug: selectedUnit || undefined,
          isQuotationOnly: isQuotationOnly ? true : undefined,
          sortBy: (sortBy as any) || undefined,
          page,
          limit: 12,
        });

        if (res.success && res.data) {
          setProducts(res.data);
          if (res.meta) {
            setTotal(res.meta.total ?? 0);
            setTotalPages(res.meta.totalPages ?? 1);
          }
        }
      } catch (err: any) {
        console.error('Error fetching products:', err);
        setError(err.message || 'Cannot connect to EDC backend server.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [query, selectedUnit, isQuotationOnly, sortBy, page]);

  const updateFilter = (key: string, value: string | null) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '1');
    setPage(1);
    setSearchParams(newParams);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter('q', searchInput.trim() || null);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({});
    setPage(1);
  };

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-fudma-green-800">
          Official EDC Storefront
        </span>
        <h1 className="text-2xl sm:text-4xl font-black font-heading text-slate-900 mt-1">
          EDC Commercial Marketplace
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-500 max-w-2xl">
          Browse verified goods and official university merchandise produced by our 7 business units.
          Items without listed prices support direct quotation requests.
        </p>
      </div>

      {/* Search and Filters Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Keyword Search */}
          <form onSubmit={handleSearchSubmit} className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search products, uniforms, lab coats, flex banners, cakes..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
            />
          </form>

          {/* Unit Filter */}
          <select
            value={selectedUnit}
            onChange={e => updateFilter('unitSlug', e.target.value || null)}
            className="text-xs rounded-xl border border-slate-300 px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
          >
            <option value="">All 7 Business Units</option>
            {units.map(u => (
              <option key={u.id} value={u.slug}>
                {u.name}
              </option>
            ))}
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={e => updateFilter('sortBy', e.target.value || null)}
            className="text-xs rounded-xl border border-slate-300 px-3 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {/* Quick Checkbox Filter & Reset */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
          <label className="flex items-center gap-2 cursor-pointer text-slate-700">
            <input
              type="checkbox"
              checked={isQuotationOnly}
              onChange={e => updateFilter('isQuotationOnly', e.target.checked ? 'true' : null)}
              className="rounded text-fudma-green-700 focus:ring-fudma-green-500 h-4 w-4"
            />
            <span>Show Quotation-Based Items Only</span>
          </label>

          {(query || selectedUnit || isQuotationOnly || sortBy !== 'newest') && (
            <button
              onClick={resetFilters}
              className="text-fudma-red hover:underline flex items-center gap-1 font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing <strong>{products.length}</strong> of <strong>{total}</strong> verified items
        </span>
      </div>

      {/* Products Grid */}
      {error ? (
        <div className="py-8 max-w-xl mx-auto space-y-4">
          <Alert type="error" title="Backend Connection Issue">
            {error}
          </Alert>
          <div className="flex justify-center gap-3">
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                setLoading(true);
                setError(null);
                productsService.getAll({
                  q: query || undefined,
                  unitSlug: selectedUnit || undefined,
                  isQuotationOnly: isQuotationOnly ? true : undefined,
                  sortBy: (sortBy as any) || undefined,
                  page,
                  limit: 12,
                }).then(res => {
                  if (res.success && res.data) {
                    setProducts(res.data);
                    if (res.meta) {
                      setTotal(res.meta.total ?? 0);
                      setTotalPages(res.meta.totalPages ?? 1);
                    }
                  }
                }).catch(err => {
                  setError(err.message || 'Cannot connect to EDC backend server.');
                }).finally(() => {
                  setLoading(false);
                });
              }}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Retry Connection
            </Button>
            <Button size="sm" variant="outline" onClick={resetFilters}>
              Reset Filters
            </Button>
          </div>
        </div>
      ) : loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Searching catalog..." />
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(p => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No products matched your search"
          description="Try broadening your search term or selecting a different business unit."
          actionLabel="View All Products"
          onAction={resetFilters}
        />
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-6">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-xs text-slate-600 font-medium px-2">
            Page {page} of {totalPages}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};
