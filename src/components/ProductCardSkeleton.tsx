import { Skeleton } from './ui/skeleton'

const ProductCardSkeleton = () => {
  return (
    <div className="flex flex-col gap-3">
      <div className="bg-[#F5F5F5] dark:bg-slate-800 rounded-sm h-[250px] flex items-center justify-center overflow-hidden">
        <Skeleton className="w-3/4 h-3/4" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-2/5" />
      </div>
    </div>
  )
}

export default ProductCardSkeleton
