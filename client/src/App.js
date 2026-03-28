import { AuthProvider } from './context/AuthContext';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import { Toast } from './components/UI';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import AboutPage from './pages/AboutPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import CartPage from './pages/CartPage';
import WishlistPage from './pages/WishlistPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import { getStyles } from './styles/theme';

const Shell = () => {
  const { page, dark } = useApp();
  const s = getStyles(dark);

  const pages = {
    home: <HomePage />,
    products: <ProductsPage />,
    product: <ProductDetailPage />,
    about: <AboutPage />,
    auth: <AuthPage />,
    profile: <ProfilePage />,
    cart: <CartPage />,
    wishlist: <WishlistPage />,
    checkout: <CheckoutPage />,
    orders: <OrdersPage />,
  };

  if (page === 'auth') {
    return (
      <div style={{ background: s.bg, minHeight: '100vh', color: s.text }}>
        <main>{pages.auth}</main>
        <Toast />
      </div>
    );
  }

  return (
    <div style={{ background: s.bg, minHeight: '100vh', color: s.text }}>
      <Navbar />
      <main>{pages[page] || <HomePage />}</main>
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <Shell />
      </AppProvider>
    </AuthProvider>
  );
};
