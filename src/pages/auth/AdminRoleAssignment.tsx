import { useState } from 'react'
import { adminUserApi, apiErrorMessage } from '../../api/adminApi'
import { useToast } from '../../context/ToastContext'

const AdminRoleAssignment = () => {
  const { showToast } = useToast()
  const [userId, setUserId] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleAssignAdmin = async () => {
    if (!userId.trim()) {
      showToast('Please enter your User ID')
      return
    }

    setLoading(true)
    try {
      await adminUserApi.addRole(userId, '1')
      setSuccess(true)
      showToast('✅ Admin role assigned! Logout and login again.')
      setUserId('')
      setTimeout(() => setSuccess(false), 5000)
    } catch (err) {
      showToast(apiErrorMessage(err, 'Failed to assign admin role'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-lg shadow-lg p-8">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">
          Assign Admin Role
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">
          Enter your User ID to assign yourself admin access
        </p>

        {success && (
          <div className="mb-4 p-3 bg-green-100 dark:bg-green-500/20 border border-green-200 dark:border-green-500/30 rounded text-green-700 dark:text-green-400 text-sm">
            ✅ Admin role assigned! Please logout and login again.
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Your User ID
            </label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Enter your user ID"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-800 text-black dark:text-white outline-none focus:border-blue-500"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              You can find your User ID in your user profile or ask your backend admin
            </p>
          </div>

          <button
            onClick={handleAssignAdmin}
            disabled={loading}
            className="w-full bg-[#db4444] text-white py-2 rounded-lg font-medium hover:bg-red-600 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Assigning...' : 'Assign Admin Role'}
          </button>

          <div className="p-4 bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 rounded text-sm text-blue-700 dark:text-blue-400">
            <p className="font-medium mb-1">How to find your User ID:</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>Go to /account page (if you're logged in as regular user)</li>
              <li>Or ask your backend admin for your User ID</li>
              <li>Or check your backend database users table</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminRoleAssignment
