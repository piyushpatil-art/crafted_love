'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { BarChart3, Package, Users, ShoppingBag, TrendingUp, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  const { data: session } = useSession();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    lowStockItems: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [productsRes, ordersRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/orders'),
      ]);

      const products = await productsRes.json();
      const orders = await ordersRes.json();

      const lowStock = products.filter((p: any) => p.stock < 5).length;

      setStats({
        totalProducts: products.length,
        totalOrders: orders.length,
        totalUsers: 0,
        lowStockItems: lowStock,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20 md:pt-8">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-16 md:top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
              <p className="text-gray-600 text-sm mt-1">Welcome back, {session?.user?.name}! 👑</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="text-4xl mb-4 animate-pulse">💎</div>
              <p className="text-gray-600">Loading dashboard...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Total Products */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-[#f15286]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Total Products</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalProducts}</p>
                  </div>
                  <div className="bg-[#fdebf0] p-3 rounded-lg">
                    <ShoppingBag size={28} className="text-[#f15286]" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">📈 All active products</p>
              </div>

              {/* Total Orders */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Total Orders</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalOrders}</p>
                  </div>
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <Package size={28} className="text-blue-500" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">📦 All time orders</p>
              </div>

              {/* Low Stock Items */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Low Stock Items</p>
                    <p className="text-3xl font-bold text-gray-800 mt-2">{stats.lowStockItems}</p>
                  </div>
                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <AlertCircle size={28} className="text-yellow-500" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">⚠️ Items with &lt; 5 units</p>
              </div>

              {/* Quick Stats */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">Performance</p>
                    <p className="text-3xl font-bold text-green-600 mt-2">+15%</p>
                  </div>
                  <div className="bg-green-50 p-3 rounded-lg">
                    <TrendingUp size={28} className="text-green-500" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">📊 This month vs last</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <a
                  href="/admin/products/add"
                  className="px-4 py-3 bg-[#f15286] text-white font-semibold rounded-lg hover:bg-[#d83f70] transition-all text-center"
                >
                  ➕ Add Product
                </a>
                <a
                  href="/admin/orders"
                  className="px-4 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-all text-center"
                >
                  📦 View Orders
                </a>
                <a
                  href="/admin/products"
                  className="px-4 py-3 bg-purple-500 text-white font-semibold rounded-lg hover:bg-purple-600 transition-all text-center"
                >
                  🛍️ Manage Products
                </a>
                <a
                  href="/admin/users"
                  className="px-4 py-3 bg-indigo-500 text-white font-semibold rounded-lg hover:bg-indigo-600 transition-all text-center"
                >
                  👥 View Users
                </a>
              </div>
            </div>

            {/* Information Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Getting Started */}
              <div className="bg-gradient-to-br from-[#f15286]/10 to-[#fdebf0] rounded-lg shadow-md p-6 border border-[#fdebf0]">
                <h3 className="text-lg font-bold text-gray-800 mb-3">🎯 Getting Started</h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>✅ Navigate using the sidebar menu</li>
                  <li>✅ Manage products, orders, and users</li>
                  <li>✅ View analytics and reports</li>
                  <li>✅ Update site settings</li>
                </ul>
              </div>

              {/* Recent Updates */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-md p-6 border border-blue-200">
                <h3 className="text-lg font-bold text-gray-800 mb-3">📢 Recent Updates</h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>🆕 New sidebar navigation system</li>
                  <li>📊 Dashboard analytics live</li>
                  <li>🔒 Enhanced admin security</li>
                  <li>⚡ Performance improvements</li>
                </ul>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

