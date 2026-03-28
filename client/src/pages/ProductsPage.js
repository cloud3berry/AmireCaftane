import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import { Spinner } from '../components/UI';
import { getProducts } from '../supabase/queries';

const ProductsPage = () => {
  const { dark, setPage, setSelectedProduct, addToCart, wishlist, toggleWishlist } = useApp();
  const s = getStyles(dark);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    getProducts().then(({ data }) => {
      setProducts(data || []);
      setLoading(false);
    });
  }, []);

  const filtered = products.filter(p => {
    const matchType = typeFilter === 'all' || p.type === typeFilter;
    const matchCat = catFilter === 'all' || p.category === catFilter;
    const matchSearch = !search || p.title?.toLowerCase().includes(search.toLowerCase());
    return matchType && matchCat && matchSearch;
  });

  const filterBtn = (active, onClick, label) => (
    <button onClick={onClick} style={{ background: active ? `linear-gradient(135deg,${s.gold},${s.goldDark})` : s.card, color: active ? '#000' : s.textMuted, border: `1px solid ${active ? s.gold : s.cardBorder}`, padding: '8px 18px', borderRadius: 50, cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all .2s' }}>
      {label}
    </button>
  );

  return (
    <div style={{ padding: '88px 40px 60px', background: s.bg, minHeight: '100vh' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ color: s.gold, fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 8 }}>Notre boutique</div>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 46, color: s.text }}>Collection</h1>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 16 }}>
          {filterBtn(typeFilter === 'all', () => setTypeFilter('all'), 'Tout')}
          {filterBtn(typeFilter === 'caftan', () => setTypeFilter('caftan'), 'Caftans')}
          {filterBtn(typeFilter === 'takchita', () => setTypeFilter('takchita'), 'Takchitas')}
          {filterBtn(typeFilter === 'jalaba', () => setTypeFilter('jalaba'), 'Jalabas')}
          <div style={{ width: 1, height: 32, background: s.cardBorder, margin: '0 4px' }} />
          {filterBtn(catFilter === 'all', () => setCatFilter('all'), 'Location et Achat')}
          {filterBtn(catFilter === 'rent', () => setCatFilter('rent'), 'Location')}
          {filterBtn(catFilter === 'buy', () => setCatFilter('buy'), 'Achat')}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 36 }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un produit..." style={{ background: s.card, border: `1.5px solid ${s.cardBorder}`, color: s.text, padding: '11px 20px', borderRadius: 50, fontSize: 14, outline: 'none', width: 320 }} onFocus={e => (e.target.style.borderColor = s.gold)} onBlur={e => (e.target.style.borderColor = s.cardBorder)} />
        </div>

        {loading ? <Spinner /> : (
          <>
            <div style={{ color: s.textMuted, fontSize: 13, marginBottom: 20, textAlign: 'center' }}>{filtered.length} produit(s)</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 24 }}>
              {filtered.map(p => {
                const isWished = wishlist.some(x => x.id === p.id);
                const price = p.category === 'rent' ? p.rent_price : p.price;
                return (
                  <div key={p.id} style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 18, overflow: 'hidden', transition: 'all .3s' }} onMouseEnter={e => { e.currentTarget.style.borderColor = s.gold; e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = `0 14px 44px ${s.gold}20`; }} onMouseLeave={e => { e.currentTarget.style.borderColor = s.cardBorder; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
                    <div onClick={() => { setSelectedProduct(p); setPage('product'); }} style={{ height: 220, background: dark ? '#1a1a1a' : '#f5f0e8', position: 'relative', overflow: 'hidden', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {p.images?.[0] ? <img src={p.images[0]} alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 80 }}>Produit</span>}
                      {!p.available && <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14 }}>INDISPONIBLE</div>}
                      {p.featured && <div style={{ position: 'absolute', top: 10, left: 10, background: s.gold, color: '#000', fontSize: 10, fontWeight: 800, padding: '3px 10px', borderRadius: 20 }}>VEDETTE</div>}
                      <button onClick={e => { e.stopPropagation(); toggleWishlist(p); }} style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.45)', border: 'none', color: isWished ? '#e74c3c' : '#fff', width: 36, height: 36, borderRadius: '50%', cursor: 'pointer', fontSize: 12 }}>
                        {isWished ? 'Retire' : 'Favori'}
                      </button>
                      {p.images?.length > 1 && <div style={{ position: 'absolute', bottom: 8, right: 8, background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '3px 7px', borderRadius: 20 }}>{p.images.length} photos</div>}
                    </div>
                    <div style={{ padding: '14px 16px 18px' }}>
                      <div style={{ fontSize: 10, color: s.gold, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 4 }}>{p.type} · {p.category === 'rent' ? 'Location' : 'Achat'}</div>
                      <div onClick={() => { setSelectedProduct(p); setPage('product'); }} style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, color: s.text, fontWeight: 700, marginBottom: 8, cursor: 'pointer' }}>{p.title}</div>
                      <div style={{ display: 'flex', gap: 5, marginBottom: 10 }}>
                        {(p.colors || []).slice(0, 5).map(c => <div key={c} style={{ width: 16, height: 16, borderRadius: '50%', background: c, border: `1.5px solid ${s.cardBorder}` }} />)}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontWeight: 900, fontSize: 19, color: s.gold }}>{price} MAD</div>
                        <button onClick={() => p.available && addToCart(p, { size: p.sizes?.[0], color: p.colors?.[0] })} disabled={!p.available} style={{ background: p.available ? `linear-gradient(135deg,${s.gold},${s.goldDark})` : s.bg3, color: p.available ? '#000' : s.textMuted, border: 'none', padding: '8px 14px', borderRadius: 8, cursor: p.available ? 'pointer' : 'not-allowed', fontSize: 12, fontWeight: 700 }}>
                          {p.category === 'rent' ? 'Reserver' : 'Commander'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {filtered.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px 0', color: s.textMuted }}>
                <div style={{ fontSize: 48 }}>Recherche</div>
                <p style={{ marginTop: 12, fontSize: 16 }}>Aucun produit trouve</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
