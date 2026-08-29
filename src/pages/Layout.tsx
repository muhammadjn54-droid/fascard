import Header from '../Header'
import Footer from '../Footer'
import MobileBottomNav from '../components/MobileBottomNav'
import { Outlet } from 'react-router-dom'

const Layout = () => {
  return (
    <div>
      <Header />
      <main className="min-h-screen pb-16 lg:pb-0">
        <Outlet />
      </main>
      <div className="hidden lg:block">
        <Footer />
      </div>
      <MobileBottomNav />
    </div>
  )
}

export default Layout
