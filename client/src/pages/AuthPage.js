import { useState } from 'react';
import { Logo, Spinner } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';

const AuthPage = () => {
  const { dark, setPage, showToast } = useApp();
  const { signIn, signUp } = useAuth();
  const s = getStyles(dark);
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ email: '', password: '', fullName: '', confirm: '' });

  const set = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setError('');
  };

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      setError('Veuillez remplir tous les champs');
      return;
    }
    if (mode === 'signup' && !form.fullName) {
      setError('Nom requis');
      return;
    }
    if (mode === 'signup' && form.password !== form.confirm) {
      setError('Mots de passe differents');
      return;
    }
    if (mode === 'signup' && form.password.length < 6) {
      setError('Minimum 6 caracteres');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (mode === 'login') {
        const { error: authError } = await signIn({ email: form.email, password: form.password });
        if (authError) {
          setError(authError.message);
          return;
        }
        setPage('home');
      } else {
        const { error: authError } = await signUp({
          email: form.email,
          password: form.password,
          fullName: form.fullName,
        });
        if (authError) {
          setError(authError.message);
          return;
        }
        showToast('Compte cree. Verifiez votre email.');
        setMode('login');
      }
    } finally {
      setLoading(false);
    }
  };

  const inp = (placeholder, key, type = 'text') => (
    <input
      type={type}
      placeholder={placeholder}
      value={form[key]}
      onChange={e => set(key, e.target.value)}
      onKeyDown={e => e.key === 'Enter' && handleSubmit()}
      style={{
        width: '100%',
        background: s.input,
        border: `1.5px solid ${s.cardBorder}`,
        color: s.text,
        padding: '12px 16px',
        borderRadius: 9,
        fontSize: 15,
        outline: 'none',
        marginBottom: 14,
      }}
      onFocus={e => (e.target.style.borderColor = s.gold)}
      onBlur={e => (e.target.style.borderColor = s.cardBorder)}
    />
  );

  return (
    <div
      style={{
        minHeight: '100vh',
        background: dark ? 'radial-gradient(ellipse at 50% 40%,#1a1000,#0a0a0a)' : 'radial-gradient(ellipse at 50% 40%,#fff8e1,#fafafa)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          background: s.card,
          border: `1px solid ${s.cardBorder}`,
          borderRadius: 22,
          padding: '40px 36px',
          width: '100%',
          maxWidth: 420,
          boxShadow: '0 24px 80px rgba(0,0,0,0.12)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Logo size={60} />
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, color: s.text, marginTop: 14 }}>
            {mode === 'login' ? 'Bienvenue' : 'Creer un compte'}
          </h2>
          <p style={{ color: s.textMuted, fontSize: 14, marginTop: 5 }}>
            {mode === 'login' ? 'Connectez-vous a votre compte' : 'Rejoignez Amir El Caftane'}
          </p>
        </div>

        {error && (
          <div
            style={{
              background: '#e74c3c15',
              border: '1px solid #e74c3c40',
              borderRadius: 8,
              padding: '10px 14px',
              color: s.error,
              fontSize: 13,
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        {mode === 'signup' && inp('Nom complet', 'fullName')}
        {inp('Email', 'email', 'email')}
        {inp('Mot de passe', 'password', 'password')}
        {mode === 'signup' && inp('Confirmer le mot de passe', 'confirm', 'password')}

        {loading ? (
          <Spinner />
        ) : (
          <button
            onClick={handleSubmit}
            style={{
              width: '100%',
              background: `linear-gradient(135deg,${s.gold},${s.goldDark})`,
              color: '#000',
              border: 'none',
              padding: '14px',
              borderRadius: 10,
              cursor: 'pointer',
              fontWeight: 800,
              fontSize: 16,
              marginTop: 4,
            }}
          >
            {mode === 'login' ? 'Se connecter' : 'Creer mon compte'}
          </button>
        )}

        <div style={{ textAlign: 'center', marginTop: 20, color: s.textMuted, fontSize: 14 }}>
          {mode === 'login' ? (
            <>
              Pas de compte ?{' '}
              <button
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                style={{ background: 'none', border: 'none', color: s.gold, cursor: 'pointer', fontWeight: 700 }}
              >
                S'inscrire
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                setMode('login');
                setError('');
              }}
              style={{ background: 'none', border: 'none', color: s.gold, cursor: 'pointer', fontWeight: 700 }}
            >
              Retour a la connexion
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
