import { useState } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import logo from '../assets/logo.png';

const AdminLoginPage = () => {
  const { signIn } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Remplissez tous les champs');
      return;
    }
    setLoading(true);
    setError('');
    const { error: e } = await signIn({ email, password });
    setLoading(false);
    if (e) setError(e.message);
  };

  const inp = {
    width: '100%',
    background: '#1e1e1e',
    border: '1.5px solid #2a2a2a',
    color: '#f0f0f0',
    padding: '12px 16px',
    borderRadius: 9,
    fontSize: 15,
    outline: 'none',
    marginBottom: 14,
  };

  return (
    <div style={{ minHeight: '100vh', background: 'radial-gradient(ellipse at 50% 40%,#1a1000,#0a0a0a)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: 22, padding: '44px 38px', width: '100%', maxWidth: 400, boxShadow: '0 24px 80px rgba(0,0,0,0.6)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <img src={logo} alt="logo" style={{ width: 70, height: 70, objectFit: 'contain', filter: 'drop-shadow(0 0 16px #D4AF3750)' }} />
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, color: '#D4AF37', marginTop: 14 }}>Administration</h1>
          <p style={{ color: '#555', fontSize: 13, marginTop: 4 }}>Espace reserve aux administrateurs</p>
        </div>

        {error && <div style={{ background: '#e74c3c15', border: '1px solid #e74c3c40', borderRadius: 8, padding: '10px 14px', color: '#e74c3c', fontSize: 13, marginBottom: 16 }}>{error}</div>}

        <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="Email administrateur" style={inp} onFocus={e => (e.target.style.borderColor = '#D4AF37')} onBlur={e => (e.target.style.borderColor = '#2a2a2a')} />
        <input value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} type="password" placeholder="Mot de passe" style={inp} onFocus={e => (e.target.style.borderColor = '#D4AF37')} onBlur={e => (e.target.style.borderColor = '#2a2a2a')} />

        <button onClick={handleLogin} disabled={loading} style={{ width: '100%', background: loading ? '#555' : 'linear-gradient(135deg,#D4AF37,#A08020)', color: '#000', border: 'none', padding: 14, borderRadius: 10, cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 800, fontSize: 16, marginTop: 4 }}>
          {loading ? 'Connexion...' : 'Se connecter'}
        </button>
      </div>
    </div>
  );
};

export default AdminLoginPage;
