import { useState, useEffect } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { getSalesAnalytics } from '../supabase/queries';

const G = '#D4AF37';
const s = { bg2: '#111', card: '#141414', border: '#2a2a2a', text: '#f0f0f0', muted: '#888' };

const StatCard = ({ title, value, sub, icon, trend }) => (
  <div style={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 14, padding: '20px 22px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ color: s.muted, fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>{title}</div>
        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 30, fontWeight: 900, color: G, marginTop: 6 }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: s.muted, marginTop: 3 }}>{sub}</div>}
      </div>
      <div style={{ fontSize: 30 }}>{icon}</div>
    </div>
    {trend !== undefined && (
      <div style={{ marginTop: 10, fontSize: 12, fontWeight: 700, color: trend >= 0 ? '#27ae60' : '#e74c3c' }}>
        {trend >= 0 ? '▲' : '▼'} {Math.abs(trend).toFixed(1)}% vs mois précédent
      </div>
    )}
  </div>
);

const AdminSalesPage = () => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSalesAnalytics().then(d => { setData(d); setLoading(false); });
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: s.muted }}>Chargement des données...</div>;

  const thisTotal = data.thisMonth.reduce((a, o) => a + +o.total, 0);
  const lastTotal = data.lastMonth.reduce((a, o) => a + +o.total, 0);
  const trend = lastTotal ? ((thisTotal - lastTotal) / lastTotal) * 100 : 0;

  const chartData = Array.from({ length: 31 }, (_, i) => {
    const day = i + 1;
    const tm  = data.thisMonth.filter(o => new Date(o.created_at).getDate() === day).reduce((a, o) => a + +o.total, 0);
    const lm  = data.lastMonth.filter(o => new Date(o.created_at).getDate() === day).reduce((a, o) => a + +o.total, 0);
    return { day, 'Ce mois': tm, 'Mois précédent': lm };
  });

  const paymentData = ['cash','stripe','paypal','cmi'].map(m => ({
    name: { cash:'Livraison', stripe:'Stripe', paypal:'PayPal', cmi:'CMI' }[m],
    value: data.thisMonth.filter(o => o.payment_method === m).length,
  })).filter(d => d.value > 0);

  const PIE_COLORS = ['#D4AF37','#3498db','#27ae60','#9b59b6'];

  return (
    <div>
      <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, color: s.text, marginBottom: 28 }}>Tableau des Ventes</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
        <StatCard title="Ce mois" value={`${thisTotal.toFixed(0)} MAD`} icon="💰" trend={trend} />
        <StatCard title="Mois précédent" value={`${lastTotal.toFixed(0)} MAD`} icon="📅" />
        <StatCard title="Commandes ce mois" value={data.thisMonth.length} icon="📦" sub={`vs ${data.lastMonth.length} le mois dernier`} />
        <StatCard title="Panier moyen" value={data.thisMonth.length ? `${(thisTotal / data.thisMonth.length).toFixed(0)} MAD` : '—'} icon="🛒" />
      </div>

      <div style={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 16, padding: 22, marginBottom: 22 }}>
        <h3 style={{ color: s.text, marginBottom: 18, fontSize: 15 }}>Ce mois vs Mois précédent</h3>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={G} stopOpacity={0.3}/><stop offset="95%" stopColor={G} stopOpacity={0}/></linearGradient>
              <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#666" stopOpacity={0.2}/><stop offset="95%" stopColor="#666" stopOpacity={0}/></linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
            <XAxis dataKey="day" stroke={s.muted} tick={{ fontSize: 10 }} />
            <YAxis stroke={s.muted} tick={{ fontSize: 10 }} tickFormatter={v => `${v}`} />
            <Tooltip contentStyle={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 8, color: s.text }} formatter={v => [`${v} MAD`]} />
            <Area type="monotone" dataKey="Ce mois" stroke={G} strokeWidth={2} fill="url(#g1)" />
            <Area type="monotone" dataKey="Mois précédent" stroke="#555" strokeWidth={1.5} fill="url(#g2)" strokeDasharray="4 4" />
            <Legend wrapperStyle={{ color: s.muted, fontSize: 12 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
        <div style={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 16, padding: 22 }}>
          <h3 style={{ color: s.text, marginBottom: 16, fontSize: 15 }}>Ventes par jour (ce mois)</h3>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
              <XAxis dataKey="day" stroke={s.muted} tick={{ fontSize: 10 }} />
              <YAxis stroke={s.muted} tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 8, color: s.text }} />
              <Bar dataKey="Ce mois" fill={G} radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 16, padding: 22 }}>
          <h3 style={{ color: s.text, marginBottom: 16, fontSize: 15 }}>Modes de paiement</h3>
          {paymentData.length > 0 ? (
            <ResponsiveContainer width="100%" height={210}>
              <PieChart>
                <Pie data={paymentData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                  {paymentData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 8, color: s.text }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: s.muted, fontSize: 13 }}>Aucune donnée ce mois</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSalesPage;
