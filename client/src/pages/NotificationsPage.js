import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Btn, Spinner } from '../components/UI';
import { getStyles } from '../styles/theme';
import { getNotificationsByUser, markNotificationRead } from '../supabase/queries';

const NotificationsPage = () => {
  const { user } = useAuth();
  const { dark, setPage, showToast } = useApp();
  const s = getStyles(dark);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    const { data } = await getNotificationsByUser(user.id);
    setNotifications(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadNotifications();
  }, [user]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read_at).length,
    [notifications]
  );

  const handleOpen = async (notification) => {
    if (!notification.read_at) {
      await markNotificationRead(notification.id);
      setNotifications((prev) =>
        prev.map((item) => (item.id === notification.id ? { ...item, read_at: new Date().toISOString() } : item))
      );
    }

    if (notification.order_id) {
      setPage('orders');
      showToast('Commande ouverte depuis vos notifications');
    }
  };

  if (!user) {
    return (
      <div style={{ padding: '120px 40px', textAlign: 'center', background: s.bg, minHeight: '100vh' }}>
        <div style={{ fontSize: 48, color: s.gold, fontWeight: 700 }}>Alertes</div>
        <p style={{ color: s.textMuted, marginTop: 12 }}>Connectez-vous pour voir vos notifications.</p>
        <Btn onClick={() => setPage('auth')} style={{ marginTop: 16 }}>Se connecter</Btn>
      </div>
    );
  }

  if (loading) {
    return <div style={{ padding: '120px 40px', background: s.bg, minHeight: '100vh' }}><Spinner /></div>;
  }

  return (
    <div style={{ padding: '96px 40px 70px', background: s.bg, minHeight: '100vh' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', marginBottom: 28 }}>
          <div>
            <div style={{ color: s.gold, fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 8 }}>Centre de notifications</div>
            <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 52, color: s.text }}>Vos alertes boutique</h1>
          </div>
          <div style={{ color: s.textMuted, fontSize: 14 }}>{unreadCount} non lue(s)</div>
        </div>

        {notifications.length === 0 ? (
          <div style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 22, padding: 36, textAlign: 'center' }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: s.gold }}>Aucune notification</div>
            <div style={{ color: s.textMuted, marginTop: 8 }}>Les mises a jour de commande apparaitront ici.</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 14 }}>
            {notifications.map((notification) => (
              <button
                key={notification.id}
                onClick={() => handleOpen(notification)}
                style={{
                  background: notification.read_at ? s.card : `${s.gold}10`,
                  border: `1px solid ${notification.read_at ? s.cardBorder : `${s.gold}45`}`,
                  borderRadius: 18,
                  padding: 20,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <div style={{ color: s.text, fontWeight: 800, fontSize: 16 }}>{notification.title}</div>
                    <div style={{ color: s.textMuted, lineHeight: 1.8, marginTop: 6, fontSize: 14 }}>{notification.message}</div>
                  </div>
                  {!notification.read_at && <div style={{ color: s.gold, fontSize: 11, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase' }}>Nouveau</div>}
                </div>
                <div style={{ color: s.textMuted, fontSize: 12, marginTop: 10 }}>
                  {new Date(notification.created_at).toLocaleString('fr-MA')}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
