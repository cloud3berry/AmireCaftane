import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import { StatusBadge, Spinner, Btn } from '../components/UI';
import { getOrdersByUser } from '../supabase/queries';

const STEPS = ['pending', 'confirmed', 'preparing', 'shipped', 'out_for_delivery', 'delivered'];
const STEP_LABELS = {
  pending: 'Recue',
  confirmed: 'Confirmee',
  preparing: 'Preparation',
  shipped: 'Expediee',
  out_for_delivery: 'En livraison',
  delivered: 'Livree',
};

const OrdersPage = () => {
  const { user } = useAuth();
  const { dark, setPage } = useApp();
  const s = getStyles(dark);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    getOrdersByUser(user.id).then(({ data }) => {
      setOrders(data || []);
      setLoading(false);
    });
  }, [user]);

  if (!user) {
    return (
      <div style={{ padding: '120px 40px', textAlign: 'center', background: s.bg, minHeight: '100vh' }}>
        <div style={{ fontSize: 48 }}>Compte</div>
        <p style={{ color: s.textMuted, marginTop: 12 }}>Connectez-vous pour voir vos commandes</p>
        <Btn onClick={() => setPage('auth')} style={{ marginTop: 16 }}>Se connecter</Btn>
      </div>
    );
  }

  if (loading) {
    return <div style={{ padding: '120px 40px', background: s.bg, minHeight: '100vh' }}><Spinner /></div>;
  }

  return (
    <div style={{ padding: '88px 40px 60px', background: s.bg, minHeight: '100vh' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 38, color: s.text, marginBottom: 32 }}>Mes Commandes</h1>

        {orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ fontSize: 60 }}>Aucune</div>
            <p style={{ color: s.textMuted, fontSize: 18, marginTop: 14 }}>Aucune commande pour le moment</p>
            <Btn onClick={() => setPage('products')} style={{ marginTop: 20 }}>Decouvrir la collection</Btn>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: selected ? '380px 1fr' : '1fr', gap: 22, alignItems: 'start' }}>
            <div>
              {orders.map(order => (
                <div
                  key={order.id}
                  onClick={() => setSelected(selected?.id === order.id ? null : order)}
                  style={{ background: s.card, border: `1.5px solid ${selected?.id === order.id ? s.gold : s.cardBorder}`, borderRadius: 14, padding: 20, marginBottom: 12, cursor: 'pointer', transition: 'border-color .2s' }}
                  onMouseEnter={e => {
                    if (selected?.id !== order.id) e.currentTarget.style.borderColor = `${s.gold}60`;
                  }}
                  onMouseLeave={e => {
                    if (selected?.id !== order.id) e.currentTarget.style.borderColor = s.cardBorder;
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 800, color: s.text, fontSize: 16 }}>{order.order_number}</div>
                      <div style={{ color: s.textMuted, fontSize: 12, marginTop: 3 }}>{new Date(order.created_at).toLocaleDateString('fr-MA', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                      <div style={{ color: s.textMuted, fontSize: 12 }}>{order.order_items?.length || 0} article(s)</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 900, color: s.gold, fontSize: 18 }}>{order.total} MAD</div>
                      <div style={{ marginTop: 6 }}><StatusBadge status={order.status} /></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {selected && (
              <div style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 16, padding: 28 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
                  <h2 style={{ color: s.text, fontSize: 20 }}>{selected.order_number}</h2>
                  <button onClick={() => setSelected(null)} style={{ background: 'transparent', border: 'none', color: s.textMuted, cursor: 'pointer', fontSize: 20 }}>X</button>
                </div>
                <StatusBadge status={selected.status} />

                <div style={{ margin: '24px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', overflowX: 'auto', gap: 0, marginBottom: 20 }}>
                    {STEPS.map((step, i) => {
                      const currentIdx = STEPS.indexOf(selected.status);
                      const done = i <= currentIdx;
                      return (
                        <div key={step} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 60 }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: done ? `linear-gradient(135deg,${s.gold},${s.goldDark})` : s.bg3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, color: done ? '#000' : s.textMuted }}>
                              {done ? 'OK' : i + 1}
                            </div>
                            <div style={{ fontSize: 9, marginTop: 4, color: done ? s.gold : s.textMuted, textAlign: 'center', fontWeight: done ? 700 : 400 }}>{STEP_LABELS[step]}</div>
                          </div>
                          {i < STEPS.length - 1 && <div style={{ flex: 1, height: 2, background: i < STEPS.indexOf(selected.status) ? s.gold : s.bg3, margin: '0 2px', marginBottom: 18 }} />}
                        </div>
                      );
                    })}
                  </div>

                  {[...(selected.order_tracking || [])].reverse().map((t, i) => (
                    <div key={t.id} style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: i === 0 ? s.gold : '#444', marginTop: 5, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: i === 0 ? s.gold : s.textMuted }}>{STEP_LABELS[t.status] || t.status}</div>
                        <div style={{ fontSize: 12, color: s.textMuted }}>{t.message}</div>
                        <div style={{ fontSize: 11, color: '#555' }}>{new Date(t.created_at).toLocaleString('fr-MA')}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ background: s.bg2, borderRadius: 12, padding: 24, textAlign: 'center', border: `1px solid ${s.cardBorder}`, marginBottom: 20 }}>
                  <div style={{ fontSize: 32 }}>GPS</div>
                  <div style={{ color: s.textMuted, fontSize: 13, marginTop: 8 }}>Suivi GPS disponible des l'expedition</div>
                </div>

                <div style={{ fontWeight: 700, color: s.text, marginBottom: 10 }}>Articles</div>
                {selected.order_items?.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${s.cardBorder}`, fontSize: 13 }}>
                    <div>
                      <div style={{ color: s.text, fontWeight: 600 }}>{item.title}</div>
                      <div style={{ color: s.textMuted, fontSize: 11 }}>Taille: {item.size} · Qte: {item.quantity}</div>
                    </div>
                    <div style={{ color: s.gold, fontWeight: 700 }}>{item.subtotal} MAD</div>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 18, color: s.gold, marginTop: 10 }}>
                  <span>Total</span><span>{selected.total} MAD</span>
                </div>

                <div style={{ marginTop: 16, background: s.bg2, borderRadius: 10, padding: 14, fontSize: 12, color: s.textMuted }}>
                  <div>{selected.delivery_address}, {selected.delivery_city}</div>
                  {selected.event_date && <div style={{ marginTop: 3 }}>Evenement: {new Date(selected.event_date).toLocaleDateString('fr-MA')}</div>}
                  <div style={{ marginTop: 3 }}>{selected.payment_method === 'cash' ? 'Paiement a la livraison' : selected.payment_method?.toUpperCase()}</div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
