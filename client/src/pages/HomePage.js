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
      <section className="luxury-grid" style={{ minHeight: '100vh', background: dark ? 'radial-gradient(ellipse at 50% 60%, #2d2118 0%, #120f0d 70%)' : 'radial-gradient(ellipse at 50% 60%, #fff7ea 0%, #fbf5ef 70%)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', padding: '100px 40px 72px', textAlign: 'center' }}>
        {[700, 500, 320].map((size) => (
          <div key={size} style={{ position: 'absolute', width: size, height: size, borderRadius: '50%', border: `1px solid ${s.gold}${size === 320 ? '25' : size === 500 ? '15' : '08'}`, top: '50%', left: '50%', transform: 'translate(-50%,-50%)', pointerEvents: 'none' }} />
        ))}
        <div style={{ position: 'absolute', inset: '12% auto auto 8%', width: 180, height: 180, borderRadius: '40% 60% 55% 45%', background: `${s.rose}18`, filter: 'blur(10px)' }} />
        <div style={{ position: 'absolute', right: '7%', bottom: '14%', width: 220, height: 220, borderRadius: '50%', background: `${s.gold}14`, filter: 'blur(18px)' }} />

        <div style={{ position: 'relative', zIndex: 1, animation: 'fadeIn .8s ease' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: `${s.gold}18`, border: `1px solid ${s.gold}40`, borderRadius: 50, padding: '8px 22px', marginBottom: 32, backdropFilter: 'blur(12px)' }}>
            <span style={{ color: s.gold, fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase' }}>Maison marocaine de ceremonie</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
            <img src={logo} alt="Amir El Caftane" style={{ width: 140, height: 140, objectFit: 'contain', filter: dark ? 'drop-shadow(0 0 30px #D4AF3750)' : 'none' }} />
          </div>

          <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(48px,8vw,92px)', fontWeight: 700, color: s.text, lineHeight: 0.95, marginBottom: 8, letterSpacing: '.02em' }}>Amir El</h1>
          <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 'clamp(52px,8vw,98px)', fontWeight: 700, background: `linear-gradient(135deg,${s.goldLight},${s.gold},${s.goldDark})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', lineHeight: 0.95, marginBottom: 28, letterSpacing: '.03em' }}>Caftane</h1>

          <p style={{ color: s.textMuted, fontSize: 18, maxWidth: 540, margin: '0 auto 40px', lineHeight: 1.9 }}>
            L'elegance du vetement traditionnel marocain: caftans, takchitas et jalabas brodes a la main pour vos moments les plus precieux.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => setPage('products')} style={{ background: `linear-gradient(135deg,${s.gold},${s.goldDark})`, color: '#000', border: 'none', padding: '15px 38px', borderRadius: 999, fontSize: 16, fontWeight: 800, cursor: 'pointer', boxShadow: `0 8px 28px ${s.gold}45`, transition: 'transform .2s' }} onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)')} onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}>
              Voir la collection
            </button>
            <button onClick={() => setPage('about')} style={{ background: 'transparent', color: s.gold, border: `2px solid ${s.gold}`, padding: '15px 38px', borderRadius: 999, fontSize: 16, fontWeight: 700, cursor: 'pointer', transition: 'all .2s' }} onMouseEnter={e => { e.currentTarget.style.background = `${s.gold}15`; }} onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
              Notre histoire
            </button>
          </div>

          <div style={{ display: 'flex', gap: 56, justifyContent: 'center', marginTop: 64, flexWrap: 'wrap' }}>
            {[['500+', 'Clients satisfaits'], ['15+', "Ans d'experience"], ['100%', 'Fait main']].map(([number, label]) => (
              <div key={number}>
                <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 36, fontWeight: 700, color: s.gold }}>{number}</div>
                <div style={{ color: s.textMuted, fontSize: 12, marginTop: 4, letterSpacing: 1 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '80px 40px', background: s.bg }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ color: s.gold, fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 10 }}>Notre selection</div>
            <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 48, color: s.text }}>Pieces en vedette</h2>
          </div>

          {loading ? <Spinner /> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 24 }}>
              {featured.map((product) => {
                const isWished = wishlist.some((item) => item.id === product.id);
                const displayPrice = product.category === 'rent' ? product.rent_price : product.price;
                return (
                  <div key={product.id} style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 22, overflow: 'hidden', transition: 'all .3s', cursor: 'pointer', boxShadow: s.shadow }} onMouseEnter={e => { e.currentTarget.style.borderColor = s.gold; e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = `0 20px 48px ${s.gold}20`; }} onMouseLeave={e => { e.currentTarget.style.borderColor = s.cardBorder; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = s.shadow; }}>
                    <div onClick={() => { setSelectedProduct(product); setPage('product'); }} style={{ height: 220, background: dark ? '#1a1a1a' : '#f5f0e8', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                      {product.images?.[0] ? <img src={product.images[0]} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 80 }}>Produit</span>}
                      {product.featured && <div style={{ position: 'absolute', top: 10, left: 10, background: s.gold, color: '#000', fontSize: 10, fontWeight: 800, padding: '4px 10px', borderRadius: 20 }}>VEDETTE</div>}
                      <button onClick={e => { e.stopPropagation(); toggleWishlist(product); }} style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.4)', border: 'none', color: isWished ? '#e74c3c' : '#fff', width: 36, height: 36, borderRadius: '50%', cursor: 'pointer', fontSize: 12 }}>
                        {isWished ? 'Retire' : 'Favori'}
                      </button>
                    </div>
                    <div style={{ padding: '16px 18px 18px' }}>
                      <div style={{ fontSize: 10, color: s.gold, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 4 }}>{product.type} - {product.category === 'rent' ? 'Location' : 'Achat'}</div>
                      <div onClick={() => { setSelectedProduct(product); setPage('product'); }} style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 24, color: s.text, fontWeight: 700, marginBottom: 10 }}>{product.title}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontWeight: 900, fontSize: 20, color: s.gold }}>{displayPrice} MAD</div>
                        <button onClick={() => addToCart(product, { size: product.sizes?.[0], color: product.colors?.[0] })} disabled={!product.available} style={{ background: product.available ? `linear-gradient(135deg,${s.gold},${s.goldDark})` : s.bg3, color: product.available ? '#000' : s.textMuted, border: 'none', padding: '8px 16px', borderRadius: 999, cursor: product.available ? 'pointer' : 'not-allowed', fontSize: 12, fontWeight: 700 }}>
                          {product.available ? (product.category === 'rent' ? 'Reserver' : 'Commander') : 'Indisponible'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: 44 }}>
            <button onClick={() => setPage('products')} style={{ background: 'transparent', color: s.gold, border: `2px solid ${s.gold}`, padding: '13px 36px', borderRadius: 999, cursor: 'pointer', fontSize: 15, fontWeight: 700 }}>
              Voir toute la collection
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
