import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import logo from '../assets/logo.png';

const AboutPage = () => {
  const { dark, setPage } = useApp();
  const s = getStyles(dark);

  return (
    <div style={{ background: s.bg, minHeight: '100vh' }}>
      {/* Hero */}
      <section style={{ padding: '120px 40px 80px', background: dark ? 'radial-gradient(ellipse at 50% 50%,#1a1000,#0a0a0a)' : 'radial-gradient(ellipse at 50% 50%,#fff8e1,#fafafa)', textAlign: 'center' }}>
        <img src={logo} alt="logo" style={{ width: 100, height: 100, objectFit: 'contain', marginBottom: 24, filter: dark ? 'drop-shadow(0 0 20px #D4AF3750)' : 'none' }} />
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 52, color: s.text, marginBottom: 16 }}>Notre Histoire</h1>
        <p style={{ color: s.textMuted, fontSize: 18, maxWidth: 580, margin: '0 auto', lineHeight: 1.9 }}>
          Depuis plus de 15 ans, Amir El Caftane perpétue l'art du vêtement traditionnel marocain avec passion et excellence.
        </p>
      </section>

      {/* Story */}
      <section style={{ padding: '72px 40px', maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, alignItems: 'center', marginBottom: 72 }}>
          <div>
            <div style={{ color: s.gold, fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 10 }}>✦ Notre Mission ✦</div>
            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 34, color: s.text, marginBottom: 18, lineHeight: 1.3 }}>L'Art de la Mode Marocaine</h2>
            <p style={{ color: s.textMuted, fontSize: 15, lineHeight: 1.9 }}>
              Nous croyons que chaque femme mérite de se sentir une reine lors de ses moments les plus précieux. Nos artisans brodent chaque pièce avec soin, en utilisant des techniques transmises de génération en génération.
            </p>
          </div>
          <div style={{ background: `${s.gold}10`, border: `1px solid ${s.gold}30`, borderRadius: 20, padding: 40, textAlign: 'center' }}>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 64, fontWeight: 900, color: s.gold }}>15+</div>
            <div style={{ color: s.textMuted, fontSize: 16, marginTop: 8 }}>Années d'excellence</div>
          </div>
        </div>

        {/* Values */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 22 }}>
          {[
            { icon: '🧵', title: 'Artisanat', desc: 'Broderies à la main par nos maîtres artisans marocains' },
            { icon: '💎', title: 'Qualité', desc: 'Tissus premium sélectionnés avec soin pour chaque création' },
            { icon: '❤️', title: 'Passion', desc: 'Chaque pièce raconte une histoire de tradition et d\'amour' },
          ].map(v => (
            <div key={v.title} style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 16, padding: 28, textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>{v.icon}</div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, color: s.text, fontWeight: 700, marginBottom: 8 }}>{v.title}</div>
              <div style={{ color: s.textMuted, fontSize: 13, lineHeight: 1.7 }}>{v.desc}</div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center', marginTop: 60 }}>
          <button onClick={() => setPage('products')} style={{ background: `linear-gradient(135deg,${s.gold},${s.goldDark})`, color: '#000', border: 'none', padding: '15px 40px', borderRadius: 50, fontSize: 16, fontWeight: 800, cursor: 'pointer' }}>
            Découvrir notre collection ✨
          </button>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
