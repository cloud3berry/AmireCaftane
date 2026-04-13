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

const printOrderSheet = (order) => {
  const printWindow = window.open('', '_blank', 'width=1000,height=800');
  if (!printWindow) return;
  const itemRows = (order.order_items || [])
    .map((item) => `<tr><td>${item.title}</td><td>${item.quantity}</td><td>${item.size || '-'}</td><td>${item.subtotal} MAD</td></tr>`)
    .join('');

  printWindow.document.write(`
    <html>
      <head>
        <title>${order.order_number}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 32px; color: #1a1a1a; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border-bottom: 1px solid #ddd; padding: 10px; text-align: left; }
        </style>
      </head>
      <body>
        <h1>Fiche commande ${order.order_number}</h1>
        <p><strong>Client:</strong> ${order.customer_name}</p>
        <p><strong>Telephone:</strong> ${order.customer_phone}</p>
        <p><strong>Adresse:</strong> ${order.delivery_address}, ${order.delivery_city}</p>
        <p><strong>Statut:</strong> ${order.status}</p>
        <table>
          <thead><tr><th>Article</th><th>Qte</th><th>Taille</th><th>Montant</th></tr></thead>
          <tbody>${itemRows}</tbody>
        </table>
        <p><strong>Total:</strong> ${order.total} MAD</p>
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
};

const exportOrderCsv = (order) => {
  const rows = [
    ['order_number', order.order_number],
    ['customer_name', order.customer_name],
    ['customer_phone', order.customer_phone],
    ['customer_email', order.customer_email],
    ['delivery_address', order.delivery_address],
    ['delivery_city', order.delivery_city],
    ['status', order.status],
    ['payment_method', order.payment_method],
    ['payment_status', order.payment_status],
    ['total', order.total],
  ];

  (order.order_items || []).forEach((item, index) => {
    rows.push([`item_${index + 1}`, `${item.title} / ${item.quantity} / ${item.size || '-'} / ${item.subtotal} MAD`]);
  });

  const csv = rows.map(([key, value]) => `"${key}","${String(value || '').replace(/"/g, '""')}"`).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${order.order_number}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

const AdminOrdersPage = () => {
  const { admin } = useAdminAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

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
    setError('');
    const defaults = {
      confirmed: 'Commande confirmee.',
      preparing: 'En cours de preparation.',
      shipped: 'En route.',
      out_for_delivery: 'Livreur en chemin.',
      delivered: 'Livree avec succes.',
      cancelled: 'Commande annulee.',
    };
    const result = await updateOrderStatus(selected.id, newStatus, statusMsg || defaults[newStatus] || '', admin.id);
    setUpdating(false);
    if (result?.error) {
      setError(result.error.message || 'Erreur lors de la mise a jour du statut.');
      return;
    }
    setStatusMsg('');
    await load();
  };

  const filtered = orders.filter((order) => {
    const matchesFilter = filter === 'all' || order.status === filter;
    const matchesSearch = !search
      || order.order_number?.includes(search)
      || order.customer_name?.toLowerCase().includes(search.toLowerCase())
      || order.customer_phone?.includes(search);
    return matchesFilter && matchesSearch;
  });

  const getStatusStyle = (status) => STATUS.find((item) => item.id === status) || { color: '#888', label: status };
  const paymentMap = { cash: 'Livraison', stripe: 'Stripe', paypal: 'PayPal', cmi: 'CMI' };

  return (
    <div>
      <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, color: s.text, marginBottom: 22 }}>Commandes</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Numero, nom, telephone..." style={{ background: s.bg2, border: `1px solid ${s.border}`, color: s.text, padding: '9px 14px', borderRadius: 8, fontSize: 13, outline: 'none', minWidth: 240 }} />
        {['all', ...STATUS.map((item) => item.id)].map((value) => (
          <button key={value} onClick={() => setFilter(value)} style={{ background: filter === value ? `linear-gradient(135deg,${G},#A08020)` : s.bg2, color: filter === value ? '#000' : s.muted, border: `1px solid ${filter === value ? G : s.border}`, padding: '7px 12px', borderRadius: 7, cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
            {value === 'all' ? 'Toutes' : STATUS.find((item) => item.id === value)?.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '380px 1fr' : '1fr', gap: 18, alignItems: 'start' }}>
        <div>
          {loading ? <div style={{ textAlign: 'center', padding: 40, color: s.muted }}>Chargement...</div> : filtered.map((order) => {
            const status = getStatusStyle(order.status);
            return (
              <div key={order.id} onClick={() => setSelected(selected?.id === order.id ? null : order)} style={{ background: s.card, border: `1.5px solid ${selected?.id === order.id ? G : s.border}`, borderRadius: 12, padding: '14px 18px', marginBottom: 10, cursor: 'pointer', transition: 'border-color .2s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 800, color: s.text, fontSize: 14 }}>{order.order_number}</div>
                    <div style={{ fontWeight: 600, color: '#ccc', fontSize: 13, marginTop: 2 }}>{order.customer_name}</div>
                    <div style={{ color: s.muted, fontSize: 11, marginTop: 1 }}>{order.customer_phone} - {new Date(order.created_at).toLocaleDateString('fr-MA')}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, color: G, fontSize: 16 }}>{order.total} MAD</div>
                    <div style={{ marginTop: 4, padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700, background: `${status.color}20`, color: status.color }}>{status.label}</div>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18, alignItems: 'center' }}>
              <div>
                <h2 style={{ color: s.text, fontSize: 18 }}>{selected.order_number}</h2>
                <div style={{ color: s.muted, fontSize: 12, marginTop: 4 }}>{selected.payment_status || 'pending'} - {paymentMap[selected.payment_method]}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => printOrderSheet(selected)} style={{ background: `${G}18`, color: G, border: `1px solid ${G}40`, padding: '8px 12px', borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}>Imprimer</button>
                <button onClick={() => exportOrderCsv(selected)} style={{ background: 'transparent', color: s.text, border: `1px solid ${s.border}`, padding: '8px 12px', borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}>Exporter CSV</button>
                <button onClick={() => setSelected(null)} style={{ background: 'transparent', border: 'none', color: s.muted, cursor: 'pointer', fontSize: 20 }}>X</button>
              </div>
            </div>

            <div style={{ background: s.bg2, borderRadius: 10, padding: 14, marginBottom: 16, fontSize: 13 }}>
              <div style={{ fontWeight: 700, color: s.text, marginBottom: 8 }}>Client</div>
              <div style={{ color: '#ccc' }}>{selected.customer_name}</div>
              <div style={{ color: s.muted }}>{selected.customer_email}</div>
              <div style={{ color: s.muted }}>{selected.customer_phone}</div>
              <div style={{ color: s.muted, marginTop: 4 }}>{selected.delivery_address}, {selected.delivery_city}</div>
              {selected.event_date && <div style={{ color: G, marginTop: 3 }}>Evenement: {new Date(selected.event_date).toLocaleDateString('fr-MA')}</div>}
              {selected.notes && <div style={{ color: s.muted, marginTop: 8, fontStyle: 'italic' }}>"{selected.notes}"</div>}
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 700, color: s.text, marginBottom: 8, fontSize: 13 }}>Articles</div>
              {selected.order_items?.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${s.border}`, fontSize: 12 }}>
                  <div>
                    <span style={{ color: '#ccc', fontWeight: 600 }}>{item.title}</span>
                    <span style={{ color: s.muted, marginLeft: 6 }}>x {item.quantity} - {item.size || '-'}</span>
                  </div>
                  <span style={{ color: G, fontWeight: 700 }}>{item.subtotal} MAD</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, color: G, fontSize: 16, marginTop: 8 }}>
                <span>Total</span><span>{selected.total} MAD</span>
              </div>
            </div>

            <div style={{ background: s.bg2, borderRadius: 10, padding: 14, marginBottom: 16 }}>
              <div style={{ fontWeight: 700, color: s.text, marginBottom: 10, fontSize: 13 }}>Historique</div>
              {(selected.order_tracking || []).length === 0 ? (
                <div style={{ color: s.muted, fontSize: 12 }}>Aucun historique.</div>
              ) : (
                [...selected.order_tracking].reverse().map((item) => (
                  <div key={item.id} style={{ marginBottom: 10, paddingBottom: 10, borderBottom: `1px solid ${s.border}` }}>
                    <div style={{ color: s.text, fontWeight: 700, fontSize: 12 }}>{item.status}</div>
                    <div style={{ color: s.muted, fontSize: 12, marginTop: 3 }}>{item.message}</div>
                    <div style={{ color: '#666', fontSize: 10, marginTop: 3 }}>{new Date(item.created_at).toLocaleString('fr-MA')}</div>
                  </div>
                ))
              )}
            </div>

            <div style={{ background: s.bg2, borderRadius: 10, padding: 14 }}>
              <div style={{ fontWeight: 700, color: s.text, marginBottom: 10, fontSize: 13 }}>Mettre a jour le statut</div>
              {error && <div style={{ color: s.error, fontSize: 12, marginBottom: 10 }}>{error}</div>}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                {STATUS.map((status) => (
                  <button key={status.id} onClick={() => !updating && handleStatusUpdate(status.id)} style={{ padding: '6px 10px', borderRadius: 7, border: `1px solid ${selected.status === status.id ? status.color : s.border}`, background: selected.status === status.id ? `${status.color}25` : 'transparent', color: selected.status === status.id ? status.color : s.muted, cursor: updating ? 'not-allowed' : 'pointer', fontSize: 11, fontWeight: 600 }}>
                    {status.label}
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
