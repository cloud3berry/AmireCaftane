import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import { Btn } from '../components/UI';

const WishlistPage = () => {
  const { dark, wishlist, toggleWishlist, addToCart, setPage, setSelectedProduct } = useApp();
  const s = getStyles(dark);

  return (
    <div style={{ padding: '88px 40px 60px', background: s.bg, minHeight: '100vh' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 38, color: s.text, marginBottom: 32 }}>Mes Favoris</h1>

        {wishlist.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ fontSize: 40, fontWeight: 700, color: s.gold }}>Favoris</div>
            <p style={{ color: s.textMuted, fontSize: 18, marginTop: 14 }}>Aucun favori pour le moment</p>
            <Btn onClick={() => setPage('products')} style={{ marginTop: 20 }}>Decouvrir la collection</Btn>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))', gap: 22 }}>
            {wishlist.map((product) => (
              <div key={product.id} style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 16, overflow: 'hidden' }}>
                <div onClick={() => { setSelectedProduct(product); setPage('product'); }} style={{ height: 200, background: dark ? '#1a1a1a' : '#f5f0e8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                  {product.images?.[0] ? <img src={product.images[0]} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 24, fontWeight: 700 }}>Modele</span>}
                  <button onClick={(event) => { event.stopPropagation(); toggleWishlist(product); }} style={{ position: 'absolute', top: 10, right: 10, background: '#e74c3c', border: 'none', color: '#fff', width: 34, height: 34, borderRadius: '50%', cursor: 'pointer', fontSize: 14 }}>
                    X
                  </button>
                </div>
                <div style={{ padding: '14px 16px 18px' }}>
                  <div style={{ fontSize: 10, color: s.gold, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 4 }}>{product.type}</div>
                  <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, color: s.text, fontWeight: 700, marginBottom: 10 }}>{product.title}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 900, color: s.gold, fontSize: 18 }}>{product.category === 'rent' ? product.rent_price : product.price} MAD</div>
                    <button onClick={() => addToCart(product, { size: product.sizes?.[0], color: product.colors?.[0] })} style={{ background: `linear-gradient(135deg,${s.gold},${s.goldDark})`, color: '#000', border: 'none', padding: '7px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                      Ajouter
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
