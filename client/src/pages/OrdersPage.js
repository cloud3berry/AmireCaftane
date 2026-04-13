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

const printInvoice = (order) => {
  const invoiceWindow = window.open('', '_blank', 'width=900,height=800');
  if (!invoiceWindow) return;

  const rows = (order.order_items || [])
    .map((item) => `<tr><td>${item.title}</td><td>${item.size || '-'}</td><td>${item.quantity}</td><td>${item.subtotal} MAD</td></tr>`)
    .join('');

  invoiceWindow.document.write(`
    <html>
      <head>
        <title>${order.order_number}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 32px; color: #1f1f1f; }
          h1, h2 { margin: 0 0 12px; }
          table { width: 100%; border-collapse: collapse; margin-top: 18px; }
          th, td { border-bottom: 1px solid #ddd; padding: 10px; text-align: left; }
          .meta { margin-top: 18px; color: #555; }
        </style>
      </head>
      <body>
        <h1>Amir El Caftane</h1>
        <h2>Recapitulatif de commande ${order.order_number}</h2>
        <div class="meta">Date: ${new Date(order.created_at).toLocaleDateString('fr-MA')}</div>
        <div class="meta">Client: ${order.customer_name}</div>
        <div class="meta">Adresse: ${order.delivery_address}, ${order.delivery_city}</div>
        <table>
          <thead><tr><th>Article</th><th>Taille</th><th>Qte</th><th>Montant</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <div class="meta"><strong>Total:</strong> ${order.total} MAD</div>
      </body>
    </html>
  `);
  invoiceWindow.document.close();
  invoiceWindow.focus();
  invoiceWindow.print();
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
      <div style={{ maxWidth: 1150, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', marginBottom: 32 }}>
          <div>
            <div style={{ color: s.gold, fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 10 }}>Suivi client</div>
            <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 52, color: s.text }}>Mes Commandes</h1>
          </div>
          <div style={{ color: s.textMuted, fontSize: 14 }}>{orders.length} commande(s)</div>
        </div>

        {orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ fontSize: 60 }}>Aucune</div>
            <p style={{ color: s.textMuted, fontSize: 18, marginTop: 14 }}>Aucune commande pour le moment</p>
            <Btn onClick={() => setPage('products')} style={{ marginTop: 20 }}>Decouvrir la collection</Btn>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: selected ? '380px 1fr' : '1fr', gap: 22, alignItems: 'start' }}>
            <div>
              {orders.map((order) => (
                <div
                  key={order.id}
                  onClick={() => setSelected(selected?.id === order.id ? null : order)}
                  style={{ background: s.card, border: `1.5px solid ${selected?.id === order.id ? s.gold : s.cardBorder}`, borderRadius: 18, padding: 20, marginBottom: 12, cursor: 'pointer', transition: 'border-color .2s', boxShadow: s.shadow }}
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
              <div style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 20, padding: 28, boxShadow: s.shadow }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, alignItems: 'center' }}>
                  <div>
                    <h2 style={{ color: s.text, fontSize: 24, marginBottom: 6 }}>{selected.order_number}</h2>
                    <StatusBadge status={selected.status} />
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <Btn variant="outline" onClick={() => printInvoice(selected)}>Imprimer</Btn>
                    <button onClick={() => setSelected(null)} style={{ background: 'transparent', border: 'none', color: s.textMuted, cursor: 'pointer', fontSize: 20 }}>X</button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 22 }}>
                  {[
                    ['Paiement', selected.payment_method === 'cash' ? 'Paiement a la livraison' : selected.payment_method?.toUpperCase()],
                    ['Statut paiement', selected.payment_status || 'pending'],
                    ['Date', new Date(selected.created_at).toLocaleDateString('fr-MA')],
                  ].map(([label, value]) => (
                    <div key={label} style={{ background: s.bg2, borderRadius: 14, padding: 14, border: `1px solid ${s.cardBorder}` }}>
                      <div style={{ color: s.textMuted, fontSize: 11, letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 6 }}>{label}</div>
                      <div style={{ color: s.text, fontWeight: 700 }}>{value}</div>
                    </div>
                  ))}
                </div>

                <div style={{ margin: '24px 0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', overflowX: 'auto', gap: 0, marginBottom: 20 }}>
                    {STEPS.map((step, index) => {
                      const currentIdx = STEPS.indexOf(selected.status);
                      const done = index <= currentIdx;
                      return (
                        <div key={step} style={{ display: 'flex', alignItems: 'center', flex: index < STEPS.length - 1 ? 1 : 'none' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 60 }}>
                            <div style={{ width: 34, height: 34, borderRadius: '50%', background: done ? `linear-gradient(135deg,${s.gold},${s.goldDark})` : s.bg3, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, color: done ? '#000' : s.textMuted }}>
                              {done ? 'OK' : index + 1}
                            </div>
                            <div style={{ fontSize: 10, marginTop: 6, color: done ? s.gold : s.textMuted, textAlign: 'center', fontWeight: done ? 700 : 400 }}>{STEP_LABELS[step]}</div>
                          </div>
                          {index < STEPS.length - 1 && <div style={{ flex: 1, height: 2, background: index < currentIdx ? s.gold : s.bg3, margin: '0 2px', marginBottom: 18 }} />}
                        </div>
                      );
                    })}
                  </div>

                  {[...(selected.order_tracking || [])].reverse().map((tracking, index) => (
                    <div key={tracking.id} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: index === 0 ? s.gold : '#444', marginTop: 6, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: index === 0 ? s.gold : s.text }}>{STEP_LABELS[tracking.status] || tracking.status}</div>
                        <div style={{ fontSize: 13, color: s.textMuted, lineHeight: 1.7 }}>{tracking.message}</div>
                        <div style={{ fontSize: 11, color: '#777' }}>{new Date(tracking.created_at).toLocaleString('fr-MA')}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr .8fr', gap: 16 }}>
                  <div style={{ background: s.bg2, borderRadius: 16, padding: 18, border: `1px solid ${s.cardBorder}` }}>
                    <div style={{ fontWeight: 700, color: s.text, marginBottom: 10 }}>Articles</div>
                    {selected.order_items?.map((item) => (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: `1px solid ${s.cardBorder}`, fontSize: 13 }}>
                        <div>
                          <div style={{ color: s.text, fontWeight: 700 }}>{item.title}</div>
                          <div style={{ color: s.textMuted, fontSize: 11 }}>Taille: {item.size || '-'} - Couleur: {item.color || '-'} - Qte: {item.quantity}</div>
                        </div>
                        <div style={{ color: s.gold, fontWeight: 700 }}>{item.subtotal} MAD</div>
                      </div>
                    ))}
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 18, color: s.gold, marginTop: 12 }}>
                      <span>Total</span><span>{selected.total} MAD</span>
                    </div>
                  </div>

                  <div style={{ background: s.bg2, borderRadius: 16, padding: 18, border: `1px solid ${s.cardBorder}` }}>
                    <div style={{ fontWeight: 700, color: s.text, marginBottom: 10 }}>Livraison</div>
                    <div style={{ color: s.textMuted, fontSize: 13, lineHeight: 1.8 }}>
                      <div>{selected.customer_name}</div>
                      <div>{selected.delivery_address}</div>
                      <div>{selected.delivery_city}</div>
                      <div>{selected.customer_phone}</div>
                      {selected.event_date && <div>Evenement: {new Date(selected.event_date).toLocaleDateString('fr-MA')}</div>}
                    </div>
                    {selected.notes && (
                      <div style={{ marginTop: 14 }}>
                        <div style={{ color: s.text, fontWeight: 700, marginBottom: 6 }}>Notes</div>
                        <div style={{ color: s.textMuted, fontSize: 13, lineHeight: 1.7 }}>{selected.notes}</div>
                      </div>
                    )}
                  </div>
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
