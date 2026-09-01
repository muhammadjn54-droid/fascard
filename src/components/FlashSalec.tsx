import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store/store'
import { getProducts } from '../api/ProductApi'
// Swiper removed - using grid layout
import { Heart, Eye, Star } from 'lucide-react'
import { addToCart } from '../store/reducer/cartSlice'
import { toggleWishlist } from '../store/reducer/wishlistSlice'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useTranslation } from 'react-i18next'
import ProductCardSkeleton from './ProductCardSkeleton'
// Swiper CSS removed

import { getImageUrl } from '../utils/imageHelper'
const CountdownTimer = ({ t }: { t: any }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 3,
    hours: 23,
    minutes: 19,
    seconds: 56
  })
  


  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { days, hours, minutes, seconds } = prev
        if (seconds > 0) {
          seconds--
        } else {
          seconds = 59
          if (minutes > 0) {
            minutes--
          } else {
            minutes = 59
            if (hours > 0) {
              hours--
            } else {
              hours = 23
              if (days > 0) {
                days--
              }
            }
          }
        }
        return { days, hours, minutes, seconds }
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatNumber = (num: number) => num.toString().padStart(2, '0')

  return (
    <div className="flex items-center gap-2 sm:gap-3 ml-2 md:ml-4">
      <div className="flex flex-col items-center">
        <span className="text-[8px] sm:text-[10px] font-medium text-gray-500 mb-0.5 sm:mb-1">{t('flash_sales.days', 'Days')}</span>
        <span className="text-lg sm:text-2xl lg:text-3xl font-bold tracking-wider leading-none">{formatNumber(timeLeft.days)}</span>
      </div>
      <span className="text-red-500 text-lg sm:text-2xl lg:text-3xl font-bold mb-2 sm:mb-3">:</span>
      <div className="flex flex-col items-center">
        <span className="text-[8px] sm:text-[10px] font-medium text-gray-500 mb-0.5 sm:mb-1">{t('flash_sales.hours', 'Hours')}</span>
        <span className="text-lg sm:text-2xl lg:text-3xl font-bold tracking-wider leading-none">{formatNumber(timeLeft.hours)}</span>
      </div>
      <span className="text-red-500 text-lg sm:text-2xl lg:text-3xl font-bold mb-2 sm:mb-3">:</span>
      <div className="flex flex-col items-center">
        <span className="text-[8px] sm:text-[10px] font-medium text-gray-500 mb-0.5 sm:mb-1">{t('flash_sales.minutes', 'Minutes')}</span>
        <span className="text-lg sm:text-2xl lg:text-3xl font-bold tracking-wider leading-none">{formatNumber(timeLeft.minutes)}</span>
      </div>
      <span className="text-red-500 text-lg sm:text-2xl lg:text-3xl font-bold mb-2 sm:mb-3">:</span>
      <div className="flex flex-col items-center">
        <span className="text-[8px] sm:text-[10px] font-medium text-gray-500 mb-0.5 sm:mb-1">{t('flash_sales.seconds', 'Seconds')}</span>
        <span className="text-lg sm:text-2xl lg:text-3xl font-bold tracking-wider leading-none">{formatNumber(timeLeft.seconds)}</span>
      </div>
    </div>
  )
}

const FlashSalec = () => {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const { t } = useTranslation()
  const { showToast } = useToast()
  const { products, isLoading } = useSelector((state: RootState) => state.products)
  const wishlistItems = useSelector((state: RootState) => state.wishlist.items)

  useEffect(() => {
    dispatch(getProducts())
  }, [dispatch])

  if (isLoading) {
    return (
      <section className="py-6 md:py-10">
        <div className="container mx-auto px-4 max-w-6xl">
          {[0, 1].map((row) => (
            <div key={row} className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-[30px]">
              {[...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="py-6 md:py-10">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
          <div className="w-4 md:w-5 h-8 md:h-10 bg-red-500 rounded-sm"></div>
          <span className="text-red-500 font-bold text-xs md:text-sm uppercase">{t('flash_sales.todays', "Today's")}</span>
        </div>

        <div className="flex items-end mb-6 md:mb-8">
          <div className="flex items-center gap-3 md:gap-6 flex-wrap">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold tracking-wide">{t('flash_sales.title', 'Flash Sales')}</h2>
            <CountdownTimer t={t} />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-[30px]">
          {products?.filter((product: any) => product.hasDiscount).map((product: any) => {
            const discountPercentage = product.hasDiscount && product.price
              ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
              : 0;

            const imageUrl = getImageUrl(product.image);

            const isLiked = wishlistItems.some((w: any) => w.id === product.id)

            return (
              <div key={product.id} className="group cursor-pointer">
                <div className="relative bg-[#F5F5F5] rounded-sm p-3 md:p-4 h-[160px] sm:h-[200px] md:h-[250px] flex items-center justify-center mb-3 md:mb-4 overflow-hidden transition-colors">

                  {/* Discount Badge */}
                  {product.hasDiscount && (
                    <div className="absolute top-2 left-2 md:top-3 md:left-3 bg-red-500 text-white text-[10px] md:text-xs font-semibold px-1.5 py-0.5 md:px-2 md:py-1 rounded">
                      -{discountPercentage}%
                    </div>
                  )}

                  {/* Action Icons - always visible on mobile */}
                  <div className="absolute top-2 right-2 md:top-3 md:right-3 flex flex-col gap-1.5 md:gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity z-10">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        if (!isAuthenticated) return navigate('/login')
                        const wasLiked = isLiked
                        dispatch(toggleWishlist(product))
                        showToast(wasLiked
                          ? t('toast.removed_from_wishlist', 'Removed from wishlist')
                          : t('toast.added_to_wishlist', 'Added to wishlist'))
                      }}
                      className={`bg-white p-1.5 md:p-2 rounded-full shadow transition-colors ${isLiked ? 'text-red-500 hover:bg-red-50' : 'text-black hover:bg-gray-100'}`}
                    >
                      <Heart size={14} className={isLiked ? "fill-current" : ""} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        navigate(`/details/${product.id}`)
                      }}
                      className="bg-white p-1.5 md:p-2 rounded-full shadow hover:bg-gray-100 transition-colors"
                    >
                      <Eye size={14} />
                    </button>
                  </div>

                  {/* Product Image */}
                  <img
                    src={imageUrl}
                    alt={product.productName}
                    className="max-h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-110"
                  />

                  {/* Add to Cart button - always visible on mobile */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      if (!isAuthenticated) return navigate('/login')
                      dispatch(addToCart({
                        id: product.id,
                        productName: product.productName,
                        price: product.price,
                        discountPrice: product.discountPrice,
                        image: imageUrl,
                        quantity: 1
                      }))
                      showToast(t('toast.added_to_cart', 'Added to cart'))
                    }}
                    className="absolute bottom-0 left-0 w-full bg-black text-white py-1.5 md:py-2 text-xs md:text-sm font-medium md:translate-y-full md:group-hover:translate-y-0 transition-all duration-300 hover:bg-gray-800 z-20"
                  >
                    {t('flash_sales.add_to_cart', 'Add To Cart')}
                  </button>
                </div>

                {/* Product Info */}
                <div className="flex flex-col gap-0.5 md:gap-1">
                  <h3 className="font-medium text-xs sm:text-sm md:text-base text-gray-900 dark:text-white truncate">
                    {product.productName}
                  </h3>
                  <div className="flex items-center gap-2 md:gap-3">
                    <span className="text-red-500 font-medium text-xs sm:text-sm md:text-base">
                      ${product.hasDiscount ? product.discountPrice : product.price}
                    </span>
                    {product.hasDiscount && (
                      <span className="text-gray-400 line-through text-[10px] md:text-sm">
                        ${product.price}
                      </span>
                    )}
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-0.5 md:gap-1 mt-0.5 md:mt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={12}
                        className={i < (product.rating || 0) ? "fill-[#FFAD33] text-[#FFAD33]" : "fill-gray-200 text-gray-200"}
                      />
                    ))}
                    <span className="text-gray-400 text-[10px] md:text-xs ml-0.5 md:ml-1">({product.quantity || 0})</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex justify-center mt-8 md:mt-12 mb-10 md:mb-14">
          <button
            onClick={() => navigate('/products')}
            className="bg-[#DB4444] hover:bg-red-600 text-white px-8 md:px-12 py-3 md:py-4 rounded-sm text-sm md:text-base font-medium transition-colors"
          >
            {t('flash_sales.view_all', 'View All Products')}
          </button>
        </div>
      </div>
    </section>
  )
}

export default FlashSalec