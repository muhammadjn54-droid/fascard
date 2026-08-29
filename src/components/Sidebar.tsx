import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '../store/store'
import { getCategories } from '../api/CategoryApi'
import { ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

const Sidebar = () => {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { categories, isLoading } = useSelector((state: RootState) => state.categories)
  const [selected, setSelected] = useState<string | null>(null)
  const { t } = useTranslation()

  useEffect(() => {
    dispatch(getCategories())
  }, [dispatch])

  if (isLoading) {
    return (
      <div className="hidden lg:block w-[220px] flex-shrink-0 pr-6">
        <div className="flex flex-col gap-2 pt-2">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="h-10 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" style={{ width: `${70 + (i % 3) * 10}%` }} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <aside className="hidden lg:block w-[220px] flex-shrink-0 pr-6">
      <ul className="flex flex-col gap-1">
        {categories.map((cat) => (
          <li key={cat.id}>
            <button
              onClick={() => {
                setSelected(cat.categoryName)
                navigate('/products', { state: { category: cat.categoryName } })
              }}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-[15px] font-medium transition-all duration-200
                ${selected === cat.categoryName
                  ? 'text-[#db4444] bg-red-50 dark:bg-red-500/10'
                  : 'text-gray-700 dark:text-gray-300 hover:text-[#db4444] dark:hover:text-[#db4444] hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
            >
              <span>{t(`categories.${cat.categoryName}`, cat.categoryName)}</span>
              <ChevronRight
                size={16}
                className={`transition-all duration-200 ${selected === cat.categoryName ? 'opacity-100 text-[#db4444]' : 'opacity-0 group-hover:opacity-100 group-hover:text-[#db4444]'}`}
              />
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export default Sidebar
