import { useCallback, useEffect, useState } from 'react'
import { RefreshCw, ChevronLeft, ChevronRight, User as UserIcon, Trash2, X, Plus } from 'lucide-react'
import type { Role, UserProfile } from '../types/admin'
import { adminUserApi, apiErrorMessage } from '../api/adminApi'
import { useToast } from '../context/ToastContext'
import { getImageUrl } from '../utils/imageHelper'

const PAGE_SIZES = [10, 20, 50]

const AdminUsers = () => {
  const { showToast } = useToast()

  const [users, setUsers] = useState<UserProfile[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [pageNumber, setPageNumber] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [totalRecord, setTotalRecord] = useState(0)
  const [totalPage, setTotalPage] = useState(1)

  const [busyUserId, setBusyUserId] = useState<string | null>(null)
  const [addRoleFor, setAddRoleFor] = useState<{ userId: string; roleId: string } | null>(null)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminUserApi.list({
        UserName: debouncedSearch || undefined,
        PageNumber: pageNumber,
        PageSize: pageSize,
      })
      setUsers(res.items)
      setTotalRecord(res.totalRecord)
      setTotalPage(Math.max(1, res.totalPage))
    } catch (err) {
      setError(apiErrorMessage(err, 'Failed to load users.'))
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, pageNumber, pageSize])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers()
  }, [fetchUsers])

  useEffect(() => {
    adminUserApi.roles().then(setRoles).catch(() => {})
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setPageNumber(1)
      setDebouncedSearch(search.trim())
    }, 400)
    return () => clearTimeout(timer)
  }, [search])

  const handleRemoveRole = async (user: UserProfile, role: Role) => {
    if (!window.confirm(`Remove role "${role.name}" from "${user.userName}"?`)) return
    setBusyUserId(user.userId)
    try {
      await adminUserApi.removeRole(user.userId, role.id)
      showToast('Role removed')
      await fetchUsers()
    } catch (err) {
      showToast(apiErrorMessage(err, 'Failed to remove role.'))
    } finally {
      setBusyUserId(null)
    }
  }

  const handleAddRole = async (userId: string, roleId: string) => {
    if (!roleId) return
    setBusyUserId(userId)
    try {
      await adminUserApi.addRole(userId, roleId)
      showToast('Role added')
      setAddRoleFor(null)
      await fetchUsers()
    } catch (err) {
      showToast(apiErrorMessage(err, 'Failed to add role.'))
    } finally {
      setBusyUserId(null)
    }
  }

  const handleDelete = async (userId: string, userName: string) => {
    if (!window.confirm(`Delete user "${userName}"? This cannot be undone.`)) return
    setBusyUserId(userId)
    try {
      await adminUserApi.remove(userId)
      showToast('User deleted')
      if (users.length === 1 && pageNumber > 1) setPageNumber((p) => p - 1)
      else await fetchUsers()
    } catch (err) {
      showToast(apiErrorMessage(err, 'Failed to delete user.'))
    } finally {
      setBusyUserId(null)
    }
  }

  const displayName = (u: UserProfile) =>
    [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || u.phoneNumber || '—'

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-black dark:text-white">Users</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">{totalRecord.toLocaleString()} user(s)</p>
      </div>

      <div className="max-w-xs mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by username..."
          className="w-full border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-900 dark:text-white outline-none focus:border-gray-500"
        />
      </div>

      {error && (
        <div className="mb-4 flex items-center justify-between gap-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-lg px-4 py-3">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <button onClick={fetchUsers} className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400 hover:underline">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 dark:bg-slate-800 animate-pulse rounded-lg" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
          <p className="text-gray-500">No users found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-gray-200 dark:border-gray-800 rounded-lg">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-slate-900 text-gray-600 dark:text-gray-300">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Contact</th>
                <th className="p-3">Roles</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.userId} className="border-t border-gray-100 dark:border-gray-800 align-top">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {u.image ? (
                        <img src={getImageUrl(u.image)} alt="" className="w-10 h-10 rounded-full object-cover bg-gray-100 dark:bg-slate-800" />
                      ) : (
                        <span className="w-10 h-10 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-gray-500">
                          <UserIcon size={18} />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="text-black dark:text-white font-medium truncate">{u.userName}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{displayName(u)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="text-gray-500 dark:text-gray-400 text-xs space-y-0.5">
                      <p className="truncate max-w-[220px]">{u.email || '—'}</p>
                      <p>{u.phoneNumber || '—'}</p>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1.5">
                      {u.userRoles.map((r) => (
                        <span
                          key={r.id}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            r.name === 'SuperAdmin'
                              ? 'bg-purple-100 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400'
                              : r.name === 'Admin'
                                ? 'bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400'
                                : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300'
                          }`}
                        >
                          {r.name}
                          <button
                            onClick={() => handleRemoveRole(u, r)}
                            disabled={busyUserId === u.userId}
                            className="hover:text-black dark:hover:text-white disabled:opacity-40"
                            title="Remove role"
                          >
                            <X size={11} />
                          </button>
                        </span>
                      ))}

                      {addRoleFor?.userId === u.userId ? (
                        <span className="inline-flex items-center gap-1">
                          <select
                            autoFocus
                            value={addRoleFor.roleId}
                            onChange={(e) => setAddRoleFor({ userId: u.userId, roleId: e.target.value })}
                            className="border border-gray-300 dark:border-gray-700 rounded-full px-2 py-0.5 text-xs bg-white dark:bg-slate-900 dark:text-white outline-none"
                          >
                            <option value="">Select role</option>
                            {roles
                              .filter((r) => !u.userRoles.some((ur) => ur.id === r.id))
                              .map((r) => (
                                <option key={r.id} value={r.id}>{r.name}</option>
                              ))}
                          </select>
                          <button
                            onClick={() => handleAddRole(u.userId, addRoleFor.roleId)}
                            disabled={!addRoleFor.roleId || busyUserId === u.userId}
                            className="text-xs font-medium text-[#db4444] hover:text-red-600 disabled:opacity-40"
                          >
                            Add
                          </button>
                          <button
                            onClick={() => setAddRoleFor(null)}
                            className="text-xs text-gray-500 hover:text-black dark:hover:text-white"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          onClick={() => setAddRoleFor({ userId: u.userId, roleId: '' })}
                          className="inline-flex items-center gap-1 rounded-full border border-dashed border-gray-300 dark:border-gray-700 px-2.5 py-0.5 text-xs text-gray-500 hover:text-black dark:hover:text-white"
                          title="Add role"
                        >
                          <Plus size={11} /> Role
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleDelete(u.userId, u.userName)}
                        disabled={busyUserId === u.userId}
                        className="text-gray-500 hover:text-red-500 disabled:opacity-40"
                        title="Delete user"
                      >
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
            {totalRecord.toLocaleString()} user(s) · page {pageNumber} of {totalPage}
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
    </div>
  )
}

export default AdminUsers