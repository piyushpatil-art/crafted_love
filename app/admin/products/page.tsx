'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Edit2, Trash2, AlertCircle, Eye, Loader, Plus } from 'lucide-react';
import { useToast } from '@/app/context/ToastContext';
import AdminPageLayout from '@/components/AdminPageLayout';

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
  averageRating: number;
  reviewCount: number;
  isFeaturedHero?: boolean;
}


export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('name');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { addToast } = useToast();

  const productToDelete = products.find((p) => p._id === showDeleteConfirm);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterAndSort();
  }, [products, searchTerm, categoryFilter, sortBy]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/products');
      const data = await res.json();
      const productsList = data.products || data || [];
      setProducts(productsList);

      const uniqueCategories = [...new Set(productsList.map((p: Product) => p.category))];
      setCategories(uniqueCategories as string[]);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      addToast('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSort = () => {
    let filtered = products;

    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.slug.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter) {
      filtered = filtered.filter((p) => p.category === categoryFilter);
    }

    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'stock':
          return a.stock - b.stock;
        case 'rating':
          return b.averageRating - a.averageRating;
        default:
          return a.name.localeCompare(b.name);
      }
    });

    setFilteredProducts(sorted);
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      setIsDeleting(true);
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error('Failed to delete product from database');
      }

      setProducts((prev) => prev.filter((p) => p._id !== id));
      addToast(`"${name}" deleted successfully!`);
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error('Failed to delete product:', error);
      addToast('Failed to delete product');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AdminPageLayout
      title="Product Management"
      subtitle="View and manage all products"
      action={
        <Link
          href="/admin/products/add"
          className="flex items-center gap-2 bg-[#f15286] text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-[#d83f70] transition whitespace-nowrap text-sm md:text-base"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">Add Product</span>
        </Link>
      }
      filters={
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
          {/* Search */}
          <div className="relative col-span-2 md:col-span-1">
            <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm text-gray-900 placeholder-gray-500 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
            />
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 text-sm text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f15286]"
          >
            <option value="name">Sort by Name</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="stock">Low Stock</option>
            <option value="rating">Top Rated</option>
          </select>

          {/* Result Count */}
          <div className="px-3 py-2 bg-gray-100 rounded-lg flex items-center gap-2 text-xs">
            <span className="font-semibold text-gray-700">
              {filteredProducts.length}/{products.length}
            </span>
          </div>
        </div>
      }
    >
      {/* Products Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader className="animate-spin w-12 h-12 text-[#f15286] mx-auto mb-4" />
              <p className="text-gray-600">Loading products...</p>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <AlertCircle size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 text-lg mb-4">No products found</p>
            <p className="text-gray-400 text-sm mb-6">
              {searchTerm || categoryFilter
                ? 'Try adjusting your filters'
                : 'Start by adding your first product'}
            </p>
            <Link
              href="/admin/products/add"
              className="inline-block bg-[#f15286] text-white font-semibold px-6 py-3 rounded-lg hover:bg-[#d83f70] transition-all"
            >
              Add Your First Product
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                      Product
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                      Price
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                      Category
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                      Stock
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                      Rating
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                      Status
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredProducts.map((product) => (
                    <tr key={product._id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-sm font-medium text-gray-800">
                        <div>
                          <p className="font-semibold">{product.name}</p>
                          <p className="text-xs text-gray-500">{product.slug}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        ₹{product.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{product.category}</td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            product.stock > 10
                              ? 'bg-green-100 text-green-800'
                              : product.stock > 0
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {product.stock} units
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        ⭐ {product.averageRating.toFixed(1)} ({product.reviewCount})
                      </td>
                      <td className="px-6 py-4 text-center text-sm">
                        {product.isFeaturedHero && (
                          <span className="inline-block px-3 py-1 bg-[#fdebf0] text-[#f15286] rounded-full text-xs font-semibold">
                            Featured
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center text-sm space-x-2">
                        <Link
                          href={`/admin/products/edit/${product._id}`}
                          className="inline-flex items-center gap-2 text-blue-500 hover:text-blue-700 font-semibold px-3 py-1 rounded hover:bg-blue-50 transition"
                        >
                          <Edit2 size={16} />
                          <span className="hidden sm:inline">Edit</span>
                        </Link>
                        <button
                          onClick={() => setShowDeleteConfirm(product._id)}
                          disabled={isDeleting}
                          className="inline-flex items-center gap-2 text-red-500 hover:text-red-700 font-semibold px-3 py-1 rounded hover:bg-red-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 size={16} />
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full">
            <AlertCircle size={32} className="text-red-500 mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">Delete {productToDelete?.name || 'Product'}?</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <strong>{productToDelete?.name || 'this product'}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleDelete(showDeleteConfirm, productToDelete?.name || 'Product');
                }}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isDeleting ? <Loader className="animate-spin w-4 h-4" /> : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminPageLayout>
  );
}
