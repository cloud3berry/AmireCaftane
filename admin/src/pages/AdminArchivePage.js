import { useState, useEffect } from 'react';
import { getArchive, restoreProduct } from '../supabase/queries';

const G = '#D4AF37';
const s = { bg2: '#111', card: '#141414', border: '#2a2a2a', text: '#f0f0f0', muted: '#888', error: '#e74c3c', success: '#27ae60' };

const AdminArchivePage = () => {
  const [archive, setArchive] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState(null);

  const load = async () => {
    setLoading(true);
    const { data } = await getArchive();
    setArchive(data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleRestore = async (id) => {
    setRestoring(id);
    await restoreProduct(id);
    setRestoring(null);
    load();
  };

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, color: s.text }}>Archives</h1>
        <p style={{ color: s.muted, fontSize: 14, marginTop: 5 }}>{archive.length} produit(s) archive(s)</p>
      </div>
      {loading ? <div style={{ textAlign: 'center', padding: 60, color: s.muted }}>Chargement...</div> :
        archive.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 80, color: s.muted }}>
            <div style={{ fontSize: 32, fontWeight: 700 }}>Archive</div>
            <p style={{ marginTop: 12 }}>Aucun produit archive</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 18 }}>
            {archive.map((item) => (
              <div key={item.id} style={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 14, overflow: 'hidden', opacity: 0.85 }}>
                <div style={{ height: 150, background: '#1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                  {item.images?.[0] ? <img src={item.images[0]} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(50%)' }} /> : <span style={{ fontSize: 22, fontWeight: 700 }}>Archive</span>}
                  <div style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(0,0,0,0.7)', color: '#888', fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, letterSpacing: 1 }}>ARCHIVE</div>
                </div>
                <div style={{ padding: '14px 16px 18px' }}>
                  <div style={{ fontSize: 10, color: s.muted, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 3 }}>{item.type} - {item.category === 'rent' ? 'Location' : 'Achat'}</div>
                  <div style={{ fontWeight: 700, color: s.text, fontSize: 15, marginBottom: 6 }}>{item.title}</div>
                  {item.reason && <div style={{ background: '#e74c3c12', border: '1px solid #e74c3c25', borderRadius: 6, padding: '6px 10px', fontSize: 11, color: '#e74c3c80', marginBottom: 10 }}>Raison: {item.reason}</div>}
                  <div style={{ fontSize: 11, color: s.muted, marginBottom: 12 }}>Archive le {new Date(item.archived_at).toLocaleDateString('fr-MA', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 700, color: G, fontSize: 16 }}>{item.price} MAD</div>
                    <button onClick={() => handleRestore(item.id)} disabled={restoring === item.id} style={{ background: restoring === item.id ? '#555' : `${G}20`, color: G, border: `1px solid ${G}60`, padding: '7px 14px', borderRadius: 8, cursor: restoring === item.id ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: 12 }}>
                      {restoring === item.id ? '...' : 'Restaurer'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
};

export default AdminArchivePage;
