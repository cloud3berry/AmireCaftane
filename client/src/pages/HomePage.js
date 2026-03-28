import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import { Spinner } from '../components/UI';
import { getProducts } from '../supabase/queries';
import logo from '../assets/logo.png';

const HomePage = () => {
  const { dark, setPage, setSelectedProduct, addToCart, wishlist, toggleWishlist } = useApp();
  const s = getStyles(dark);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts().then(({ data }) => {
      setFeatured((data || []).slice(0, 4));
      setLoading(false);
    });
  }, []);

  return (
    <div style={{ background: s.bg }}>
      <section style={{ minHeight: '100vh', background: dark ? 'radial-gradient(ellipse at 50% 60%, #1a1000 0%, #0a0a0a 70%)' : 'radial-gradient(ellipse at 50% 60%, #fff8e1 0%, #fafafa 70%)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', padding: '80px 40px 60px', textAlign: 'center' }}>
        {[700, 500, 320].map(size => (
          <div key={size} style={{ position: 'absolute', width: size, height: size, borderRadius: '50%', border: `1px solid ${s.gold}${size === 320 ? '25' : size === 500 ? '15' : '08'}`, top: '50%', left: '50%', transform: 'translate(-50%,-50%)', pointerEvents: 'none' }} />
        ))}

        <div style={{ position: 'relative', zIndex: 1, animation: 'fadeIn .8s ease' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: `${s.gold}18`, border: `1px solid ${s.gold}40`, borderRadius: 50, padding: '8px 22px', marginBottom: 32 }}>
            <span style={{ color: s.gold, fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase' }}>Mode marocaine authentique</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
            <img src={logo} alt="Amir El Caftane" style={{ width: 140, height: 140, objectFit: 'contain', filter: dark ? 'drop-shadow(0 0 30px #D4AF3750)' : 'none' }} />
          </div>

          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(42px,7vw,80px)', fontWeight: 900, color: s.text, lineHeight: 1.1, marginBottom: 8 }}>Amir El</h1>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 'clamp(42px,7vw,80px)', fontWeight: 900, background: `linear-gradient(135deg,${s.goldLight},${s.gold},${s.goldDark})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', lineHeight: 1.1, marginBottom: 28 }}>Caftane</h1>

          <p style={{ color: s.textMuted, fontSize: 18, maxWidth: 540, margin: '0 auto 40px', lineHeight: 1.9 }}>
            L'elegance du vetement traditionnel marocain: caftans, takchitas et jalabas brodes a la main pour vos moments les plus precieux.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => setPage('products')} style={{ background: `linear-gradient(135deg,${s.gold},${s.goldDark})`, color: '#000', border: 'none', padding: '15px 38px', borderRadius: 50, fontSize: 16, fontWeight: 800, cursor: 'pointer', boxShadow: `0 8px 28px ${s.gold}45`, transition: 'transform .2s' }} onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)')} onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
              Voir la collection
            </button>
            <button onClick={() => setPage('about')} style={{ background: 'transparent', color: s.gold, border: `2px solid ${s.gold}`, padding: '15px 38px', borderRadius: 50, fontSize: 16, fontWeight: 700, cursor: 'pointer', transition: 'all .2s' }} onMouseEnter={e => { e.currentTarget.style.background = `${s.gold}15`; }} onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
              Notre histoire
            </button>
          </div>

          <div style={{ display: 'flex', gap: 56, justifyContent: 'center', marginTop: 64, flexWrap: 'wrap' }}>
            {[['500+', 'Clients satisfaits'], ['15+', "Ans d'experience"], ['100%', 'Fait main']].map(([n, l]) => (
              <div key={n}>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 32, fontWeight: 900, color: s.gold }}>{n}</div>
                <div style={{ color: s.textMuted, fontSize: 12, marginTop: 4, letterSpacing: 1 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '80px 40px', background: s.bg }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ color: s.gold, fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 10 }}>Notre selection</div>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 42, color: s.text }}>Pieces en vedette</h2>
          </div>

          {loading ? <Spinner /> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 24 }}>
              {featured.map(p => {
                const isWished = wishlist.some(x => x.id === p.id);
                const displayPrice = p.category === 'rent' ? p.rent_price : p.price;
                return (
                  <div key={p.id} style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 18, overflow: 'hidden', transition: 'all .3s', cursor: 'pointer' }} onMouseEnter={e => { e.currentTarget.style.borderColor = s.gold; e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = `0 16px 48px ${s.gold}20`; }} onMouseLeave={e => { e.currentTarget.style.borderColor = s.cardBorder; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
                    <div onClick={() => { setSelectedProduct(p); setPage('product'); }} style={{ height: 220, background: dark ? '#1a1a1a' : '#f5f0e8', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                      {p.images?.[0] ? <img src={p.images[0]} alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 80 }}>Produit</span>}
                      {p.featured && <div style={{ position: 'absolute', top: 10, left: 10, background: s.gold, color: '#000', fontSize: 10, fontWeight: 800, padding: '4px 10px', borderRadius: 20 }}>VEDETTE</div>}
                      <button onClick={e => { e.stopPropagation(); toggleWishlist(p); }} style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.4)', border: 'none', color: isWished ? '#e74c3c' : '#fff', width: 36, height: 36, borderRadius: '50%', cursor: 'pointer', fontSize: 12 }}>
                        {isWished ? 'Retire' : 'Favori'}
                      </button>
                    </div>
                    <div style={{ padding: '16px 18px 18px' }}>
                      <div style={{ fontSize: 10, color: s.gold, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 4 }}>{p.type} · {p.category === 'rent' ? 'Location' : 'Achat'}</div>
                      <div onClick={() => { setSelectedProduct(p); setPage('product'); }} style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, color: s.text, fontWeight: 700, marginBottom: 10 }}>{p.title}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontWeight: 900, fontSize: 20, color: s.gold }}>{displayPrice} MAD</div>
                        <button onClick={() => addToCart(p, { size: p.sizes?.[0], color: p.colors?.[0] })} disabled={!p.available} style={{ background: p.available ? `linear-gradient(135deg,${s.gold},${s.goldDark})` : s.bg3, color: p.available ? '#000' : s.textMuted, border: 'none', padding: '8px 16px', borderRadius: 8, cursor: p.available ? 'pointer' : 'not-allowed', fontSize: 12, fontWeight: 700 }}>
                          {p.available ? (p.category === 'rent' ? 'Reserver' : 'Commander') : 'Indisponible'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: 44 }}>
            <button onClick={() => setPage('products')} style={{ background: 'transparent', color: s.gold, border: `2px solid ${s.gold}`, padding: '13px 36px', borderRadius: 50, cursor: 'pointer', fontSize: 15, fontWeight: 700 }}>
              Voir toute la collection
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
