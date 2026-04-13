import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import { useShop } from '../context/ShopContext';

const Footer = () => {
  const { dark, setPage } = useApp();
  const { shopInfo } = useShop();
  const s = getStyles(dark);

  return (
    <footer style={{ background: s.bg2, borderTop: `1px solid ${s.cardBorder}`, padding: '36px 40px' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 24 }}>
        <div>
          <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 32, color: s.gold, marginBottom: 10 }}>{shopInfo.brandName}</div>
          <div style={{ color: s.textMuted, lineHeight: 1.8, maxWidth: 420 }}>
            Boutique demo prete a etre personnalisee avant livraison finale. Remplacez ces coordonnees par les vraies informations du shop au moment du lancement.
          </div>
        </div>
        <div>
          <div style={{ color: s.text, fontWeight: 800, marginBottom: 10 }}>Liens utiles</div>
          {[
            ['services', 'Services'],
            ['faq', 'FAQ'],
            ['orders', 'Commandes'],
            ['notifications', 'Notifications'],
          ].map(([page, label]) => (
            <button key={page} onClick={() => setPage(page)} style={{ display: 'block', background: 'transparent', border: 'none', color: s.textMuted, cursor: 'pointer', padding: '6px 0' }}>
              {label}
            </button>
          ))}
        </div>
        <div>
          <div style={{ color: s.text, fontWeight: 800, marginBottom: 10 }}>Contact demo</div>
          <div style={{ color: s.textMuted, lineHeight: 1.9, fontSize: 14 }}>
            <div>{shopInfo.phone}</div>
            <div>{shopInfo.contactEmail}</div>
            <div>{shopInfo.address}</div>
            <div>{shopInfo.hours}</div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
