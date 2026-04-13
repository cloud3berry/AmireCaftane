import { useEffect, useState } from 'react';
import { Logo } from './UI';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { getStyles } from '../styles/theme';
import { getNotificationsByUser } from '../supabase/queries';

const Navbar = () => {
  const { dark, setDark, page, setPage, cart, wishlist } = useApp();
  const { user, profile, signOut } = useAuth();
  const s = getStyles(dark);
  const [open, setOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setNotificationCount(0);
      return;
    }

    getNotificationsByUser(user.id).then(({ data }) => {
      const unread = (data || []).filter((notification) => !notification.read_at).length;
      setNotificationCount(unread);
    });
  }, [user, page]);

  const link = (id, label, badge) => (
    <button
      key={id}
      onClick={() => setPage(id)}
      style={{
        background: page === id ? `linear-gradient(135deg,${s.gold},${s.goldDark})` : 'transparent',
        color: page === id ? '#000' : s.text,
        border: 'none',
        padding: '8px 14px',
        borderRadius: 999,
        cursor: 'pointer',
        fontSize: 13,
        fontWeight: 700,
        position: 'relative',
      }}
    >
      {label}
      {badge > 0 && (
        <span
          style={{
            position: 'absolute',
            top: 1,
            right: 1,
            background: s.gold,
            color: '#000',
            borderRadius: '50%',
            width: 15,
            height: 15,
            fontSize: 9,
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {badge}
        </span>
      )}
    </button>
  );

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: s.navBg,
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${s.cardBorder}`,
        minHeight: 74,
        padding: '0 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <div onClick={() => setPage('home')} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
        <Logo size={44} />
        <div>
          <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 22, fontWeight: 700, color: s.gold, lineHeight: 1.1 }}>
            Amir El Caftane
          </div>
          <div style={{ fontSize: 9, color: s.textMuted, letterSpacing: 3, textTransform: 'uppercase' }}>Mode Marocaine</div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        {link('home', 'Accueil')}
        {link('products', 'Collection')}
        {link('about', 'Maison')}
        {link('services', 'Services')}
        {link('faq', 'FAQ')}
        {user && link('orders', 'Commandes')}
        {user && link('notifications', 'Alertes', notificationCount)}
        {link('wishlist', 'Favoris', wishlist.length)}
        {link('cart', 'Panier', cart.length)}

        <div style={{ width: 1, height: 20, background: s.cardBorder, margin: '0 6px' }} />

        <button
          onClick={() => setDark(!dark)}
          style={{
            background: 'transparent',
            border: `1px solid ${s.cardBorder}`,
            color: s.textMuted,
            padding: '6px 12px',
            borderRadius: 999,
            cursor: 'pointer',
            fontSize: 12,
          }}
        >
          {dark ? 'Clair' : 'Sombre'}
        </button>

        {user ? (
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setOpen(!open)}
              style={{
                background: `${s.gold}20`,
                border: `1px solid ${s.gold}60`,
                color: s.gold,
                padding: '7px 14px',
                borderRadius: 999,
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="" style={{ width: 22, height: 22, borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                'Compte'
              )}
              {profile?.full_name?.split(' ')[0] || 'Mon compte'}
            </button>
            {open && (
              <div
                style={{
                  position: 'absolute',
                  top: '110%',
                  right: 0,
                  background: s.card,
                  border: `1px solid ${s.cardBorder}`,
                  borderRadius: 14,
                  minWidth: 190,
                  boxShadow: s.shadow,
                  overflow: 'hidden',
                  zIndex: 200,
                }}
              >
                {[['profile', 'Mon Profil'], ['orders', 'Commandes'], ['notifications', `Notifications${notificationCount ? ` (${notificationCount})` : ''}`]].map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => {
                      setPage(id);
                      setOpen(false);
                    }}
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      padding: '12px 18px',
                      background: 'transparent',
                      border: 'none',
                      color: s.text,
                      cursor: 'pointer',
                      fontSize: 14,
                    }}
                    onMouseEnter={(event) => (event.target.style.background = s.bg2)}
                    onMouseLeave={(event) => (event.target.style.background = 'transparent')}
                  >
                    {label}
                  </button>
                ))}
                <div style={{ height: 1, background: s.cardBorder }} />
                <button
                  onClick={() => {
                    signOut();
                    setOpen(false);
                    setPage('home');
                  }}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    padding: '12px 18px',
                    background: 'transparent',
                    border: 'none',
                    color: '#e74c3c',
                    cursor: 'pointer',
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  Deconnexion
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => setPage('auth')}
            style={{
              background: `linear-gradient(135deg,${s.gold},${s.goldDark})`,
              color: '#000',
              border: 'none',
              padding: '8px 18px',
              borderRadius: 999,
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            Se connecter
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
