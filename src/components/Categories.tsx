import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'


const CountdownCircle = ({ value, label }: { value: string, label: string }) => (
  <div className="flex flex-col items-center justify-center w-[62px] h-[62px] bg-white dark:bg-slate-700 rounded-full transition-all duration-300 hover:scale-125 hover:shadow-lg hover:shadow-red-500/30 transform">
    <span className="text-base font-bold leading-none text-black dark:text-white transition-all duration-500">{value}</span>
    <span className="text-[10px] font-medium leading-none text-gray-600 dark:text-gray-300 mt-1">{label}</span>
  </div>
)

const Categories = () => {
  const { t } = useTranslation()
  const [timeLeft, setTimeLeft] = useState({
    days: 5,
    hours: 23,
    minutes: 59,
    seconds: 35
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
    <section className="py-6 md:py-10">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="bg-black dark:bg-gradient-to-r dark:from-slate-900 dark:to-slate-800 rounded-lg md:rounded px-6 md:px-10 py-8 md:py-12 flex flex-col md:flex-row items-center justify-between relative overflow-hidden hover-3d group transition-all duration-500">

          {/* Animated background gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

          {/* Left Content */}
          <div className="z-10 flex flex-col items-start gap-5 md:gap-8 animate-slide-up text-center md:text-left">
            <span className="text-[#00FF66] font-semibold text-xs md:text-sm tracking-widest transition-all duration-300 hover:scale-110">{t('categories_banner.subtitle', 'Categories')}</span>

            <h2 className="text-white text-2xl md:text-4xl lg:text-5xl font-semibold leading-tight tracking-wide transition-all duration-300 group-hover:text-[#00FF66] transform group-hover:scale-105 origin-left" dangerouslySetInnerHTML={{ __html: t('categories_banner.title', 'Enhance Your<br />Music Experience') }}>
            </h2>

            <div className="flex items-center gap-3 md:gap-4 transition-all duration-300 group-hover:gap-6">
              <CountdownCircle value={formatNumber(timeLeft.hours)} label={t('flash_sales.hours', 'Hours')} />
              <CountdownCircle value={formatNumber(timeLeft.days)} label={t('flash_sales.days', 'Days')} />
              <CountdownCircle value={formatNumber(timeLeft.minutes)} label={t('flash_sales.minutes', 'Minutes')} />
              <CountdownCircle value={formatNumber(timeLeft.seconds)} label={t('flash_sales.seconds', 'Seconds')} />
            </div>

            <button className="pulse-button bg-[#00FF66] hover:bg-[#00e65c] text-black px-6 md:px-10 py-2.5 md:py-3 rounded text-sm font-semibold transition-all duration-300 transform hover:scale-110 hover:shadow-lg hover:shadow-green-500/50">
              {t('categories_banner.buy_now', 'Buy Now!')}
            </button>
          </div>



        </div>
      </div>
    </section>
  )
}

export default Categories