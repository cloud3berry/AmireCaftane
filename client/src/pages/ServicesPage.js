import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import { useShop } from '../context/ShopContext';

const cards = [
  {
    title: 'Livraison et delais',
    text: 'Nous confirmons chaque commande manuellement. Les delais exacts dependent du type de piece, de la disponibilite et de votre ville.',
  },
  {
    title: 'Location et essayage',
    text: 'Les pieces en location sont reservees selon disponibilite. Nous conseillons de commander tot pour les evenements et de confirmer les tailles avant validation.',
  },
  {
    title: 'Paiement et confirmation',
    text: 'Le lancement peut fonctionner en paiement a la livraison. Les commandes sont reverifiees avant confirmation pour proteger le stock et les tarifs reels.',
  },
  {
    title: 'Service client',
    text: 'Le shop peut utiliser cette page pour afficher son numero WhatsApp, ses horaires et sa ville principale de livraison.',
  },
];

const ServicesPage = () => {
  const { dark, setPage } = useApp();
  const { shopInfo } = useShop();
  const s = getStyles(dark);

  return (
    <div style={{ padding: '96px 40px 70px', background: s.bg, minHeight: '100vh' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ marginBottom: 36, textAlign: 'center' }}>
          <div style={{ color: s.gold, fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 10 }}>Confiance boutique</div>
          <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 54, color: s.text, marginBottom: 12 }}>Services et politiques</h1>
          <p style={{ color: s.textMuted, fontSize: 16, maxWidth: 680, margin: '0 auto', lineHeight: 1.8 }}>
            Une page simple pour expliquer clairement au client comment fonctionnent la livraison, la location, les confirmations et le service apres-vente.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 20 }}>
          {cards.map((card) => (
            <div key={card.title} style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 22, padding: 24, boxShadow: s.shadow }}>
              <div style={{ color: s.gold, fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 10 }}>Information</div>
              <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 28, color: s.text, marginBottom: 10 }}>{card.title}</h2>
              <p style={{ color: s.textMuted, lineHeight: 1.8, fontSize: 14 }}>{card.text}</p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 28, background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 22, padding: 24 }}>
          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 34, color: s.text, marginBottom: 14 }}>A personnaliser avant le lancement</h2>
          <div style={{ color: s.textMuted, lineHeight: 1.9, fontSize: 15 }}>
            Ces coordonnees sont des exemples et peuvent etre remplacees a la livraison du projet.
          </div>
          <div style={{ marginTop: 18, display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 14 }}>
            {[['Telephone', shopInfo.phone], ['WhatsApp', shopInfo.whatsapp], ['Email', shopInfo.contactEmail], ['Adresse', shopInfo.address], ['Ville', shopInfo.city], ['Horaires', shopInfo.hours]].map(([label, value]) => (
              <div key={label} style={{ background: s.bg2, border: `1px solid ${s.cardBorder}`, borderRadius: 14, padding: 12 }}>
                <div style={{ color: s.textMuted, fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 4 }}>{label}</div>
                <div style={{ color: s.text, fontWeight: 700 }}>{value}</div>
              </div>
            ))}
          </div>
          <button onClick={() => setPage('faq')} style={{ marginTop: 20, background: `linear-gradient(135deg,${s.gold},${s.goldDark})`, color: '#000', border: 'none', padding: '14px 24px', borderRadius: 999, fontWeight: 800, cursor: 'pointer' }}>
            Voir la FAQ
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
