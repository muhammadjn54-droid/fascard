import { useMemo } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../store/store'
import { Heart, Eye, Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { addToCart } from '../store/reducer/cartSlice'
import { toggleWishlist } from '../store/reducer/wishlistSlice'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import type { AppDispatch } from '../store/store'
import { useTranslation } from 'react-i18next'
import { getImageUrl } from '../utils/imageHelper'
import ProductCardSkeleton from './ProductCardSkeleton'

const Brands = () => {
  const { products, brands, isLoading: productsLoading } = useSelector((state: RootState) => state.products)
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  const { isAuthenticated } = useAuth()
  const { t } = useTranslation()
  const { showToast } = useToast()
  const wishlistItems = useSelector((state: RootState) => state.wishlist.items)

  const brandProducts = useMemo(() => {
    if (!products || products.length === 0 || !brands || brands.length === 0) return []
    
    const selected: any[] = []
    const usedProductIds = new Set()
    const usedBrandNames = new Set()

    for (const brand of brands) {
      if (usedBrandNames.has(brand.brandName)) continue

      const productForBrand = products.find((p: any) => p.color === brand.brandName || p.productName?.toLowerCase().includes(brand.brandName.toLowerCase()))
      if (productForBrand) {
        selected.push({ ...productForBrand, displayBrandName: brand.brandName })
        usedProductIds.add(productForBrand.id)
        usedBrandNames.add(brand.brandName)
      }
    }

    if (selected.length < 8) {
      for (const p of products) {
        if (!usedProductIds.has(p.id)) {
          selected.push({ ...p, displayBrandName: p.productName })
          usedProductIds.add(p.id)
        }
        if (selected.length === 8) break
      }
    }

    return selected.slice(0, 8)
  }, [products, brands])

  if (productsLoading) {
    return (
      <section className="py-10">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-[30px] gap-y-10">
            {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-6 md:py-10">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
          <div className="w-4 md:w-5 h-8 md:h-10 bg-red-500 rounded-sm"></div>
          <span className="text-red-500 font-bold text-xs md:text-sm uppercase">{t('brands.subtitle', 'Our Products')}</span>
        </div>

        <div className="flex items-end justify-between mb-6 md:mb-10">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold tracking-wide">{t('brands.title', 'Explore Our Products')}</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-x-[30px] md:gap-y-10">
          {brandProducts.map((product: any) => {
            const imageUrl = getImageUrl(product.image);
            const isLiked = wishlistItems.some((w: any) => w.id === product.id)

            return (
              <div key={product.id} className="group cursor-pointer">
                <div className="relative bg-[#F5F5F5] rounded-sm p-3 md:p-4 h-[160px] sm:h-[200px] md:h-[250px] flex items-center justify-center mb-3 md:mb-4 overflow-hidden transition-colors">
                  <div className="absolute top-2 left-2 md:top-3 md:left-3 bg-[#00FF66] text-white text-[10px] md:text-xs font-semibold px-2 py-0.5 md:px-3 md:py-1 rounded">
                    {t('brands.new', 'NEW')}
                  </div>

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

                  <img
                    src={imageUrl}
                    alt={product.displayBrandName}
                    className="max-h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-110"
                  />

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

                <div className="flex flex-col gap-0.5 md:gap-1">
                  <h3 className="font-medium text-xs sm:text-sm md:text-base text-gray-900 dark:text-white truncate">
                    {product.displayBrandName}
                  </h3>
                  <div className="flex items-center gap-2 md:gap-3">
                    <span className="text-red-500 font-medium text-xs sm:text-sm md:text-base">
                      ${product.hasDiscount ? product.discountPrice : product.price}
                    </span>
                    <div className="flex items-center gap-0.5 md:gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          className={i < (product.quantity % 5 || 4) ? "fill-[#FFAD33] text-[#FFAD33]" : "fill-gray-200 text-gray-200"}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex justify-center mt-8 md:mt-10">
          <button
            onClick={() => navigate('/products')}
            className="bg-[#DB4444] text-white px-8 md:px-10 py-2.5 md:py-3 rounded text-sm md:text-base font-medium hover:bg-red-600 transition-colors"
          >
            {t('flash_sales.view_all', 'View All Products')}
          </button>
        </div>
      </div>
    </section>
  )
}

export default Brands
