import { useEffect, useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, X, RefreshCw } from 'lucide-react'
import type { Color } from '../types/admin'
import { adminColorApi, apiErrorMessage } from '../api/adminApi'
import { useToast } from '../context/ToastContext'

const AdminColors = () => {
  const { showToast } = useToast()

  const [colors, setColors] = useState<Color[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  const fetchColors = async () => {
    setLoading(true)
    setError('')
    try {
      const list = await adminColorApi.list()
      setColors(list)
    } catch (err) {
      setError(apiErrorMessage(err, 'Failed to load colors.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchColors()
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return colors
    return colors.filter((c) => c.colorName.toLowerCase().includes(q))
  }, [colors, search])

  const openAdd = () => { setEditId(null); setName(''); setFormError(''); setShowForm(true) }
  const openEdit = (c: Color) => { setEditId(c.id); setName(c.colorName); setFormError(''); setShowForm(true) }
  const closeForm = () => setShowForm(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setFormError('Color name is required.'); return }
    setSubmitting(true)
    setFormError('')
    try {
      if (editId) {
        await adminColorApi.update(editId, name.trim())
        showToast('Color updated')
      } else {
        await adminColorApi.create(name.trim())
        showToast('Color created')
      }
      closeForm()
      fetchColors()
    } catch (err) {
      setFormError(apiErrorMessage(err, 'Failed to save color.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: number, colorName: string) => {
    if (!window.confirm(`Delete color "${colorName}"? This cannot be undone.`)) return
    try {
      await adminColorApi.remove(id)
      showToast('Color deleted')
      fetchColors()
    } catch (err) {
      showToast(apiErrorMessage(err, 'Failed to delete color.'))
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-black dark:text-white">Colors</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{colors.length.toLocaleString()} color(s)</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-[#db4444] text-white px-5 py-2.5 rounded-lg font-medium hover:bg-red-600 transition-colors">
          <Plus size={18} /> Add Color
        </button>
      </div>

      <div className="max-w-xs mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search colors..."
          className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-900 dark:text-white outline-none focus:border-gray-500"
        />
      </div>

      {error && (
        <div className="mb-4 flex items-center justify-between gap-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-lg px-4 py-3">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <button onClick={fetchColors} className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400 hover:underline">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 dark:bg-slate-800 animate-pulse rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
          <p className="text-gray-500">No colors found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filtered.map((c) => (
            <div key={c.id} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-800 rounded-lg p-4 flex flex-col gap-1 transition-colors">
              <span
                className="w-full h-8 rounded border border-gray-200 dark:border-gray-700"
                style={{ backgroundColor: /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c.colorName) ? c.colorName : undefined }}
              />
              <span className="text-sm font-medium text-black dark:text-white truncate mt-1">{c.colorName}</span>
              <div className="flex gap-2 mt-2">
                <button onClick={() => openEdit(c)} className="text-gray-500 hover:text-black dark:hover:text-white" title="Edit">
                  <Pencil size={16} />
                </button>
                <button onClick={() => handleDelete(c.id, c.colorName)} className="text-gray-500 hover:text-red-500" title="Delete">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-medium text-black dark:text-white">{editId ? 'Edit Color' : 'Add Color'}</h2>
              <button onClick={closeForm} className="text-gray-500 hover:text-black dark:hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Color name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  placeholder="e.g. Black or #2563eb"
                  className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                />
              </div>
              {formError && <div className="text-red-500 text-sm text-center bg-red-50 border border-red-200 rounded px-4 py-2">{formError}</div>}
              <div className="flex justify-end gap-4 mt-2">
                <button type="button" onClick={closeForm} className="text-black dark:text-white font-medium">Cancel</button>
                <button type="submit" disabled={submitting} className="bg-[#db4444] text-white px-8 py-2.5 rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-50">
                  {submitting ? 'Saving...' : editId ? 'Save Changes' : 'Add Color'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminColors