import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import { Stars, Btn, Spinner } from '../components/UI';
import { getProductById } from '../supabase/queries';

const ProductDetailPage = () => {
  const {
    dark,
    selectedProduct,
    selectedProductId,
    setSelectedProduct,
    setPage,
    addToCart,
    wishlist,
    toggleWishlist,
  } = useApp();
  const s = getStyles(dark);
  const initialProduct = selectedProduct?.id === selectedProductId ? selectedProduct : null;
  const [product, setProduct] = useState(initialProduct);
  const [loading, setLoading] = useState(!!selectedProductId && !initialProduct);
  const [imgIdx, setImgIdx] = useState(0);
  const [selColor, setSelColor] = useState(selectedProduct?.colors?.[0]);
  const [selSize, setSelSize] = useState(selectedProduct?.sizes?.[1] || selectedProduct?.sizes?.[0]);

  useEffect(() => {
    if (!selectedProductId) {
      setPage('products', { replace: true });
      return;
    }

    if (selectedProduct?.id === selectedProductId) {
      setProduct(selectedProduct);
      setLoading(false);
      return;
    }

    setLoading(true);
    getProductById(selectedProductId).then(({ data }) => {
      if (!data) {
        setPage('products', { replace: true });
        return;
      }
      setSelectedProduct(data);
      setProduct(data);
      setSelColor(data.colors?.[0]);
      setSelSize(data.sizes?.[1] || data.sizes?.[0]);
      setLoading(false);
    });
  }, [selectedProductId, selectedProduct, setPage, setSelectedProduct]);

  useEffect(() => {
    setImgIdx(0);
  }, [product?.id]);

  if (loading || !product) {
    return (
      <div style={{ padding: '120px 40px', background: s.bg, minHeight: '100vh' }}>
        <Spinner />
      </div>
    );
  }

  const isWished = wishlist.some(x => x.id === product.id);

  return (
    <div style={{ padding: '88px 40px 60px', background: s.bg, minHeight: '100vh' }}>
      <button
        onClick={() => setPage('products')}
        style={{ background: 'transparent', border: `1px solid ${s.cardBorder}`, color: s.textMuted, padding: '8px 16px', borderRadius: 8, cursor: 'pointer', marginBottom: 28, fontSize: 13 }}
      >
        Retour a la collection
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, maxWidth: 1100, margin: '0 auto', alignItems: 'start' }}>
        <div>
          <div style={{ borderRadius: 20, overflow: 'hidden', height: 500, background: dark ? '#1a1a1a' : '#f5f0e8', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            {product.images?.length > 0 ? (
              <img src={product.images[imgIdx]} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ fontSize: 72 }}>Produit</span>
            )}
            {product.images?.length > 1 && (
              <>
                <button onClick={() => setImgIdx(i => (i - 1 + product.images.length) % product.images.length)} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', width: 40, height: 40, borderRadius: '50%', cursor: 'pointer', fontSize: 18 }}>{'<'}</button>
                <button onClick={() => setImgIdx(i => (i + 1) % product.images.length)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', width: 40, height: 40, borderRadius: '50%', cursor: 'pointer', fontSize: 18 }}>{'>'}</button>
                <div style={{ position: 'absolute', bottom: 12, right: 12, background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 20 }}>
                  {imgIdx + 1} / {product.images.length}
                </div>
              </>
            )}
          </div>
          {product.images?.length > 1 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              {product.images.map((src, i) => (
                <div key={i} onClick={() => setImgIdx(i)} style={{ width: 72, height: 72, borderRadius: 10, overflow: 'hidden', cursor: 'pointer', border: `2px solid ${i === imgIdx ? s.gold : s.cardBorder}`, opacity: i === imgIdx ? 1 : 0.6, transition: 'all .2s' }}>
                  <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div style={{ fontSize: 11, color: s.gold, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 8 }}>
            {product.type} · {product.category === 'rent' ? 'Location' : 'Achat'}
          </div>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 36, color: s.text, marginBottom: 10, lineHeight: 1.2 }}>{product.title}</h1>
          <Stars n={5} />
          <p style={{ color: s.textMuted, lineHeight: 1.9, marginTop: 16, fontSize: 15 }}>
            {product.description || "Une piece d'exception brodee a la main par nos artisans."}
          </p>

          <div style={{ background: s.bg2, border: `1px solid ${s.cardBorder}`, borderRadius: 14, padding: '18px 22px', margin: '24px 0' }}>
            {product.category === 'rent' ? (
              <div style={{ display: 'flex', gap: 32, alignItems: 'flex-end' }}>
                <div>
                  <div style={{ color: s.textMuted, fontSize: 11, marginBottom: 2 }}>PRIX ACHAT</div>
                  <div style={{ color: s.textMuted, fontSize: 18, fontWeight: 700, textDecoration: 'line-through' }}>{product.price} MAD</div>
                </div>
                <div>
                  <div style={{ color: s.gold, fontSize: 11, fontWeight: 700, marginBottom: 2 }}>LOCATION</div>
                  <div style={{ color: s.gold, fontSize: 32, fontWeight: 900 }}>{product.rent_price} MAD</div>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ color: s.textMuted, fontSize: 11, marginBottom: 4 }}>PRIX D'ACHAT</div>
                <div style={{ color: s.gold, fontSize: 34, fontWeight: 900 }}>{product.price} MAD</div>
              </div>
            )}
          </div>

          {product.colors?.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ color: s.textMuted, fontSize: 12, fontWeight: 700, marginBottom: 10, letterSpacing: 1, textTransform: 'uppercase' }}>Couleur selectionnee</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {product.colors.map(c => (
                  <div key={c} onClick={() => setSelColor(c)} style={{ width: 36, height: 36, borderRadius: '50%', background: c, cursor: 'pointer', border: selColor === c ? `3px solid ${s.gold}` : `2px solid ${s.cardBorder}`, boxShadow: selColor === c ? `0 0 0 3px ${s.bg}` : 'none', transition: 'all .2s' }} />
                ))}
              </div>
            </div>
          )}

          {product.sizes?.length > 0 && (
            <div style={{ marginBottom: 28 }}>
              <div style={{ color: s.textMuted, fontSize: 12, fontWeight: 700, marginBottom: 10, letterSpacing: 1, textTransform: 'uppercase' }}>Taille</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {product.sizes.map(sz => (
                  <button key={sz} onClick={() => setSelSize(sz)} style={{ padding: '9px 18px', borderRadius: 9, border: `1.5px solid ${selSize === sz ? s.gold : s.cardBorder}`, background: selSize === sz ? `${s.gold}20` : s.card, color: selSize === sz ? s.gold : s.textMuted, cursor: 'pointer', fontWeight: 700, fontSize: 14, transition: 'all .2s' }}>
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 12 }}>
            <button disabled={!product.available} onClick={() => { if (product.available) addToCart(product, { size: selSize, color: selColor }); }} style={{ flex: 1, background: product.available ? `linear-gradient(135deg,${s.gold},${s.goldDark})` : s.bg3, color: product.available ? '#000' : s.textMuted, border: 'none', padding: '16px', borderRadius: 12, cursor: product.available ? 'pointer' : 'not-allowed', fontSize: 16, fontWeight: 800 }}>
              {product.available ? (product.category === 'rent' ? 'Reserver' : 'Commander') : 'Indisponible'}
            </button>
            <button onClick={() => toggleWishlist(product)} style={{ background: isWished ? '#e74c3c20' : s.card, border: `1.5px solid ${isWished ? '#e74c3c' : s.cardBorder}`, color: isWished ? '#e74c3c' : s.textMuted, padding: '16px 20px', borderRadius: 12, cursor: 'pointer', fontSize: 16 }}>
              {isWished ? 'Retire' : 'Favori'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 20, flexWrap: 'wrap' }}>
            {['Brode main', 'Qualite premium', 'Ajustement gratuit'].map(tag => (
              <span key={tag} style={{ background: `${s.gold}15`, color: s.gold, border: `1px solid ${s.gold}30`, padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
