import { useState } from 'react'
import { Link, NavLink, useNavigate, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  Tags,
  FolderOpen,
  Palette,
  Users,
  LogOut,
  Menu,
  X,
  Store,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getRolesFromToken } from '../utils/token'

const NAV_ITEMS = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { path: '/admin/products', label: 'Products', icon: Package },
  { path: '/admin/categories', label: 'Categories', icon: FolderOpen },
  { path: '/admin/brands', label: 'Brands', icon: Tags },
  { path: '/admin/colors', label: 'Colors', icon: Palette },
  { path: '/admin/users', label: 'Users', icon: Users },
]

type IconType = typeof LayoutDashboard

interface SidebarProps {
  isSuperAdmin: boolean
  onNavigate?: () => void
  onLogout: () => void
}

const AdminSidebar = ({ isSuperAdmin, onNavigate, onLogout }: SidebarProps) => (
  <div className="flex flex-col h-full">
    <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-800">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-black dark:text-white">Admin Panel</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {isSuperAdmin ? 'Super Admin' : 'Admin'} access
          </p>
        </div>
        {onNavigate && (
          <button
            onClick={onNavigate}
            className="md:hidden text-gray-500 hover:text-black dark:hover:text-white"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        )}
      </div>
    </div>

    <nav
      className="flex md:flex-col overflow-x-auto md:overflow-visible p-3 md:flex-1 gap-1"
      aria-label="Admin navigation"
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon as IconType
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#db4444] text-white'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800'
              }`
            }
          >
            <Icon size={18} />
            <span className="md:inline">{item.label}</span>
          </NavLink>
        )
      })}
    </nav>

    <div className="p-3 border-t border-gray-200 dark:border-gray-800">
      <Link
        to="/"
        onClick={onNavigate}
        className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
      >
        <Store size={18} />
        View Store
      </Link>
      <button
        onClick={onLogout}
        className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
      >
        <LogOut size={18} />
        Logout
      </button>
    </div>
  </div>
)

const AdminLayout = () => {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const roles = getRolesFromToken()
  const isSuperAdmin = roles.includes('SuperAdmin')
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/admin-login')
  }

  const handleLogoutFromDrawer = () => {
    setDrawerOpen(false)
    handleLogout()
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50 dark:bg-slate-950">
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h1 className="text-base font-bold text-black dark:text-white">Admin Panel</h1>
          <p className="text-[11px] text-gray-500 dark:text-gray-400">
            {isSuperAdmin ? 'Super Admin' : 'Admin'} access
          </p>
        </div>
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex items-center justify-center w-9 h-9 rounded-md border border-gray-200 dark:border-gray-800 text-black dark:text-white hover:bg-gray-100 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden md:block w-[260px] flex-shrink-0 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-gray-800">
        <AdminSidebar isSuperAdmin={isSuperAdmin} onLogout={handleLogout} />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-[280px] max-w-[85%] bg-white dark:bg-slate-900 shadow-xl flex flex-col transition-transform">
            <AdminSidebar
              isSuperAdmin={isSuperAdmin}
              onNavigate={() => setDrawerOpen(false)}
              onLogout={handleLogoutFromDrawer}
            />
          </div>
        </div>
      )}

      {/* Content */}
      <main className="flex-1 min-w-0 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout