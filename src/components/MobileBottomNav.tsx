import { Link, useLocation } from 'react-router-dom'
import { Home, LayoutGrid, Heart, ShoppingCart, User } from 'lucide-react'
import { useSelector } from 'react-redux'
import type { RootState } from '../store/store'
import { useAuth } from '../context/AuthContext'

const MobileBottomNav = () => {
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const wishlistItems = useSelector((state: RootState) => state.wishlist.items)
  const cartItems = useSelector((state: RootState) => state.cart.items)
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  const isActive = (path: string) => location.pathname === path

  const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/products', icon: LayoutGrid, label: 'Categories' },
    { to: isAuthenticated ? '/wishlist' : '/login', icon: Heart, label: 'Wishlist', badge: isAuthenticated ? wishlistItems.length : 0 },
    { to: isAuthenticated ? '/cart' : '/login', icon: ShoppingCart, label: 'Cart', badge: isAuthenticated ? cartCount : 0 },
    { to: isAuthenticated ? '/account' : '/login', icon: User, label: 'Profile' },
  ]

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-slate-950 border-t border-gray-200 dark:border-gray-800 safe-area-bottom">
      <div className="flex items-center justify-around h-12">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.to)
          return (
            <Link
              key={item.to + item.label}
              to={item.to}
              className={`flex flex-col items-center justify-center gap-px w-full h-full transition-colors ${
                active ? 'text-[#db4444]' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              <div className="relative">
                <Icon size={18} strokeWidth={active ? 2.5 : 1.5} />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -top-1 -right-2 bg-[#db4444] text-white text-[7px] font-bold w-3 h-3 rounded-full flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-[9px] leading-tight">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default MobileBottomNav
