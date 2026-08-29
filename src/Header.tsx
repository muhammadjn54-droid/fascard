import { useState } from 'react'
import { Search, Heart, ShoppingCart, User, ShoppingBag, LogOut, Menu, X } from 'lucide-react'
import { useSelector } from 'react-redux'
import type { RootState } from './store/store'
import NavLists from './components/NavLists'
import { ModeToggle } from './components/ModeToggle'
import { Link, useNavigate } from 'react-router-dom'
import logo from './assets/Images/Group 1000004658.png'
import { useAuth } from './context/AuthContext'
import { useTranslation } from 'react-i18next'

const Header = () => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [, setIsLangMenuOpen] = useState(false)
  const { isAuthenticated, logout } = useAuth()
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  
  const wishlistItems = useSelector((state: RootState) => state.wishlist.items)
  const cartItems = useSelector((state: RootState) => state.cart.items)
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen)
  }

  const handleLogout = () => {
    logout()
    setIsUserMenuOpen(false)
    setIsDrawerOpen(false)
    navigate('/')
  }

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng)
    setIsLangMenuOpen(false)
  }

  return (
    <header className="w-full border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-slate-950 transition-colors sticky top-0 z-50">
      <div className="container mx-auto px-4 max-w-6xl h-16 md:h-20 flex items-center justify-between gap-2">
        {/* Mobile: Hamburger + Logo */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            className="flex items-center justify-center w-9 h-9 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-black dark:text-white"
            aria-label="Toggle menu"
          >
            <Menu size={22} />
          </button>
          <Link to="/" onClick={() => setIsDrawerOpen(false)} className="flex items-center gap-1.5">
            <img src={logo} alt="logo" className="w-8 h-8" />
            <span className="text-lg font-extrabold tracking-tight text-black dark:text-white">fastcart</span>
          </Link>
        </div>

        {/* Desktop: Logo */}
        <Link to="/" className="hidden lg:flex items-center gap-2">
          <img src={logo} alt="logo" className="w-10 h-10" />
          <span className="text-2xl font-extrabold tracking-tight text-black dark:text-white">fastcart</span>
        </Link>

        {/* Navigation (desktop) */}
        <div className="hidden lg:flex">
          <NavLists />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          {/* Search Bar (desktop) */}
          <div className="relative items-center hidden md:flex">
            <input 
              type="text" 
              placeholder={t('header.search_placeholder', 'What are you looking for?')}
              className="bg-[#f5f5f5] dark:bg-gray-800 dark:text-white text-sm rounded-md pl-4 pr-10 py-2.5 w-[250px] outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-600 transition-colors"
            />
            <Search className="absolute right-3 text-black dark:text-gray-300" size={18} strokeWidth={2} />
          </div>
          
          {/* Language Switcher (desktop) */}
          <div className="hidden md:flex items-center bg-gray-100 dark:bg-gray-800 rounded-full p-1 border border-gray-200 dark:border-gray-700">
            <button 
              onClick={() => changeLanguage('en')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 ${
                i18n.language === 'en' || !i18n.language 
                  ? 'bg-white dark:bg-slate-950 text-black dark:text-white shadow-sm' 
                  : 'text-gray-500 hover:text-black dark:hover:text-white'
              }`}
            >
              EN
            </button>
            <button 
              onClick={() => changeLanguage('ru')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 ${
                i18n.language === 'ru' 
                  ? 'bg-white dark:bg-slate-950 text-black dark:text-white shadow-sm' 
                  : 'text-gray-500 hover:text-black dark:hover:text-white'
              }`}
            >
              RU
            </button>
          </div>
          
          <div className="hidden md:block">
            <ModeToggle />
          </div>

          {/* Mobile: Wishlist + Cart icons */}
          <div className="flex items-center gap-2 lg:hidden">
            {isAuthenticated && (
              <>
                <Link to="/wishlist" className="relative text-black dark:text-white p-1.5">
                  <Heart size={22} strokeWidth={1.5} />
                  {wishlistItems.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-[#db4444] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {wishlistItems.length}
                    </span>
                  )}
                </Link>
                <Link to="/cart" className="relative text-black dark:text-white p-1.5">
                  <ShoppingCart size={22} strokeWidth={1.5} />
                  {cartCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-[#db4444] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}
          </div>

          {/* Desktop actions only when authenticated */}
          <div className="hidden lg:flex items-center gap-5">
            {isAuthenticated && (
              <>
                {/* Wishlist */}
                <Link to="/wishlist" className="relative text-black dark:text-white hover:text-gray-600 dark:hover:text-gray-300 transition">
                  <Heart size={24} strokeWidth={1.5} />
                  {wishlistItems.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-[#db4444] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {wishlistItems.length}
                    </span>
                  )}
                </Link>
                
                {/* Cart */}
                <Link to="/cart" className="relative text-black dark:text-white hover:text-gray-600 dark:hover:text-gray-300 transition">
                  <ShoppingCart size={24} strokeWidth={1.5} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-[#db4444] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}
          </div>

          {/* User Profile */}
          <div className="relative">
            {isAuthenticated ? (
              <button 
                onClick={toggleUserMenu}
                className="flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-full bg-[#db4444] text-white hover:bg-red-600 transition"
                aria-label="Account"
              >
                <User size={16} strokeWidth={2} />
              </button>
            ) : (
              <Link 
                to="/login"
                className="flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-full border border-gray-200 dark:border-gray-700 text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                aria-label="Login"
              >
                <User size={18} strokeWidth={1.5} />
              </Link>
            )}

            {/* Dropdown Menu (desktop) */}
            {isUserMenuOpen && isAuthenticated && (
              <div className="absolute right-0 mt-3 w-48 bg-gray-900/95 backdrop-blur-md text-white rounded-md shadow-lg overflow-hidden z-50">
                <div className="flex flex-col py-2">
                  <Link 
                    to="/account" 
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/10 transition text-sm"
                  >
                    <User size={18} />
                    <span>{t('header.account', 'Account')}</span>
                  </Link>
                  <a href="#" className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/10 transition text-sm">
                    <ShoppingBag size={18} />
                    <span>{t('header.my_order', 'My Order')}</span>
                  </a>
                  <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/10 transition text-sm w-full text-left">
                    <LogOut size={18} />
                    <span>{t('header.logout', 'Logout')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 pb-3">
        <div className="relative flex items-center">
          <input 
            type="text" 
            placeholder={t('header.search_placeholder', 'What are you looking for?')}
            className="bg-[#f5f5f5] dark:bg-gray-800 dark:text-white text-sm rounded-full pl-4 pr-10 py-2.5 w-full outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-600 transition-colors"
          />
          <Search className="absolute right-3 text-gray-400" size={18} strokeWidth={2} />
        </div>
      </div>

      {/* Mobile Drawer (from right) */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
          isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/50"
          onClick={() => setIsDrawerOpen(false)}
        />

        {/* Drawer panel from right */}
        <div
          className={`absolute right-0 top-0 h-full w-[300px] max-w-[85%] bg-white dark:bg-slate-900 shadow-xl flex flex-col transition-transform duration-300 ${
            isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Drawer header */}
          <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-700">
            <span className="font-semibold text-black dark:text-white">{t('header.menu', 'Menu')}</span>
            <button
              onClick={() => setIsDrawerOpen(false)}
              className="flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-black dark:text-white transition"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          {/* Drawer body */}
          <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-5">
            {/* Mobile search */}
            <div className="relative flex items-center md:hidden">
              <input 
                type="text" 
                placeholder={t('header.search_placeholder', 'What are you looking for?')}
                className="bg-[#f5f5f5] dark:bg-gray-800 dark:text-white text-sm rounded-md pl-4 pr-10 py-2.5 w-full outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-600 transition-colors"
              />
              <Search className="absolute right-3 text-black dark:text-gray-300" size={18} strokeWidth={2} />
            </div>

            {/* Navigation links */}
            <NavLists onNavigate={() => setIsDrawerOpen(false)} />

            {/* Language + theme (mobile) */}
            <div className="flex items-center justify-between gap-3 border-t border-gray-200 dark:border-gray-700 pt-4 md:hidden">
              <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-full p-1 border border-gray-200 dark:border-gray-700">
                <button 
                  onClick={() => changeLanguage('en')}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 ${
                    i18n.language === 'en' || !i18n.language 
                      ? 'bg-white dark:bg-slate-950 text-black dark:text-white shadow-sm' 
                      : 'text-gray-500 hover:text-black dark:hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button 
                  onClick={() => changeLanguage('ru')}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 ${
                    i18n.language === 'ru' 
                      ? 'bg-white dark:bg-slate-950 text-black dark:text-white shadow-sm' 
                      : 'text-gray-500 hover:text-black dark:hover:text-white'
                  }`}
                >
                  RU
                </button>
              </div>
              <ModeToggle />
            </div>

            {/* Extra actions (mobile) */}
            {isAuthenticated && (
              <div className="flex flex-col gap-1 border-t border-gray-200 dark:border-gray-700 pt-4 md:hidden">
                <Link 
                  to="/wishlist" 
                  onClick={() => setIsDrawerOpen(false)}
                  className="flex items-center gap-3 px-2 py-2.5 text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition text-sm"
                >
                  <Heart size={18} />
                  <span>{t('header.wishlist', 'Wishlist')}</span>
                  {wishlistItems.length > 0 && (
                    <span className="ml-auto bg-[#db4444] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                      {wishlistItems.length}
                    </span>
                  )}
                </Link>
                <Link 
                  to="/cart" 
                  onClick={() => setIsDrawerOpen(false)}
                  className="flex items-center gap-3 px-2 py-2.5 text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition text-sm"
                >
                  <ShoppingCart size={18} />
                  <span>{t('header.cart', 'Cart')}</span>
                  {cartCount > 0 && (
                    <span className="ml-auto bg-[#db4444] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <Link 
                  to="/account" 
                  onClick={() => setIsDrawerOpen(false)}
                  className="flex items-center gap-3 px-2 py-2.5 text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition text-sm"
                >
                  <User size={18} />
                  <span>{t('header.account', 'Account')}</span>
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-3 px-2 py-2.5 text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition text-sm text-left">
                  <LogOut size={18} />
                  <span>{t('header.logout', 'Logout')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
