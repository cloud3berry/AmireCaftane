import { useState, useEffect } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { getAllOrders, updateOrderStatus } from '../supabase/queries';

const G = '#D4AF37';
const s = { bg2: '#111', card: '#141414', border: '#2a2a2a', text: '#f0f0f0', muted: '#888', error: '#e74c3c', success: '#27ae60' };

const STATUS = [
  { id: 'pending', label: 'En attente', color: '#f39c12' },
  { id: 'confirmed', label: 'Confirmee', color: '#D4AF37' },
  { id: 'preparing', label: 'Preparation', color: '#3498db' },
  { id: 'shipped', label: 'Expediee', color: '#9b59b6' },
  { id: 'out_for_delivery', label: 'En livraison', color: '#e67e22' },
  { id: 'delivered', label: 'Livree', color: '#27ae60' },
  { id: 'cancelled', label: 'Annulee', color: '#e74c3c' },
];

const AdminOrdersPage = () => {
  const { admin } = useAdminAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await getAllOrders();
    setOrders(data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusUpdate = async (newStatus) => {
    if (!selected) return;
    setUpdating(true);
    const defaults = {
      confirmed: 'Commande confirmee.',
      preparing: 'En cours de preparation.',
      shipped: 'En route.',
      out_for_delivery: 'Livreur en chemin.',
      delivered: 'Livree avec succes.',
      cancelled: 'Commande annulee.',
    };
    await updateOrderStatus(selected.id, newStatus, statusMsg || defaults[newStatus] || '', admin.id);
    setUpdating(false);
    setStatusMsg('');
    await load();
  };

  const filtered = orders.filter(o => {
    const mf = filter === 'all' || o.status === filter;
    const ms = !search || o.order_number?.includes(search) || o.customer_name?.toLowerCase().includes(search.toLowerCase()) || o.customer_phone?.includes(search);
    return mf && ms;
  });

  const getStatusStyle = (status) => STATUS.find(x => x.id === status) || { color: '#888', label: status };
  const paymentMap = { cash: 'Livraison', stripe: 'Stripe', paypal: 'PayPal', cmi: 'CMI' };

  return (
    <div>
      <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, color: s.text, marginBottom: 22 }}>Commandes</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Numero, nom, telephone..." style={{ background: s.bg2, border: `1px solid ${s.border}`, color: s.text, padding: '9px 14px', borderRadius: 8, fontSize: 13, outline: 'none', minWidth: 240 }} />
        {['all', ...STATUS.map(x => x.id)].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ background: filter === f ? `linear-gradient(135deg,${G},#A08020)` : s.bg2, color: filter === f ? '#000' : s.muted, border: `1px solid ${filter === f ? G : s.border}`, padding: '7px 12px', borderRadius: 7, cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
            {f === 'all' ? 'Toutes' : STATUS.find(x => x.id === f)?.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '380px 1fr' : '1fr', gap: 18, alignItems: 'start' }}>
        <div>
          {loading ? <div style={{ textAlign: 'center', padding: 40, color: s.muted }}>Chargement...</div> : filtered.map(order => {
            const st = getStatusStyle(order.status);
            return (
              <div key={order.id} onClick={() => setSelected(selected?.id === order.id ? null : order)} style={{ background: s.card, border: `1.5px solid ${selected?.id === order.id ? G : s.border}`, borderRadius: 12, padding: '14px 18px', marginBottom: 10, cursor: 'pointer', transition: 'border-color .2s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 800, color: s.text, fontSize: 14 }}>{order.order_number}</div>
                    <div style={{ fontWeight: 600, color: '#ccc', fontSize: 13, marginTop: 2 }}>{order.customer_name}</div>
                    <div style={{ color: s.muted, fontSize: 11, marginTop: 1 }}>{order.customer_phone} · {new Date(order.created_at).toLocaleDateString('fr-MA')}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, color: G, fontSize: 16 }}>{order.total} MAD</div>
                    <div style={{ marginTop: 4, padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700, background: `${st.color}20`, color: st.color }}>{st.label}</div>
                    <div style={{ color: s.muted, fontSize: 10, marginTop: 3 }}>{paymentMap[order.payment_method]}</div>
                  </div>
                </div>
              </div>
            );
          })}
          {!loading && filtered.length === 0 && <div style={{ textAlign: 'center', padding: 40, color: s.muted }}>Aucune commande</div>}
        </div>

        {selected && (
          <div style={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 16, padding: 24, position: 'sticky', top: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
              <h2 style={{ color: s.text, fontSize: 17 }}>{selected.order_number}</h2>
              <button onClick={() => setSelected(null)} style={{ background: 'transparent', border: 'none', color: s.muted, cursor: 'pointer', fontSize: 20 }}>X</button>
            </div>
            <div style={{ background: s.bg2, borderRadius: 10, padding: 14, marginBottom: 16, fontSize: 13 }}>
              <div style={{ fontWeight: 700, color: s.text, marginBottom: 8 }}>Client</div>
              <div style={{ color: '#ccc' }}>{selected.customer_name}</div>
              <div style={{ color: s.muted }}>{selected.customer_email}</div>
              <div style={{ color: s.muted }}>{selected.customer_phone}</div>
              <div style={{ color: s.muted, marginTop: 4 }}>{selected.delivery_address}, {selected.delivery_city}</div>
              {selected.event_date && <div style={{ color: G, marginTop: 3 }}>Evenement: {new Date(selected.event_date).toLocaleDateString('fr-MA')}</div>}
              {selected.notes && <div style={{ color: s.muted, marginTop: 3, fontStyle: 'italic' }}>"{selected.notes}"</div>}
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 700, color: s.text, marginBottom: 8, fontSize: 13 }}>Articles</div>
              {selected.order_items?.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${s.border}`, fontSize: 12 }}>
                  <div><span style={{ color: '#ccc', fontWeight: 600 }}>{item.title}</span><span style={{ color: s.muted, marginLeft: 6 }}>x {item.quantity} · {item.size}</span></div>
                  <span style={{ color: G, fontWeight: 700 }}>{item.subtotal} MAD</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, color: G, fontSize: 16, marginTop: 8 }}>
                <span>Total</span><span>{selected.total} MAD</span>
              </div>
            </div>
            <div style={{ background: s.bg2, borderRadius: 10, padding: 14 }}>
              <div style={{ fontWeight: 700, color: s.text, marginBottom: 10, fontSize: 13 }}>Mettre a jour le statut</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                {STATUS.map(st => (
                  <button key={st.id} onClick={() => !updating && handleStatusUpdate(st.id)} style={{ padding: '6px 10px', borderRadius: 7, border: `1px solid ${selected.status === st.id ? st.color : s.border}`, background: selected.status === st.id ? `${st.color}25` : 'transparent', color: selected.status === st.id ? st.color : s.muted, cursor: updating ? 'not-allowed' : 'pointer', fontSize: 11, fontWeight: 600 }}>
                    {st.label}
                  </button>
                ))}
              </div>
              <textarea value={statusMsg} onChange={e => setStatusMsg(e.target.value)} placeholder="Message pour le client (optionnel)..." rows={2} style={{ width: '100%', background: '#1a1a1a', border: `1px solid ${s.border}`, color: s.text, padding: '8px 12px', borderRadius: 8, fontSize: 12, outline: 'none', resize: 'none' }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrdersPage;
