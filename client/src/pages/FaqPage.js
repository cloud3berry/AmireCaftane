import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import { useShop } from '../context/ShopContext';

const questions = [
  ['Comment confirmer une commande ?', "Chaque commande est reverifiee par la boutique avant confirmation finale."],
  ['Les pieces sont-elles disponibles tout de suite ?', "Pas toujours. Le stock, les tailles et les couleurs sont verifies au moment de la commande."],
  ['Comment fonctionne la location ?', "Les articles de location doivent etre reserves sur la bonne date et confirmes selon disponibilite."],
  ['Puis-je annuler ma commande ?', "La politique d'annulation doit etre definie par la boutique et affichee ici avant le lancement."],
  ['Comment suivre ma commande ?', "Le client peut consulter son espace commandes et recevoir des notifications internes sur les changements de statut."],
];

const FaqPage = () => {
  const { dark, setPage } = useApp();
  const { shopInfo } = useShop();
  const s = getStyles(dark);

  return (
    <div style={{ padding: '96px 40px 70px', background: s.bg, minHeight: '100vh' }}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ color: s.gold, fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 10 }}>FAQ</div>
          <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 54, color: s.text }}>Questions frequentes</h1>
        </div>

        <div style={{ display: 'grid', gap: 16 }}>
          {questions.map(([question, answer]) => (
            <div key={question} style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 18, padding: 22 }}>
              <div style={{ color: s.text, fontWeight: 800, fontSize: 17, marginBottom: 8 }}>{question}</div>
              <div style={{ color: s.textMuted, fontSize: 14, lineHeight: 1.8 }}>{answer}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <div style={{ color: s.textMuted, marginBottom: 16 }}>
            Contact demo actuel: {shopInfo.contactEmail} - {shopInfo.phone}
          </div>
          <button onClick={() => setPage('services')} style={{ background: 'transparent', color: s.gold, border: `2px solid ${s.gold}`, padding: '12px 24px', borderRadius: 999, cursor: 'pointer', fontWeight: 700 }}>
            Retour aux services
          </button>
        </div>
      </div>
    </div>
  );
};

export default FaqPage;
