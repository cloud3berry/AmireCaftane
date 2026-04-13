import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import logo from '../assets/logo.png';
import { useShop } from '../context/ShopContext';

const AboutPage = () => {
  const { dark, setPage } = useApp();
  const { shopInfo } = useShop();
  const s = getStyles(dark);

  return (
    <div style={{ background: s.bg, minHeight: '100vh' }}>
      <section style={{ padding: '120px 40px 80px', background: dark ? 'radial-gradient(ellipse at 50% 50%,#1a1000,#0a0a0a)' : 'radial-gradient(ellipse at 50% 50%,#fff8e1,#fafafa)', textAlign: 'center' }}>
        <img src={logo} alt="logo" style={{ width: 100, height: 100, objectFit: 'contain', marginBottom: 24, filter: dark ? 'drop-shadow(0 0 20px #D4AF3750)' : 'none' }} />
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 52, color: s.text, marginBottom: 16 }}>Notre Histoire</h1>
        <p style={{ color: s.textMuted, fontSize: 18, maxWidth: 580, margin: '0 auto', lineHeight: 1.9 }}>
          Depuis plus de 15 ans, Amir El Caftane perpetue l'art du vetement traditionnel marocain avec passion et excellence.
        </p>
      </section>

      <section style={{ padding: '72px 40px', maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, alignItems: 'center', marginBottom: 72 }}>
          <div>
            <div style={{ color: s.gold, fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 10 }}>Notre mission</div>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 34, color: s.text, marginBottom: 18, lineHeight: 1.3 }}>L'Art de la Mode Marocaine</h2>
            <p style={{ color: s.textMuted, fontSize: 15, lineHeight: 1.9 }}>
              Nous croyons que chaque femme merite de se sentir une reine lors de ses moments les plus precieux. Nos artisans brodent chaque piece avec soin, en utilisant des techniques transmises de generation en generation.
            </p>
          </div>
          <div style={{ background: `${s.gold}10`, border: `1px solid ${s.gold}30`, borderRadius: 20, padding: 40, textAlign: 'center' }}>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 64, fontWeight: 900, color: s.gold }}>15+</div>
            <div style={{ color: s.textMuted, fontSize: 16, marginTop: 8 }}>Annees d'excellence</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 22 }}>
          {[
            { icon: 'Fil', title: 'Artisanat', desc: 'Broderies a la main par nos maitres artisans marocains' },
            { icon: 'Luxe', title: 'Qualite', desc: 'Tissus premium selectionnes avec soin pour chaque creation' },
            { icon: 'Coeur', title: 'Passion', desc: "Chaque piece raconte une histoire de tradition et d'amour" },
          ].map((value) => (
            <div key={value.title} style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 16, padding: 28, textAlign: 'center' }}>
              <div style={{ fontSize: 28, marginBottom: 12, color: s.gold, fontWeight: 700 }}>{value.icon}</div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, color: s.text, fontWeight: 700, marginBottom: 8 }}>{value.title}</div>
              <div style={{ color: s.textMuted, fontSize: 13, lineHeight: 1.7 }}>{value.desc}</div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 60 }}>
          <button onClick={() => setPage('products')} style={{ background: `linear-gradient(135deg,${s.gold},${s.goldDark})`, color: '#000', border: 'none', padding: '15px 40px', borderRadius: 50, fontSize: 16, fontWeight: 800, cursor: 'pointer' }}>
            Decouvrir notre collection
          </button>
        </div>

        <div style={{ marginTop: 26, background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 18, padding: 24 }}>
          <div style={{ color: s.gold, fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 10 }}>Contact demo</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 14 }}>
            {[['Telephone', shopInfo.phone], ['Email', shopInfo.contactEmail], ['Adresse', shopInfo.address], ['Instagram', shopInfo.instagram]].map(([label, value]) => (
              <div key={label}>
                <div style={{ color: s.textMuted, fontSize: 11, textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
                <div style={{ color: s.text, fontWeight: 700 }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
