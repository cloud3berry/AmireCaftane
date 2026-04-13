import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { getStyles } from '../styles/theme';
import { Btn, Input, Spinner } from '../components/UI';
import { updateProfile, uploadAvatar } from '../supabase/queries';

const ProfilePage = () => {
  const { user, profile, refreshProfile } = useAuth();
  const { dark, showToast, setPage } = useApp();
  const s = getStyles(dark);
  const fileRef = useRef();
  const [form, setForm] = useState({ full_name: profile?.full_name || '', phone: profile?.phone || '', city: profile?.city || '', address: profile?.address || '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  if (!user) {
    return (
      <div style={{ padding: '120px 40px', textAlign: 'center', background: s.bg, minHeight: '100vh' }}>
        <div style={{ fontSize: 48, fontWeight: 700, color: s.gold }}>Profil</div>
        <p style={{ color: s.textMuted, marginTop: 12 }}>Connectez-vous pour acceder a votre profil</p>
        <Btn onClick={() => setPage('auth')} style={{ marginTop: 16 }}>Se connecter</Btn>
      </div>
    );
  }

  const handleSave = async () => {
    setSaving(true);
    const { error } = await updateProfile(user.id, form);
    setSaving(false);
    if (error) {
      showToast('Erreur lors de la sauvegarde', 'error');
      return;
    }

    await refreshProfile();
    showToast('Profil mis a jour');
  };

  const handleAvatar = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploading(true);
    const { error } = await uploadAvatar(file, user.id);
    setUploading(false);
    if (error) {
      showToast('Erreur upload photo', 'error');
      return;
    }

    await refreshProfile();
    showToast('Photo mise a jour');
  };

  return (
    <div style={{ padding: '88px 40px 60px', background: s.bg, minHeight: '100vh' }}>
      <div style={{ maxWidth: 620, margin: '0 auto' }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 36, color: s.text, marginBottom: 32 }}>Mon Profil</h1>

        <div style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 18, padding: 28, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 24 }}>
          <div>
            {profile?.avatar_url
              ? <img src={profile.avatar_url} alt="avatar" style={{ width: 90, height: 90, borderRadius: '50%', objectFit: 'cover', border: `3px solid ${s.gold}` }} />
              : <div style={{ width: 90, height: 90, borderRadius: '50%', background: `${s.gold}20`, border: `3px solid ${s.gold}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700 }}>Compte</div>}
          </div>
          <div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, color: s.text, fontWeight: 700 }}>{profile?.full_name || 'Mon compte'}</div>
            <div style={{ color: s.textMuted, fontSize: 13, marginTop: 3 }}>{user.email}</div>
            <input type="file" accept="image/*" ref={fileRef} onChange={handleAvatar} style={{ display: 'none' }} />
            <Btn size="sm" variant="outline" onClick={() => fileRef.current.click()} style={{ marginTop: 10 }}>
              {uploading ? 'Upload...' : 'Changer la photo'}
            </Btn>
          </div>
        </div>

        <div style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 18, padding: 28 }}>
          <h3 style={{ color: s.text, marginBottom: 20 }}>Informations personnelles</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Input label="Nom complet" value={form.full_name} onChange={e => setForm((prev) => ({ ...prev, full_name: e.target.value }))} dark={dark} />
            <Input label="Telephone" placeholder="+212 6 00 00 00 00" value={form.phone} onChange={e => setForm((prev) => ({ ...prev, phone: e.target.value }))} dark={dark} />
            <Input label="Ville" placeholder="Casablanca" value={form.city} onChange={e => setForm((prev) => ({ ...prev, city: e.target.value }))} dark={dark} />
          </div>
          <Input label="Adresse de livraison" textarea placeholder="12 Rue Hassan II..." value={form.address} onChange={e => setForm((prev) => ({ ...prev, address: e.target.value }))} dark={dark} />
          {saving ? <Spinner /> : <Btn onClick={handleSave} size="lg">Sauvegarder</Btn>}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
