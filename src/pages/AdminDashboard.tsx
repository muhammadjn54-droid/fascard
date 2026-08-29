import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, FolderOpen, Tags, Palette, DollarSign, RefreshCw, ArrowRight } from 'lucide-react'
import { adminProductApi, adminCategoryApi, adminBrandApi, adminColorApi, apiErrorMessage } from '../api/adminApi'
import { getImageUrl } from '../utils/imageHelper'
import { getRolesFromToken } from '../utils/token'
import type { Product } from '../types/admin'

const AdminDashboard = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [totalProducts, setTotalProducts] = useState(0)
  const [categoriesCount, setCategoriesCount] = useState<number | null>(null)
  const [brandsCount, setBrandsCount] = useState<number | null>(null)
  const [colorsCount, setColorsCount] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const roles = getRolesFromToken()
  const roleLabel = roles.includes('SuperAdmin') ? 'Super Admin' : 'Admin'

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [productRes, categories, brands, colors] = await Promise.all([
        adminProductApi.list({ PageNumber: 1, PageSize: 200 }),
        adminCategoryApi.list(),
        adminBrandApi.list({ PageNumber: 1, PageSize: 200 }),
        adminColorApi.list(),
      ])
      setProducts(productRes.products)
      setTotalProducts(productRes.totalRecord)
      setCategoriesCount(categories.length)
      setBrandsCount(brands.items.length)
      setColorsCount(colors.length)
    } catch (err) {
      setError(apiErrorMessage(err, 'Failed to load dashboard data.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  const stockValue = products.reduce((sum, p) => sum + (Number(p.price) || 0) * (Number(p.quantity) || 0), 0)

  const stats = [
    { label: 'Total Products', value: totalProducts.toLocaleString(), icon: Package, color: 'bg-blue-500', href: '/admin/products' },
    { label: 'Total Categories', value: categoriesCount != null ? categoriesCount.toLocaleString() : '—', icon: FolderOpen, color: 'bg-green-500', href: '/admin/categories' },
    { label: 'Total Brands', value: brandsCount != null ? brandsCount.toLocaleString() : '—', icon: Tags, color: 'bg-purple-500', href: '/admin/brands' },
    { label: 'Total Colors', value: colorsCount != null ? colorsCount.toLocaleString() : '—', icon: Palette, color: 'bg-orange-500', href: '/admin/colors' },
  ]

  const statCardClass =
    'bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 flex items-center gap-4 transition-colors'

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-black dark:text-white">Admin Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Signed in as {roleLabel}</p>
      </div>

      {error && (
        <div className="mb-6 flex items-center justify-between gap-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-lg px-4 py-3">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={load}
            className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400 hover:underline"
          >
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={`${statCardClass} h-[104px]`}>
                <div className="w-12 h-12 rounded-lg bg-gray-200 dark:bg-slate-800 animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-20 bg-gray-200 dark:bg-slate-800 animate-pulse rounded" />
                  <div className="h-6 w-16 bg-gray-200 dark:bg-slate-800 animate-pulse rounded" />
                </div>
              </div>
            ))
          : stats.map((stat) => {
              const Icon = stat.icon
              return (
                <Link key={stat.label} to={stat.href} className={`${statCardClass} hover:border-gray-300 dark:hover:border-gray-700`}>
                  <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                    <Icon size={24} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                    <p className="text-2xl font-bold text-black dark:text-white">{stat.value}</p>
                  </div>
                </Link>
              )
            })}
      </div>

      {!loading && !error && (
        <div className="grid grid-cols-1 gap-6 mb-10">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <h2 className="text-lg font-semibold text-black dark:text-white">Inventory Value</h2>
              <div className="flex items-center gap-1 text-green-600 dark:text-green-400 font-semibold text-sm">
                <DollarSign size={22} />
                {stockValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Estimated from {totalProducts.toLocaleString()} product records (price × in-stock quantity). Includes only the first 200 records returned by the API.
            </p>
          </div>
        </div>
      )}

      <div className="flex gap-4 mb-6 flex-wrap">
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-2 bg-[#db4444] text-white px-5 py-2.5 rounded-lg font-medium hover:bg-red-600 transition-colors"
        >
          Manage Products
        </Link>
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-gray-700 text-black dark:text-white px-5 py-2.5 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
        >
          Manage Users
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-800 rounded-lg p-6 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-black dark:text-white">Recent Products</h2>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1 text-sm text-[#db4444] hover:text-red-600 transition-colors"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 dark:bg-slate-800 animate-pulse rounded" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="py-10 text-center text-gray-500">No products yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-300">
                <tr>
                  <th className="p-3">Product</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Stock</th>
                </tr>
              </thead>
              <tbody>
                {products.slice(0, 10).map((p) => (
                  <tr key={p.id} className="border-t border-gray-100 dark:border-gray-800">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={getImageUrl(p.image)}
                          alt={p.productName}
                          className="w-10 h-10 object-contain bg-gray-100 dark:bg-slate-800 rounded"
                        />
                        <span className="text-black dark:text-white line-clamp-1">{p.productName}</span>
                      </div>
                    </td>
                    <td className="p-3 text-gray-500 dark:text-gray-400">{p.categoryName || '-'}</td>
                    <td className="p-3 text-black dark:text-white">${p.price}</td>
                    <td className="p-3 text-gray-500 dark:text-gray-400">{p.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard