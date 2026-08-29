import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X, RefreshCw } from 'lucide-react'
import type { Category, SubCategory } from '../types/admin'
import { adminCategoryApi, adminSubCategoryApi, apiErrorMessage } from '../api/adminApi'
import { useToast } from '../context/ToastContext'
import { getImageUrl } from '../utils/imageHelper'

interface CategoryForm {
  id: number | null
  name: string
  file: File | null
}

const emptyCategoryForm: CategoryForm = { id: null, name: '', file: null }

interface SubCategoryForm {
  id: number | null
  categoryId: number | null
  name: string
}

const emptySubCategoryForm: SubCategoryForm = { id: null, categoryId: null, name: '' }

const AdminCategories = () => {
  const { showToast } = useToast()

  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [categoryForm, setCategoryForm] = useState<CategoryForm>(emptyCategoryForm)
  const [submittingCategory, setSubmittingCategory] = useState(false)
  const [categoryFormError, setCategoryFormError] = useState('')

  const [showSubForm, setShowSubForm] = useState(false)
  const [subForm, setSubForm] = useState<SubCategoryForm>(emptySubCategoryForm)
  const [submittingSub, setSubmittingSub] = useState(false)
  const [subFormError, setSubFormError] = useState('')

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const list = await adminCategoryApi.list()
      setCategories(list)
    } catch (err) {
      setError(apiErrorMessage(err, 'Failed to load categories.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCategories()
  }, [fetchCategories])

  // ---- Category CRUD
  const openAddCategory = () => { setCategoryForm(emptyCategoryForm); setCategoryFormError(''); setShowCategoryForm(true) }
  const openEditCategory = (cat: Category) => {
    setCategoryForm({ id: cat.id, name: cat.categoryName, file: null })
    setCategoryFormError('')
    setShowCategoryForm(true)
  }
  const closeCategoryForm = () => setShowCategoryForm(false)

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!categoryForm.name.trim()) { setCategoryFormError('Category name is required.'); return }
    if (!categoryForm.id && !categoryForm.file) { setCategoryFormError('An image is required for a new category.'); return }
    setSubmittingCategory(true)
    setCategoryFormError('')
    try {
      if (categoryForm.id) {
        await adminCategoryApi.update(categoryForm.id, categoryForm.name.trim(), categoryForm.file)
        showToast('Category updated')
      } else {
        await adminCategoryApi.create(categoryForm.name.trim(), categoryForm.file)
        showToast('Category created')
      }
      closeCategoryForm()
      fetchCategories()
    } catch (err) {
      setCategoryFormError(apiErrorMessage(err, 'Failed to save category.'))
    } finally {
      setSubmittingCategory(false)
    }
  }

  const handleDeleteCategory = async (id: number, name: string) => {
    if (!window.confirm(`Delete category "${name}" and its subcategories? This cannot be undone.`)) return
    try {
      await adminCategoryApi.remove(id)
      showToast('Category deleted')
      fetchCategories()
    } catch (err) {
      showToast(apiErrorMessage(err, 'Failed to delete category.'))
    }
  }

  // ---- Sub-category CRUD
  const openAddSub = (cat: Category) => {
    setSubForm({ id: null, categoryId: cat.id, name: '' })
    setSubFormError('')
    setShowSubForm(true)
  }
  const openEditSub = (sc: SubCategory, cat: Category) => {
    setSubForm({ id: sc.id, categoryId: cat.id, name: sc.subCategoryName })
    setSubFormError('')
    setShowSubForm(true)
  }
  const closeSubForm = () => setShowSubForm(false)

  const handleSubSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subForm.name.trim()) { setSubFormError('Sub-category name is required.'); return }
    if (!subForm.categoryId) { setSubFormError('Category is required.'); return }
    setSubmittingSub(true)
    setSubFormError('')
    try {
      if (subForm.id) {
        await adminSubCategoryApi.update(subForm.id, subForm.categoryId, subForm.name.trim())
        showToast('Sub-category updated')
      } else {
        await adminSubCategoryApi.create(subForm.categoryId, subForm.name.trim())
        showToast('Sub-category created')
      }
      closeSubForm()
      fetchCategories()
    } catch (err) {
      setSubFormError(apiErrorMessage(err, 'Failed to save sub-category.'))
    } finally {
      setSubmittingSub(false)
    }
  }

  const handleDeleteSub = async (id: number, name: string) => {
    if (!window.confirm(`Delete sub-category "${name}"? This cannot be undone.`)) return
    try {
      await adminSubCategoryApi.remove(id)
      showToast('Sub-category deleted')
      fetchCategories()
    } catch (err) {
      showToast(apiErrorMessage(err, 'Failed to delete sub-category.'))
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-black dark:text-white">Categories</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {categories.length.toLocaleString()} categor{categories.length === 1 ? 'y' : 'ies'} with subcategories
          </p>
        </div>
        <button
          onClick={openAddCategory}
          className="flex items-center gap-2 bg-[#db4444] text-white px-5 py-2.5 rounded-lg font-medium hover:bg-red-600 transition-colors"
        >
          <Plus size={18} /> Add Category
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-center justify-between gap-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-lg px-4 py-3">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <button onClick={fetchCategories} className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400 hover:underline">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 bg-gray-100 dark:bg-slate-800 animate-pulse rounded-lg" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
          <p className="text-gray-500">No categories yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div key={cat.id} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-gray-800 rounded-lg p-4 flex flex-col gap-3 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-14 flex-shrink-0 bg-gray-100 dark:bg-slate-800 rounded flex items-center justify-center overflow-hidden">
                    <img src={getImageUrl(cat.categoryImage)} alt={cat.categoryName} className="max-h-full object-contain mix-blend-multiply" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-medium text-black dark:text-white truncate">{cat.categoryName}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{cat.subCategories?.length || 0} subcategories</p>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => openEditCategory(cat)} className="text-gray-500 hover:text-black dark:hover:text-white" title="Edit category">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => handleDeleteCategory(cat.id, cat.categoryName)} className="text-gray-500 hover:text-red-500" title="Delete category">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <ul className="flex flex-col gap-1">
                {(cat.subCategories || []).map((sc) => (
                  <li key={sc.id} className="flex items-center justify-between gap-2 rounded px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-slate-800 group">
                    <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{sc.subCategoryName}</span>
                    <span className="flex gap-1.5 opacity-60 group-hover:opacity-100">
                      <button onClick={() => openEditSub(sc, cat)} className="text-gray-500 hover:text-black dark:hover:text-white" title="Edit sub-category">
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => handleDeleteSub(sc.id, sc.subCategoryName)} className="text-gray-500 hover:text-red-500" title="Delete sub-category">
                        <Trash2 size={13} />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => openAddSub(cat)}
                className="flex items-center gap-1.5 text-sm text-[#db4444] hover:text-red-600 self-start"
              >
                <Plus size={15} /> Add sub-category
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Category modal */}
      {showCategoryForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-medium text-black dark:text-white">
                {categoryForm.id ? 'Edit Category' : 'Add Category'}
              </h2>
              <button onClick={closeCategoryForm} className="text-gray-500 hover:text-black dark:hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleCategorySubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Category name *</label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  autoFocus
                  className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">
                  Image {!categoryForm.id && '*'}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCategoryForm({ ...categoryForm, file: e.target.files?.[0] || null })}
                  className="text-sm text-black dark:text-white w-full"
                />
                {!categoryForm.id && !categoryForm.file && (
                  <p className="text-xs text-red-500 mt-1">A category image is required.</p>
                )}
              </div>
              {categoryFormError && (
                <div className="text-red-500 text-sm text-center bg-red-50 border border-red-200 rounded px-4 py-2">{categoryFormError}</div>
              )}
              <div className="flex justify-end gap-4 mt-2">
                <button type="button" onClick={closeCategoryForm} className="text-black dark:text-white font-medium">Cancel</button>
                <button type="submit" disabled={submittingCategory} className="bg-[#db4444] text-white px-8 py-2.5 rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-50">
                  {submittingCategory ? 'Saving...' : categoryForm.id ? 'Save Changes' : 'Add Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sub-category modal */}
      {showSubForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-medium text-black dark:text-white">
                {subForm.id ? 'Edit Sub-category' : 'Add Sub-category'}
              </h2>
              <button onClick={closeSubForm} className="text-gray-500 hover:text-black dark:hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Category</label>
                <select
                  value={subForm.categoryId ?? ''}
                  onChange={(e) => setSubForm({ ...subForm, categoryId: e.target.value ? Number(e.target.value) : null })}
                  className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.categoryName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Sub-category name *</label>
                <input
                  type="text"
                  value={subForm.name}
                  onChange={(e) => setSubForm({ ...subForm, name: e.target.value })}
                  autoFocus
                  className="w-full border border-gray-300 dark:border-gray-700 rounded px-4 py-2.5 text-sm bg-transparent dark:text-white outline-none"
                />
              </div>
              {subFormError && (
                <div className="text-red-500 text-sm text-center bg-red-50 border border-red-200 rounded px-4 py-2">{subFormError}</div>
              )}
              <div className="flex justify-end gap-4 mt-2">
                <button type="button" onClick={closeSubForm} className="text-black dark:text-white font-medium">Cancel</button>
                <button type="submit" disabled={submittingSub} className="bg-[#db4444] text-white px-8 py-2.5 rounded-lg font-medium hover:bg-red-600 transition-colors disabled:opacity-50">
                  {submittingSub ? 'Saving...' : subForm.id ? 'Save Changes' : 'Add Sub-category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminCategories