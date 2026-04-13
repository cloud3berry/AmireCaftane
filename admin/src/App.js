import { useEffect, useState } from 'react';
import './styles/admin.css';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminProductsPage from './pages/AdminProductsPage';
import AdminArchivePage from './pages/AdminArchivePage';
import AdminOrdersPage from './pages/AdminOrdersPage';
import AdminSalesPage from './pages/AdminSalesPage';
import AdminCustomersPage from './pages/AdminCustomersPage';
import AdminSettingsPage from './pages/AdminSettingsPage';
import logo from './assets/logo.png';

const G = '#D4AF37';

const parseAdminRoute = (pathname) => {
  if (pathname === '/' || pathname === '') return 'sales';
  if (pathname === '/orders') return 'orders';
  if (pathname === '/products') return 'products';
  if (pathname === '/archive') return 'archive';
  if (pathname === '/customers') return 'customers';
  if (pathname === '/settings') return 'settings';
  return 'sales';
};

const adminPathForPage = (page) => {
  switch (page) {
    case 'orders':
      return '/orders';
    case 'products':
      return '/products';
    case 'archive':
      return '/archive';
    case 'customers':
      return '/customers';
    case 'settings':
      return '/settings';
    case 'sales':
    default:
      return '/';
  }
};

const NAV = [
  { id: 'sales', icon: 'Stats', label: 'Tableau de bord' },
  { id: 'orders', icon: 'Cmd', label: 'Commandes' },
  { id: 'products', icon: 'Prod', label: 'Produits' },
  { id: 'archive', icon: 'Arc', label: 'Archives' },
  { id: 'customers', icon: 'Cli', label: 'Clients' },
  { id: 'settings', icon: 'Cfg', label: 'Parametres' },
];

const PAGES = {
  sales: <AdminSalesPage />,
  orders: <AdminOrdersPage />,
  products: <AdminProductsPage />,
  archive: <AdminArchivePage />,
  customers: <AdminCustomersPage />,
  settings: <AdminSettingsPage />,
};

const AdminLayout = () => {
  const { admin, profile, loading, signOut } = useAdminAuth();
  const [page, setPage] = useState(() => parseAdminRoute(window.location.pathname));

  useEffect(() => {
    const onPopState = () => setPage(parseAdminRoute(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextPage) => {
    const nextPath = adminPathForPage(nextPage);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setPage(nextPage);
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 44, height: 44, borderRadius: '50%', border: `3px solid ${G}30`, borderTopColor: G, animation: 'spin .8s linear infinite' }} />
      </div>
    );
  }

  if (!admin) return <AdminLoginPage />;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0a0a' }}>
      <aside style={{ width: 230, background: '#0d0d0d', borderRight: '1px solid #1e1e1e', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100 }}>
        <div style={{ padding: '22px 18px', borderBottom: '1px solid #1e1e1e' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={logo} alt="logo" style={{ width: 38, height: 38, objectFit: 'contain' }} />
            <div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 13, fontWeight: 700, color: G, lineHeight: 1.2 }}>Amir El Caftane</div>
              <div style={{ fontSize: 9, color: '#555', letterSpacing: 2, textTransform: 'uppercase' }}>Administration</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '14px 10px' }}>
          {NAV.map(item => (
            <button key={item.id} onClick={() => navigate(item.id)} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 12px', borderRadius: 9, border: 'none', marginBottom: 3, cursor: 'pointer', fontSize: 13, fontWeight: 600, textAlign: 'left', transition: 'all .15s', background: page === item.id ? `${G}18` : 'transparent', color: page === item.id ? G : '#666', borderLeft: `3px solid ${page === item.id ? G : 'transparent'}` }}>
              <span style={{ fontSize: 14, minWidth: 28 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: '14px 18px', borderTop: '1px solid #1e1e1e' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: `${G}20`, border: `2px solid ${G}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>ADM</div>
            <div>
              <div style={{ color: '#f0f0f0', fontSize: 12, fontWeight: 600 }}>{profile?.full_name || 'Admin'}</div>
              <div style={{ color: '#555', fontSize: 10 }}>{admin?.email}</div>
            </div>
          </div>
          <button onClick={signOut} style={{ width: '100%', background: 'transparent', border: '1px solid #2a2a2a', color: '#666', padding: '7px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
            Deconnexion
          </button>
        </div>
      </aside>

      <main style={{ marginLeft: 230, flex: 1, padding: 32, minHeight: '100vh' }}>
        {PAGES[page]}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AdminAuthProvider>
      <AdminLayout />
    </AdminAuthProvider>
  );
}
