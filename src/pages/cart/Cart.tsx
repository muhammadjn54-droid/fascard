import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import type { RootState, AppDispatch } from '../../store/store'
import { removeFromCart, updateQuantity, clearCart } from '../../store/reducer/cartSlice'
import { cartApi } from '../../api/CartApi'
import { useAuth } from '../../context/AuthContext'
import { Minus, Plus, X, ShoppingBag } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getImageUrl } from '../../utils/imageHelper'

const Cart = () => {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { items } = useSelector((state: RootState) => state.cart)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const calculateSubtotal = () => {
    return items.reduce((total, item) => total + (item.discountPrice || item.price) * item.quantity, 0)
  }

  const handleIncrease = async (item: any) => {
    if (!isAuthenticated) return navigate('/login')
    try {
      await cartApi.increaseQuantity(item.id)
      dispatch(updateQuantity({ id: item.id, selectedSize: item.selectedSize, selectedColor: item.selectedColor, quantity: item.quantity + 1 }))
    } catch (err) {
      console.error(err)
    }
  }

  const handleDecrease = async (item: any) => {
    if (!isAuthenticated) return navigate('/login')
    if (item.quantity <= 1) return
    try {
      await cartApi.reduceQuantity(item.id)
      dispatch(updateQuantity({ id: item.id, selectedSize: item.selectedSize, selectedColor: item.selectedColor, quantity: item.quantity - 1 }))
    } catch (err) {
      console.error(err)
    }
  }

  const handleRemove = async (item: any) => {
    if (!isAuthenticated) return navigate('/login')
    try {
      await cartApi.removeFromCart(item.id)
      dispatch(removeFromCart({ id: item.id, selectedSize: item.selectedSize, selectedColor: item.selectedColor }))
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteAll = () => {
    if (window.confirm('Are you sure you want to delete all items from your cart?')) {
      dispatch(clearCart())
    }
  }

  return (
    <div className="container mx-auto px-4 max-w-6xl py-10">
      <div className="flex gap-2 text-sm text-gray-500 dark:text-gray-400 mb-10">
        <Link to="/" className="hover:text-black dark:hover:text-white">{t('nav.home', 'Home')}</Link>
        <span>/</span>
        <span className="text-black dark:text-white">{t('cart.title', 'Cart')}</span>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#f5f5f5] dark:bg-slate-800 flex items-center justify-center mb-6">
            <ShoppingBag size={28} className="text-gray-400" />
          </div>
          <h2 className="text-2xl font-medium mb-4 text-black dark:text-white">{t('cart.empty', 'Your cart is empty')}</h2>
          <Link to="/products" className="inline-block bg-[#DB4444] text-white px-8 py-3 rounded hover:bg-red-600 transition-colors">
            {t('cart.return_shop', 'Return to Shop')}
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse bg-white dark:bg-slate-900 rounded-lg overflow-hidden shadow-sm transition-colors">
              <thead>
                <tr className="border border-gray-200 dark:border-gray-800 text-black dark:text-white transition-colors">
                  <th className="py-5 px-6 text-left font-medium w-1/4">{t('cart.product', 'Product')}</th>
                  <th className="py-5 px-6 text-left font-medium">{t('cart.price', 'Price')}</th>
                  <th className="py-5 px-6 text-center font-medium">{t('cart.quantity', 'Quantity')}</th>
                  <th className="py-5 px-6 text-right font-medium">{t('cart.subtotal', 'Subtotal')}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={`${item.id}-${item.selectedSize}-${item.selectedColor}-${index}`} className="border-b border-gray-100 dark:border-gray-800 last:border-0 text-black dark:text-white transition-colors">
                    <td className="py-6 px-6">
                      <div className="flex items-center gap-4">
                        <div className="relative group">
                          <button 
                            onClick={() => handleRemove(item)}
                            className="absolute -left-9 top-1/2 -translate-y-1/2 bg-red-500 text-white rounded-full p-1 shadow opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                            aria-label="Remove"
                          >
                            <X size={12} />
                          </button>
                          <div className="w-[60px] h-[60px] bg-gray-100 dark:bg-slate-800 flex items-center justify-center rounded transition-colors">
                            <img src={getImageUrl(item.image)} alt={item.productName} className="max-w-full max-h-full object-contain mix-blend-multiply" />
                          </div>
                        </div>
                        <span className="font-medium text-sm">
                          {item.productName}
                          {item.selectedSize && <span className="text-gray-500 dark:text-gray-400 ml-1">({item.selectedSize})</span>}
                        </span>
                      </div>
                    </td>
                    <td className="py-6 px-6">${item.discountPrice || item.price}</td>
                    <td className="py-6 px-6">
                      <div className="flex items-center justify-center border border-gray-300 dark:border-gray-700 rounded w-[90px] h-10 mx-auto transition-colors">
                        <button 
                          onClick={() => handleDecrease(item)}
                          className="w-8 flex justify-center text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="flex-1 text-center font-medium text-sm">{item.quantity}</span>
                        <button 
                          onClick={() => handleIncrease(item)}
                          className="w-8 flex justify-center text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </td>
                    <td className="py-6 px-6 text-right font-medium">
                      ${((item.discountPrice || item.price) * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="flex flex-col gap-4 md:hidden">
            {items.map((item, index) => (
              <div key={`${item.id}-${item.selectedSize}-${item.selectedColor}-${index}`} className="flex gap-4 p-4 bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800 transition-colors">
                <div className="w-20 h-20 bg-gray-100 dark:bg-slate-800 flex items-center justify-center rounded flex-shrink-0 transition-colors">
                  <img src={getImageUrl(item.image)} alt={item.productName} className="max-w-full max-h-full object-contain mix-blend-multiply" />
                </div>
                <div className="flex-1 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium text-sm text-black dark:text-white">
                      {item.productName}
                      {item.selectedSize && <span className="text-gray-500 dark:text-gray-400 ml-1">({item.selectedSize})</span>}
                    </span>
                    <button 
                      onClick={() => handleRemove(item)}
                      className="text-red-500 hover:text-red-600 transition-colors flex-shrink-0"
                      aria-label="Remove"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center border border-gray-300 dark:border-gray-700 rounded h-8 w-[90px] transition-colors">
                      <button 
                        onClick={() => handleDecrease(item)}
                        className="w-7 flex justify-center text-gray-500 dark:text-gray-400 transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="flex-1 text-center font-medium text-sm text-black dark:text-white">{item.quantity}</span>
                      <button 
                        onClick={() => handleIncrease(item)}
                        className="w-7 flex justify-center text-gray-500 dark:text-gray-400 transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="font-semibold text-sm text-black dark:text-white">
                      ${((item.discountPrice || item.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center mt-4 gap-4">
            <Link to="/products" className="px-10 py-3 border border-gray-400 dark:border-gray-600 rounded font-medium text-black dark:text-white hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
              {t('cart.return_shop', 'Return To Shop')}
            </Link>
            <button
              onClick={handleDeleteAll}
              className="px-10 py-3 bg-red-500 text-white rounded font-medium hover:bg-red-600 transition-colors"
            >
              {t('cart.delete_all', 'Delete All')}
            </button>
          </div>

          <div className="flex flex-col lg:flex-row justify-between gap-10 mt-10">
            <div className="w-full lg:w-1/2 flex gap-4 items-start flex-col sm:flex-row">
              <input 
                type="text" 
                placeholder={t('cart.coupon_placeholder', 'Coupon Code')}
                className="w-full max-w-[300px] h-12 px-4 border border-gray-300 dark:border-gray-700 bg-transparent text-black dark:text-white rounded outline-none focus:border-gray-500 transition-colors"
              />
              <button className="h-12 px-8 bg-[#DB4444] text-white rounded font-medium hover:bg-red-600 transition-colors whitespace-nowrap">
                {t('cart.apply_coupon', 'Apply Coupon')}
              </button>
            </div>
            
            <div className="w-full lg:w-[400px] border border-gray-200 dark:border-gray-700 text-black dark:text-white rounded-lg p-6 transition-colors bg-white dark:bg-slate-900 shadow-sm">
              <h3 className="text-xl font-medium mb-6">{t('cart.cart_total', 'Cart Total')}</h3>
              
              <div className="flex justify-between pb-4 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-300">{t('cart.subtotal', 'Subtotal')}:</span>
                <span className="font-medium">${calculateSubtotal().toFixed(2)}</span>
              </div>
              
              <div className="flex justify-between py-4 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-300">{t('cart.shipping', 'Shipping')}:</span>
                <span className="font-medium text-[#00FF66]">{t('cart.free', 'Free')}</span>
              </div>
              
              <div className="flex justify-between py-4 mb-4">
                <span className="text-gray-600 dark:text-gray-300">{t('cart.total', 'Total')}:</span>
                <span className="font-bold text-lg">${calculateSubtotal().toFixed(2)}</span>
              </div>
              
              <button 
                onClick={() => navigate('/checkout')}
                className="w-full h-12 bg-[#DB4444] text-white rounded-lg font-medium hover:bg-red-600 transition-colors"
              >
                {t('cart.process_checkout', 'Process to checkout')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Cart
