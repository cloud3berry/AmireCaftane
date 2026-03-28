import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import { Btn } from '../components/UI';

const CartPage = () => {
  const { dark, cart, removeFromCart, cartTotal, setPage } = useApp();
  const s = getStyles(dark);

  return (
    <div style={{ padding: '88px 40px 60px', background: s.bg, minHeight: '100vh' }}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 38, color: s.text, marginBottom: 32 }}>🛒 Mon Panier</h1>

        {cart.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ fontSize: 64 }}>🛒</div>
            <p style={{ color: s.textMuted, fontSize: 18, marginTop: 14 }}>Votre panier est vide</p>
            <Btn onClick={() => setPage('products')} style={{ marginTop: 20 }}>Voir la collection</Btn>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 28, alignItems: 'start' }}>
            {/* Items */}
            <div>
              {cart.map(item => {
                const unitPrice = item.category === 'rent' ? item.rent_price : item.price;
                return (
                  <div key={item.cartKey} style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 14, padding: 20, marginBottom: 14, display: 'flex', gap: 16, alignItems: 'center' }}>
                    <div style={{ width: 72, height: 72, borderRadius: 10, background: s.bg2, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, flexShrink: 0 }}>
                      {item.images?.[0] ? <img src={item.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '👗'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: s.text, fontSize: 15 }}>{item.title}</div>
                      <div style={{ color: s.textMuted, fontSize: 12, marginTop: 3 }}>
                        {item.category === 'rent' ? '📅 Location' : '🛒 Achat'} · Taille: {item.size || '—'} · Qté: {item.qty}
                      </div>
                      <div style={{ color: s.gold, fontWeight: 800, marginTop: 4, fontSize: 16 }}>{unitPrice * item.qty} MAD</div>
                    </div>
                    <button onClick={() => removeFromCart(item.cartKey)} style={{ background: 'transparent', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: 20, padding: 8 }}>🗑️</button>
                  </div>
                );
              })}
            </div>

            {/* Summary */}
            <div style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 16, padding: 24, position: 'sticky', top: 88 }}>
              <h3 style={{ color: s.text, marginBottom: 18, fontSize: 18 }}>Résumé</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: s.textMuted, marginBottom: 10, fontSize: 14 }}><span>Sous-total</span><span>{cartTotal} MAD</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: s.textMuted, marginBottom: 18, fontSize: 14 }}><span>Livraison</span><span style={{ color: s.success, fontWeight: 700 }}>Gratuite</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 22, color: s.gold, borderTop: `2px solid ${s.gold}30`, paddingTop: 16, marginBottom: 20 }}>
                <span>Total</span><span>{cartTotal} MAD</span>
              </div>
              <Btn fullWidth size="lg" onClick={() => setPage('checkout')}>Passer la commande →</Btn>
              <button onClick={() => setPage('products')} style={{ width: '100%', background: 'transparent', border: 'none', color: s.textMuted, marginTop: 12, cursor: 'pointer', fontSize: 13 }}>Continuer mes achats</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
