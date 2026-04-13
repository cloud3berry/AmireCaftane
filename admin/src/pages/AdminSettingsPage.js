import { useEffect, useState } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { getShopSettings, updateAdminProfile, updateShopSettings } from '../supabase/queries';

const G = '#D4AF37';
const s = { bg2: '#111', card: '#141414', border: '#2a2a2a', text: '#f0f0f0', muted: '#888', error: '#e74c3c', success: '#27ae60' };

const AdminSettingsPage = () => {
  const { admin, profile, refreshProfile } = useAdminAuth();
  const [profileForm, setProfileForm] = useState({ full_name: '', phone: '', city: '', address: '' });
  const [shopForm, setShopForm] = useState({ brand_name: '', contact_email: '', admin_email: '', phone: '', whatsapp: '', city: '', address: '', hours: '', instagram: '' });
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingShop, setSavingShop] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setProfileForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        city: profile.city || '',
        address: profile.address || '',
      });
    }
  }, [profile]);

  useEffect(() => {
    getShopSettings().then(({ data }) => {
      setShopForm({
        brand_name: data?.brand_name || '',
        contact_email: data?.contact_email || '',
        admin_email: data?.admin_email || '',
        phone: data?.phone || '',
        whatsapp: data?.whatsapp || '',
        city: data?.city || '',
        address: data?.address || '',
        hours: data?.hours || '',
        instagram: data?.instagram || '',
      });
      setLoading(false);
    });
  }, []);

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    setError('');
    setMessage('');
    const { error: saveError } = await updateAdminProfile(admin.id, profileForm);
    setSavingProfile(false);
    if (saveError) {
      setError(saveError.message || 'Erreur mise a jour profil.');
      return;
    }
    await refreshProfile();
    setMessage('Profil admin mis a jour.');
  };

  const handleSaveShop = async () => {
    setSavingShop(true);
    setError('');
    setMessage('');
    const { error: saveError } = await updateShopSettings(shopForm);
    setSavingShop(false);
    if (saveError) {
      setError(saveError.message || 'Erreur mise a jour boutique.');
      return;
    }
    setMessage('Informations boutique mises a jour.');
  };

  const inputStyle = {
    width: '100%',
    background: s.bg2,
    border: `1px solid ${s.border}`,
    color: s.text,
    padding: '10px 14px',
    borderRadius: 8,
    fontSize: 13,
    outline: 'none',
  };

  if (loading) {
    return <div style={{ color: s.muted, padding: 40 }}>Chargement...</div>;
  }

  return (
    <div>
      <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, color: s.text, marginBottom: 22 }}>Parametres</h1>
      {error && <div style={{ background: '#e74c3c20', border: '1px solid #e74c3c40', color: s.error, padding: 12, borderRadius: 10, marginBottom: 12 }}>{error}</div>}
      {message && <div style={{ background: '#27ae6020', border: '1px solid #27ae6040', color: s.success, padding: 12, borderRadius: 10, marginBottom: 12 }}>{message}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.1fr', gap: 18 }}>
        <div style={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 16, padding: 24 }}>
          <h2 style={{ color: s.text, fontSize: 18, marginBottom: 16 }}>Profil administrateur</h2>
          <div style={{ display: 'grid', gap: 12 }}>
            <input value={profileForm.full_name} onChange={(e) => setProfileForm((prev) => ({ ...prev, full_name: e.target.value }))} placeholder="Nom complet" style={inputStyle} />
            <input value={admin?.email || ''} readOnly style={{ ...inputStyle, color: s.muted }} />
            <input value={profileForm.phone} onChange={(e) => setProfileForm((prev) => ({ ...prev, phone: e.target.value }))} placeholder="Telephone" style={inputStyle} />
            <input value={profileForm.city} onChange={(e) => setProfileForm((prev) => ({ ...prev, city: e.target.value }))} placeholder="Ville" style={inputStyle} />
            <textarea value={profileForm.address} onChange={(e) => setProfileForm((prev) => ({ ...prev, address: e.target.value }))} placeholder="Adresse" rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <button onClick={handleSaveProfile} disabled={savingProfile} style={{ marginTop: 16, background: savingProfile ? '#555' : `linear-gradient(135deg,${G},#A08020)`, color: '#000', border: 'none', padding: '11px 18px', borderRadius: 8, cursor: savingProfile ? 'not-allowed' : 'pointer', fontWeight: 800 }}>
            {savingProfile ? 'Sauvegarde...' : 'Sauvegarder le profil'}
          </button>
        </div>

        <div style={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 16, padding: 24 }}>
          <h2 style={{ color: s.text, fontSize: 18, marginBottom: 16 }}>Informations boutique</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <input value={shopForm.brand_name} onChange={(e) => setShopForm((prev) => ({ ...prev, brand_name: e.target.value }))} placeholder="Nom de la boutique" style={inputStyle} />
            <input value={shopForm.contact_email} onChange={(e) => setShopForm((prev) => ({ ...prev, contact_email: e.target.value }))} placeholder="Email public" style={inputStyle} />
            <input value={shopForm.admin_email} onChange={(e) => setShopForm((prev) => ({ ...prev, admin_email: e.target.value }))} placeholder="Email admin" style={inputStyle} />
            <input value={shopForm.phone} onChange={(e) => setShopForm((prev) => ({ ...prev, phone: e.target.value }))} placeholder="Telephone" style={inputStyle} />
            <input value={shopForm.whatsapp} onChange={(e) => setShopForm((prev) => ({ ...prev, whatsapp: e.target.value }))} placeholder="WhatsApp" style={inputStyle} />
            <input value={shopForm.city} onChange={(e) => setShopForm((prev) => ({ ...prev, city: e.target.value }))} placeholder="Ville" style={inputStyle} />
            <input value={shopForm.instagram} onChange={(e) => setShopForm((prev) => ({ ...prev, instagram: e.target.value }))} placeholder="Instagram" style={inputStyle} />
            <input value={shopForm.hours} onChange={(e) => setShopForm((prev) => ({ ...prev, hours: e.target.value }))} placeholder="Horaires" style={inputStyle} />
          </div>
          <textarea value={shopForm.address} onChange={(e) => setShopForm((prev) => ({ ...prev, address: e.target.value }))} placeholder="Adresse complete" rows={3} style={{ ...inputStyle, resize: 'vertical', marginTop: 12 }} />
          <button onClick={handleSaveShop} disabled={savingShop} style={{ marginTop: 16, background: savingShop ? '#555' : `linear-gradient(135deg,${G},#A08020)`, color: '#000', border: 'none', padding: '11px 18px', borderRadius: 8, cursor: savingShop ? 'not-allowed' : 'pointer', fontWeight: 800 }}>
            {savingShop ? 'Sauvegarde...' : 'Sauvegarder la boutique'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
