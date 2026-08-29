import { Truck, Headphones, ShieldCheck } from 'lucide-react'
import image1 from '../assets/Images/652e82cd70aa6522dd785109a455904c.png'
import image2 from '../assets/Images/Frame 707.png'
import image3 from '../assets/Images/attractive-woman-wearing-hat-posing-black-background 1.png'
import image4 from '../assets/Images/ps5-slim-goedkope-playstation_large 1.png'
import { useTranslation } from 'react-i18next'


const NewArival = () => {
  const { t } = useTranslation()
  return (
    <section className="py-6 md:py-10">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6 animate-slide-up">
          <div className="w-4 md:w-5 h-8 md:h-10 bg-red-500 rounded-sm animate-pulse"></div>
          <span className="text-red-500 font-bold text-xs md:text-sm uppercase tracking-widest transition-all duration-300 hover:scale-105">{t('new_arrival.featured', 'Featured')}</span>
        </div>

        <div className="flex items-end justify-between mb-6 md:mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold tracking-wide text-black dark:text-white transition-colors">{t('new_arrival.title', 'New Arrival')}</h2>
        </div>

        {/* Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-[30px] h-auto lg:h-[600px] mb-12 md:mb-24">

          {/* Left Large Column (PS5) */}
          <div className="hover-3d relative bg-black rounded-lg md:rounded-sm overflow-hidden group animate-slide-up min-h-[250px] md:min-h-0" style={{ animationDelay: '0.15s' }}>
            <img
              src={image4}
              alt="PlayStation 5"
              className="w-full h-full object-cover opacity-90 transition-all duration-700 group-hover:scale-110 group-hover:brightness-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute bottom-0 left-0 p-4 md:p-8 flex flex-col gap-2 md:gap-3 w-full bg-gradient-to-t from-black/80 to-transparent transform transition-all duration-500 group-hover:translate-y-0">
              <h3 className="text-white text-lg md:text-2xl font-semibold tracking-wide animate-fade-in">{t('new_arrival.ps5_title', 'PlayStation 5')}</h3>
              <p className="text-gray-300 text-xs md:text-sm max-w-[200px] md:max-w-[250px] leading-relaxed animate-fade-in" style={{ animationDelay: '0.1s' }}>
                {t('new_arrival.ps5_desc', 'Black and White version of the PS5 coming out on sale.')}
              </p>
              <a href="#" className="text-white text-sm md:text-base font-medium underline underline-offset-8 decoration-white hover:text-gray-200 w-fit mt-1 transition-all duration-300 transform hover:scale-105 hover:translate-x-1 inline-block">
                {t('home.shop_now', 'Shop Now')}
              </a>
            </div>
          </div>

          {/* Right Column (Split into Top and Bottom Grid) */}
          <div className="grid grid-rows-2 gap-3 md:gap-[30px] h-full">

            {/* Top Wide (Women's Collections) */}
            <div className="hover-3d relative bg-[#0d0d0d] rounded-lg md:rounded-sm overflow-hidden group h-full min-h-[200px] md:min-h-0 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <img
                src={image3}
                alt="Women's Collections"
                className="w-full h-full object-cover opacity-80 object-top transition-all duration-700 group-hover:scale-110 group-hover:brightness-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="absolute bottom-0 left-0 p-4 md:p-6 flex flex-col gap-2 md:gap-3 w-full bg-gradient-to-t from-black/90 to-transparent transform transition-all duration-500">
                <h3 className="text-white text-base md:text-xl font-semibold tracking-wide animate-fade-in">{t('new_arrival.womens_title', "Women's Collections")}</h3>
                <p className="text-gray-300 text-xs md:text-sm max-w-[200px] md:max-w-[250px] leading-relaxed animate-fade-in" style={{ animationDelay: '0.1s' }}>
                  {t('new_arrival.womens_desc', 'Featured woman collections that give you another vibe.')}
                </p>
                <a href="#" className="text-white text-sm md:text-base font-medium underline underline-offset-8 decoration-white hover:text-gray-200 w-fit transition-all duration-300 transform hover:scale-105 hover:translate-x-1 inline-block">
                  {t('home.shop_now', 'Shop Now')}
                </a>
              </div>
            </div>

            {/* Bottom Split (Speakers and Perfume) */}
            <div className="grid grid-cols-2 gap-3 md:gap-[30px] h-full">

              {/* Speakers */}
              <div className="hover-3d relative bg-[#121212] rounded-lg md:rounded-sm overflow-hidden group h-full flex items-center justify-center animate-slide-up" style={{ animationDelay: '0.25s' }}>
                <img
                  src={image2}
                  alt="Speakers"
                  className="relative z-10 w-[55%] h-[55%] object-contain opacity-90 transition-all duration-700 group-hover:scale-125 group-hover:brightness-110 group-hover:drop-shadow-2xl"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute bottom-0 left-0 p-3 md:p-6 flex flex-col gap-1.5 md:gap-2 w-full bg-gradient-to-t from-black/90 to-transparent z-20 transform transition-all duration-500">
                  <h3 className="text-white text-sm md:text-lg font-semibold tracking-wide animate-fade-in">{t('new_arrival.speakers_title', 'Speakers')}</h3>
                  <p className="text-gray-300 text-[10px] md:text-xs leading-relaxed max-w-[100px] md:max-w-[150px] animate-fade-in" style={{ animationDelay: '0.1s' }}>
                    {t('new_arrival.speakers_desc', 'Amazon wireless speakers')}
                  </p>
                  <a href="#" className="text-white text-xs md:text-sm font-medium underline underline-offset-8 decoration-white hover:text-gray-200 w-fit mt-1 transition-all duration-300 transform hover:scale-105 hover:translate-x-1 inline-block">
                    {t('home.shop_now', 'Shop Now')}
                  </a>
                </div>
              </div>

              {/* Perfume */}
              <div className="hover-3d relative bg-[#121212] rounded-lg md:rounded-sm overflow-hidden group h-full flex items-center justify-center animate-slide-up" style={{ animationDelay: '0.3s' }}>
                <img
                  src={image1}
                  alt="Perfume"
                  className="relative z-10 w-[55%] h-[55%] object-contain opacity-90 transition-all duration-700 group-hover:scale-125 group-hover:brightness-110 group-hover:drop-shadow-2xl"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute bottom-0 left-0 p-3 md:p-6 flex flex-col gap-1.5 md:gap-2 w-full bg-gradient-to-t from-black/90 to-transparent z-20 transform transition-all duration-500">
                  <h3 className="text-white text-sm md:text-lg font-semibold tracking-wide animate-fade-in">{t('new_arrival.perfume_title', 'Perfume')}</h3>
                  <p className="text-gray-300 text-[10px] md:text-xs leading-relaxed max-w-[100px] md:max-w-[150px] animate-fade-in" style={{ animationDelay: '0.1s' }}>
                    {t('new_arrival.perfume_desc', 'GUCCI INTENSE OUD EDP')}
                  </p>
                  <a href="#" className="text-white text-xs md:text-sm font-medium underline underline-offset-8 decoration-white hover:text-gray-200 w-fit mt-1 transition-all duration-300 transform hover:scale-105 hover:translate-x-1 inline-block">
                    {t('home.shop_now', 'Shop Now')}
                  </a>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Features / Services Section */}
        <div className="grid grid-cols-1 sm:grid-cols-3 items-center justify-center gap-8 sm:gap-6 md:gap-[88px] mt-12 md:mt-50 py-6 md:py-10 mb-6 md:mb-10">

          <div className="flex flex-col items-center text-center gap-4 md:gap-[24px] animate-slide-up transition-all duration-300 hover:scale-105" style={{ animationDelay: '0.35s' }}>
            <div className="w-[60px] h-[60px] md:w-[80px] md:h-[80px] rounded-full bg-gradient-to-br from-[#c1c0c1] to-gray-400 flex items-center justify-center transition-all duration-300 hover:shadow-lg hover:shadow-red-500/30 transform hover:scale-110">
              <div className="w-[42px] h-[42px] md:w-[58px] md:h-[58px] bg-black dark:bg-red-600 rounded-full flex items-center justify-center text-white transition-all duration-300 group-hover:rotate-12">
                <Truck size={24} strokeWidth={1.5} className="md:w-9 md:h-9 transition-transform duration-300 hover:scale-110" />
              </div>
            </div>
            <div className="flex flex-col gap-0.5 md:gap-1">
              <h4 className="font-bold text-black dark:text-white text-sm md:text-[20px] uppercase transition-colors">{t('services.delivery_title', 'Free And Fast Delivery')}</h4>
              <p className="text-xs md:text-[14px] text-gray-600 dark:text-gray-400 transition-colors">{t('services.delivery_desc', 'Free delivery for all orders over $140')}</p>
            </div>
          </div>

          <div className="flex flex-col items-center text-center gap-4 md:gap-[24px] animate-slide-up transition-all duration-300 hover:scale-105" style={{ animationDelay: '0.4s' }}>
            <div className="w-[60px] h-[60px] md:w-[80px] md:h-[80px] rounded-full bg-gradient-to-br from-[#c1c0c1] to-gray-400 flex items-center justify-center transition-all duration-300 hover:shadow-lg hover:shadow-red-500/30 transform hover:scale-110">
              <div className="w-[42px] h-[42px] md:w-[58px] md:h-[58px] bg-black dark:bg-red-600 rounded-full flex items-center justify-center text-white transition-all duration-300 group-hover:rotate-12">
                <Headphones size={24} strokeWidth={1.5} className="md:w-9 md:h-9 transition-transform duration-300 hover:scale-110" />
              </div>
            </div>
            <div className="flex flex-col gap-0.5 md:gap-1">
              <h4 className="font-bold text-black dark:text-white text-sm md:text-[20px] uppercase transition-colors">{t('services.support_title', '24/7 Customer Service')}</h4>
              <p className="text-xs md:text-[14px] text-gray-600 dark:text-gray-400 transition-colors">{t('services.support_desc', 'Friendly 24/7 customer support')}</p>
            </div>
          </div>

          <div className="flex flex-col items-center text-center gap-4 md:gap-[24px] animate-slide-up transition-all duration-300 hover:scale-105" style={{ animationDelay: '0.45s' }}>
            <div className="w-[60px] h-[60px] md:w-[80px] md:h-[80px] rounded-full bg-gradient-to-br from-[#c1c0c1] to-gray-400 flex items-center justify-center transition-all duration-300 hover:shadow-lg hover:shadow-red-500/30 transform hover:scale-110">
              <div className="w-[42px] h-[42px] md:w-[58px] md:h-[58px] bg-black dark:bg-red-600 rounded-full flex items-center justify-center text-white transition-all duration-300 group-hover:rotate-12">
                <ShieldCheck size={24} strokeWidth={1.5} className="md:w-9 md:h-9 transition-transform duration-300 hover:scale-110" />
              </div>
            </div>
            <div className="flex flex-col gap-0.5 md:gap-1">
              <h4 className="font-bold text-black dark:text-white text-sm md:text-[20px] uppercase transition-colors">{t('services.guarantee_title', 'Money Back Guarantee')}</h4>
              <p className="text-xs md:text-[14px] text-gray-600 dark:text-gray-400 transition-colors">{t('services.guarantee_desc', 'We return money within 30 days')}</p>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default NewArival