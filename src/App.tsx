import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "./pages/Layout";
import PageLoader from "./components/PageLoader";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import PublicOnlyRoute from "./components/PublicOnlyRoute";
import { ThemeProvider } from "./components/ThemeProvider";

const Home = lazy(() => import("./pages/home/Home"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const SignUp = lazy(() => import("./pages/auth/SignUp"));
const Login = lazy(() => import("./pages/auth/Login"));
const AdminLogin = lazy(() => import("./pages/auth/AdminLogin"));
const AdminRoleAssignment = lazy(() => import("./pages/auth/AdminRoleAssignment"));
const AdminLayout = lazy(() => import("./pages/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminProducts = lazy(() => import("./pages/AdminProducts"));
const AdminBrands = lazy(() => import("./pages/AdminBrands"));
const AdminCategories = lazy(() => import("./pages/AdminCategories"));
const AdminColors = lazy(() => import("./pages/AdminColors"));
const AdminUsers = lazy(() => import("./pages/AdminUsers"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Details = lazy(() => import("./pages/product/Details"));
const Cart = lazy(() => import("./pages/cart/Cart"));
const Wishlist = lazy(() => import("./pages/wishlist/Wishlist"));
const Checkout = lazy(() => import("./pages/checkout/Checkout"));
const Products = lazy(() => import("./pages/product/Products"));
const Account = lazy(() => import("./pages/profile/Account"));

function App() {
  const router = createBrowserRouter([
    {
      path: "/admin-login",
      element: (
        <Suspense fallback={<PageLoader />}>
          <AdminLogin />
        </Suspense>
      ),
    },
    {
      path: "/admin/login",
      element: (
        <Suspense fallback={<PageLoader />}>
          <AdminLogin />
        </Suspense>
      ),
    },
    {
      path: "/assign-admin",
      element: (
        <Suspense fallback={<PageLoader />}>
          <AdminRoleAssignment />
        </Suspense>
      ),
    },
    {
      path: "/admin",
      element: (
        <Suspense fallback={<PageLoader />}>
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        </Suspense>
      ),
      children: [
        {
          index: true,
          element: (
            <Suspense fallback={<PageLoader />}>
              <AdminDashboard />
            </Suspense>
          ),
        },
        {
          path: "products",
          element: (
            <Suspense fallback={<PageLoader />}>
              <AdminProducts />
            </Suspense>
          ),
        },
        {
          path: "brands",
          element: (
            <Suspense fallback={<PageLoader />}>
              <AdminBrands />
            </Suspense>
          ),
        },
        {
          path: "categories",
          element: (
            <Suspense fallback={<PageLoader />}>
              <AdminCategories />
            </Suspense>
          ),
        },
        {
          path: "colors",
          element: (
            <Suspense fallback={<PageLoader />}>
              <AdminColors />
            </Suspense>
          ),
        },
        {
          path: "users",
          element: (
            <Suspense fallback={<PageLoader />}>
              <AdminUsers />
            </Suspense>
          ),
        },
      ],
    },
    {
      path: "/",
      element: <Layout />,
      children: [
        {
          index: true,
          element: (
            <Suspense fallback={<PageLoader />}>
              <Home />
            </Suspense>
          ),
        },
        {
          element: <PublicOnlyRoute />,
          children: [
            {
              path: "signup",
              element: (
                <Suspense fallback={<PageLoader />}>
                  <SignUp />
                </Suspense>
              ),
            },
            {
              path: "login",
              element: (
                <Suspense fallback={<PageLoader />}>
                  <Login />
                </Suspense>
              ),
            },
          ],
        },
        {
          element: <ProtectedRoute />,
          children: [
            {
              path: "about",
              element: (
                <Suspense fallback={<PageLoader />}>
                  <About />
                </Suspense>
              ),
            },
            {
              path: "contact",
              element: (
                <Suspense fallback={<PageLoader />}>
                  <Contact />
                </Suspense>
              ),
            },
            {
              path: "details/:id",
              element: (
                <Suspense fallback={<PageLoader />}>
                  <Details />
                </Suspense>
              ),
            },
            {
              path: "products",
              element: (
                <Suspense fallback={<PageLoader />}>
                  <Products />
                </Suspense>
              ),
            },
            {
              path: "cart",
              element: (
                <Suspense fallback={<PageLoader />}>
                  <Cart />
                </Suspense>
              ),
            },
            {
              path: "wishlist",
              element: (
                <Suspense fallback={<PageLoader />}>
                  <Wishlist />
                </Suspense>
              ),
            },
            {
              path: "checkout",
              element: (
                <Suspense fallback={<PageLoader />}>
                  <Checkout />
                </Suspense>
              ),
            },
            {
              path: "account",
              element: (
                <Suspense fallback={<PageLoader />}>
                  <Account />
                </Suspense>
              ),
            },
          ],
        },
        {
          path: "*",
          element: (
            <Suspense fallback={<PageLoader />}>
              <NotFound />
            </Suspense>
          ),
        },
      ],
    },
  ]);

  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
