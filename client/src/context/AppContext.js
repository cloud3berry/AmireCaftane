import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AppContext = createContext();
export const useApp = () => useContext(AppContext);

const parseRoute = (pathname) => {
  if (pathname === '/' || pathname === '') return { page: 'home', productId: null };
  if (pathname === '/products') return { page: 'products', productId: null };
  if (pathname.startsWith('/products/')) {
    const productId = decodeURIComponent(pathname.replace('/products/', ''));
    return { page: 'product', productId: productId || null };
  }
  if (pathname === '/about') return { page: 'about', productId: null };
  if (pathname === '/services') return { page: 'services', productId: null };
  if (pathname === '/faq') return { page: 'faq', productId: null };
  if (pathname === '/notifications') return { page: 'notifications', productId: null };
  if (pathname === '/auth') return { page: 'auth', productId: null };
  if (pathname === '/profile') return { page: 'profile', productId: null };
  if (pathname === '/cart') return { page: 'cart', productId: null };
  if (pathname === '/wishlist') return { page: 'wishlist', productId: null };
  if (pathname === '/checkout') return { page: 'checkout', productId: null };
  if (pathname === '/orders') return { page: 'orders', productId: null };
  return { page: 'home', productId: null };
};

const getPathForPage = (page, productId) => {
  switch (page) {
    case 'home':
      return '/';
    case 'products':
      return '/products';
    case 'product':
      return productId ? `/products/${encodeURIComponent(productId)}` : '/products';
    case 'about':
      return '/about';
    case 'services':
      return '/services';
    case 'faq':
      return '/faq';
    case 'notifications':
      return '/notifications';
    case 'auth':
      return '/auth';
    case 'profile':
      return '/profile';
    case 'cart':
      return '/cart';
    case 'wishlist':
      return '/wishlist';
    case 'checkout':
      return '/checkout';
    case 'orders':
      return '/orders';
    default:
      return '/';
  }
};

const getStoredProduct = () => {
  try {
    return JSON.parse(sessionStorage.getItem('selectedProduct') || 'null');
  } catch {
    return null;
  }
};

export const AppProvider = ({ children }) => {
  const initialRoute = parseRoute(window.location.pathname);
  const [dark, setDark] = useState(() => localStorage.getItem('theme') !== 'light');
  const [page, setPageState] = useState(initialRoute.page);
  const [productId, setProductId] = useState(initialRoute.productId);
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cart') || '[]');
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wishlist') || '[]');
    } catch {
      return [];
    }
  });
  const [selectedProduct, setSelectedProductState] = useState(getStoredProduct);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    if (selectedProduct) {
      sessionStorage.setItem('selectedProduct', JSON.stringify(selectedProduct));
    } else {
      sessionStorage.removeItem('selectedProduct');
    }
  }, [selectedProduct]);

  useEffect(() => {
    const onPopState = () => {
      const route = parseRoute(window.location.pathname);
      setPageState(route.page);
      setProductId(route.productId);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const navigate = (nextPage, options = {}) => {
    const nextProductId = options.productId ?? (nextPage === 'product' ? selectedProduct?.id || productId : null);
    const path = getPathForPage(nextPage, nextProductId);
    if (options.replace) {
      window.history.replaceState({}, '', path);
    } else if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setPageState(nextPage);
    setProductId(nextProductId || null);
  };

  const setPage = (nextPage, options = {}) => {
    navigate(nextPage, options);
  };

  const setSelectedProduct = (product) => {
    setSelectedProductState(product);
    setProductId(product?.id || null);
  };

  const addToCart = (product, options = {}) => {
    const key = `${product.id}-${options.size}-${options.color}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === key);
      if (existing) {
        return prev.map((item) => (item.cartKey === key ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { ...product, ...options, cartKey: key, qty: 1 }];
    });
    showToast('Ajoute au panier');
  };

  const removeFromCart = (cartKey) => setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  const clearCart = () => setCart([]);

  const toggleWishlist = (product) => {
    setWishlist((prev) =>
      prev.find((item) => item.id === product.id)
        ? prev.filter((item) => item.id !== product.id)
        : [...prev, product]
    );
  };

  const cartTotal = cart.reduce(
    (sum, item) =>
      sum + (item.category === 'rent' ? (item.rent_price || 0) : (item.price || 0)) * item.qty,
    0
  );

  const value = useMemo(
    () => ({
      dark,
      setDark,
      page,
      setPage,
      cart,
      addToCart,
      removeFromCart,
      clearCart,
      cartTotal,
      wishlist,
      toggleWishlist,
      selectedProduct,
      setSelectedProduct,
      selectedProductId: productId,
      toast,
      showToast,
    }),
    [dark, page, cart, cartTotal, wishlist, selectedProduct, productId, toast]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
