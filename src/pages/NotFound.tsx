import { Link } from 'react-router-dom'

const NotFound = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center bg-white dark:bg-slate-950 px-4 transition-colors">
      <h1 className="text-[10rem] font-bold text-black dark:text-white leading-none tracking-tight">404</h1>
      <p className="text-gray-600 dark:text-gray-300 text-lg mt-4 mb-8 text-center max-w-md">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <Link 
        to="/" 
        className="bg-[#DB4444] text-white px-8 py-3 rounded font-medium hover:bg-red-600 transition-colors"
      >
        Back to Home
      </Link>
    </div>
  )
}

export default NotFound
