import { useState, useEffect } from 'react';
import { getAllCustomers } from '../supabase/queries';

const G = '#D4AF37';
const s = { bg2: '#111', card: '#141414', border: '#2a2a2a', text: '#f0f0f0', muted: '#888' };

const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState(null);
  const [search,    setSearch]    = useState('');

  useEffect(() => {
    getAllCustomers().then(({ data }) => { setCustomers(data || []); setLoading(false); });
  }, []);

  const filtered = customers.filter(c =>
    !search || c.full_name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search) || c.city?.toLowerCase().includes(search.toLowerCase())
  );

  const totalSpent = (c) => (c.orders || []).reduce((a, o) => a + +o.total, 0);

  return (
    <div>
      <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, color: s.text, marginBottom: 22 }}>
        Clients — {customers.length} inscrits
      </h1>
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Nom, email, téléphone, ville..." style={{ background: s.bg2, border: `1px solid ${s.border}`, color: s.text, padding: '10px 16px', borderRadius: 8, fontSize: 14, outline: 'none', width: '100%', maxWidth: 380, marginBottom: 20 }} />

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '400px 1fr' : '1fr', gap: 18, alignItems: 'start' }}>
        <div>
          {loading ? <div style={{ textAlign: 'center', padding: 40, color: s.muted }}>Chargement...</div> :
            filtered.map(c => (
              <div key={c.id} onClick={() => setSelected(selected?.id === c.id ? null : c)}
                style={{ background: s.card, border: `1.5px solid ${selected?.id === c.id ? G : s.border}`, borderRadius: 12, padding: '14px 18px', marginBottom: 10, cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'center', transition: 'border-color .2s' }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: `${G}20`, border: `2px solid ${G}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                  {c.avatar_url ? <img src={c.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 18 }}>👤</span>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: s.text, fontSize: 14 }}>{c.full_name || 'Sans nom'}</div>
                  <div style={{ color: s.muted, fontSize: 11, marginTop: 1 }}>{c.email}</div>
                  <div style={{ color: s.muted, fontSize: 11 }}>{c.phone}{c.city ? ` · ${c.city}` : ''}</div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ color: G, fontWeight: 800, fontSize: 14 }}>{totalSpent(c).toFixed(0)} MAD</div>
                  <div style={{ color: s.muted, fontSize: 11, marginTop: 1 }}>{(c.orders || []).length} commande(s)</div>
                </div>
              </div>
            ))
          }
          {!loading && filtered.length === 0 && <div style={{ textAlign: 'center', padding: 40, color: s.muted }}>Aucun client</div>}
        </div>

        {selected && (
          <div style={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 16, padding: 24, position: 'sticky', top: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 style={{ color: s.text, fontSize: 17 }}>Détail client</h2>
              <button onClick={() => setSelected(null)} style={{ background: 'transparent', border: 'none', color: s.muted, cursor: 'pointer', fontSize: 20 }}>✕</button>
            </div>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 20 }}>
              <div style={{ width: 60, height: 60, borderRadius: '50%', background: `${G}20`, border: `2px solid ${G}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {selected.avatar_url ? <img src={selected.avatar_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 26 }}>👤</span>}
              </div>
              <div>
                <div style={{ fontWeight: 800, color: s.text, fontSize: 17 }}>{selected.full_name || 'Sans nom'}</div>
                <div style={{ color: s.muted, fontSize: 13 }}>{selected.email}</div>
              </div>
            </div>
            <div style={{ background: s.bg2, borderRadius: 10, padding: 14, marginBottom: 18, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12 }}>
              {[['📱 Téléphone', selected.phone||'—'],['🏙️ Ville', selected.city||'—'],['📍 Adresse', selected.address||'—'],['📅 Inscrit', new Date(selected.created_at).toLocaleDateString('fr-MA')],['💰 Total', `${totalSpent(selected).toFixed(0)} MAD`],['📦 Commandes', (selected.orders||[]).length]].map(([label,val]) => (
                <div key={label}><div style={{ color: s.muted, fontSize: 10, marginBottom: 2 }}>{label}</div><div style={{ color: s.text, fontWeight: 600 }}>{val}</div></div>
              ))}
            </div>
            <div style={{ fontWeight: 700, color: s.text, marginBottom: 10, fontSize: 13 }}>Historique</div>
            {(selected.orders || []).length === 0 ? <div style={{ color: s.muted, fontSize: 13, textAlign: 'center', padding: 16 }}>Aucune commande</div> :
              (selected.orders || []).map(o => (
                <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${s.border}`, fontSize: 12 }}>
                  <div><div style={{ color: '#ccc', fontWeight: 600 }}>{o.order_number}</div><div style={{ color: s.muted, fontSize: 10 }}>{new Date(o.created_at).toLocaleDateString('fr-MA')}</div></div>
                  <div style={{ textAlign: 'right' }}><div style={{ color: G, fontWeight: 700 }}>{o.total} MAD</div><div style={{ color: s.muted, fontSize: 10 }}>{o.status}</div></div>
                </div>
              ))
            }
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCustomersPage;
