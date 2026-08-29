import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Brand } from '../types/admin'
import { adminBrandApi, apiErrorMessage } from '../api/adminApi'
import { useToast } from '../context/ToastContext'

const PAGE_SIZES = [10, 20, 50]

const AdminBrands = () => {
  const { showToast } = useToast()

  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [totalRecord, setTotalRecord] = useState(0)
  const [totalPage, setTotalPage] = useState(1)

  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  const fetchBrands = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminBrandApi.list({
        BrandName: debouncedSearch || undefined,
        PageNumber: pageNumber,
        PageSize: pageSize,
      })
      setBrands(res.items)
      setTotalRecord(res.totalRecord)
      setTotalPage(Math.max(1, res.totalPage))
    } catch (err) {
      setError(apiErrorMessage(err, 'Failed to load brands.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setPageNumber(1)
      setDebouncedSearch(search.trim())
    }, 400)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBrands()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageNumber, pageSize, debouncedSearch])

  const openAdd = () => { setEditId(null); setName(''); setFormError(''); setShowForm(true) }
  const openEdit = (b: Brand) => { setEditId(b.id); setName(b.brandName); setFormError(''); setShowForm(true) }
  const closeForm = () => setShowForm(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setFormError('Brand name is required.'); return }
    setSubmitting(true)
    setFormError('')
    try {
      if (editId) {
        await adminBrandApi.update(editId, name.trim())
        showToast('Brand updated')
      } else {
        await adminBrandApi.create(name.trim())
        showToast('Brand created')
      }
      closeForm()
      fetchBrands()
    } catch (err) {
      setFormError(apiErrorMessage(err, 'Failed to save brand.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: number, brandName: string) => {
    if (!window.confirm(`Delete brand "${brandName}"? This cannot be undone.`)) return
    try {
      await adminBrandApi.remove(id)
      showToast('Brand deleted')
      if (brands.length === 1 && pageNumber > 1) setPageNumber((p) => p - 1)
      else fetchBrands()
    } catch (err) {
      showToast(apiErrorMessage(err, 'Failed to delete brand.'))
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-black dark:text-white">Brands</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{totalRecord.toLocaleString()} brand(s)</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-[#db4444] text-white px-5 py-2.5 rounded-lg font-medium hover:bg-red-600 transition-colors">
          <Plus size={18} /> Add Brand
        </button>
      </div>

      <div className="max-w-xs mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search brands..."
          className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-900 dark:text-white outline-none focus:border-gray-500"
        />
      </div>

      {error && (
        <div className="mb-4 flex items-center justify-between gap-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-lg px-4 py-3">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <button onClick={fetchBrands} className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400 hover:underline">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-12 bg-gray-100 dark:bg-slate-800 animate-pulse rounded-lg" />
          ))}
        </div>
      ) : brands.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
          <p className="text-gray-500">No brands found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-gray-200 dark:border-gray-800 rounded-lg">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-slate-900 text-gray-600 dark:text-gray-300">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Brand Name</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {brands.map((b) => (
                <tr key={b.id} className="border-t border-gray-100 dark:border-gray-800">
                  <td className="p-3 text-gray-500 dark:text-gray-400">{b.id}</td>
                  <td className="p-3 text-black dark:text-white">{b.brandName}</td>
                  <td className="p-3">
                    <div className="flex justify-end gap-3">
                      <button onClick={() => openEdit(b)} className="text-gray-500 hover:text-black dark:hover:text-white">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => handleDelete(b.id, b.brandName)} className="text-gray-500 hover:text-red-500">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && totalRecord > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
          <p className="text-sm text-gray-500">
            {totalRecord.toLocaleString()} brand(s) · page {pageNumber} of {totalPage}
          </p>
          <div className="flex items-center gap-2">
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPageNumber(1) }}
              className="border border-gray-300 dark:border-gray-700 rounded-lg px-2 py-1.5 text-sm bg-white dark:bg-slate-900 dark:text-white outline-none"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>{size} / page</option>
              ))}
            </select>
            <button
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              disabled={pageNumber <= 1}
              className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 text-sm text-black dark:text-white disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-800"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setPageNumber((p) => Math.min(totalPage, p + 1))}
              disabled={pageNumber >= totalPage}
              className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 text-sm text-black dark:text-white disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-slate-800"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-medium text-black dark:text-white">{editId ? 'Edit Brand' : 'Add Brand'}</h2>
              <button onClick={closeForm} className="text-gray-500 hover:text-black dark:hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Brand name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                />
              </div>
              {formError && <div className="text-red-500 text-sm text-center bg-red-50 border border-red-200 rounded px-4 py-2">{formError}</div>}
              <div className="flex justify-end gap-4 mt-2">
                <button type="button" onClick={closeForm} className="text-black dark:text-white font-medium">Cancel</button>
                <button type="submit" disabled={submitting} className="bg-[#db4444] text-white px-8 py-2.5 rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-50">
                  {submitting ? 'Saving...' : editId ? 'Save Changes' : 'Add Brand'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminBrands