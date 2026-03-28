import { useState, useEffect, useRef } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { getProducts, createProduct, updateProduct, archiveProduct, uploadProductImage, deleteProductImage } from '../supabase/queries';

const G = '#D4AF37';
const s = { bg: '#0a0a0a', bg2: '#111', card: '#141414', border: '#2a2a2a', text: '#f0f0f0', muted: '#888', error: '#e74c3c', success: '#27ae60' };
const EMPTY = { title: '', description: '', type: 'caftan', category: 'rent', price: '', rent_price: '', stock: 1, available: true, featured: false, colors: [], sizes: [], images: [] };
const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const COLORS = ['#D4AF37', '#C0392B', '#800020', '#1a1a1a', '#FFFFFF', '#50C878', '#191970', '#FFB6C1', '#F5F5DC', '#8B7355'];

const AdminProductsPage = () => {
  const { admin } = useAdminAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [archivingId, setArchivingId] = useState(null);
  const [archiveReason, setArchiveReason] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef();

  const load = async () => {
    setLoading(true);
    const { data } = await getProducts();
    setProducts(data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY);
    setError('');
    setShowForm(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({ ...product, price: product.price, rent_price: product.rent_price || '' });
    setError('');
    setShowForm(true);
  };

  const handleImages = async (files) => {
    setUploading(true);
    setError('');
    const tmpId = editing?.id || `tmp-${Date.now()}`;
    const urls = [];
    for (const file of Array.from(files || [])) {
      const { url, error: uploadError } = await uploadProductImage(file, tmpId);
      if (uploadError) {
        setError(uploadError.message || "Erreur lors de l'upload image.");
      }
      if (url) urls.push(url);
    }
    setForm(prev => ({ ...prev, images: [...(prev.images || []), ...urls] }));
    setUploading(false);
  };

  const removeImage = async (url) => {
    setError('');
    await deleteProductImage(url);
    setForm(prev => ({ ...prev, images: prev.images.filter(x => x !== url) }));
  };

  const handleSave = async () => {
    if (!form.title || !form.price) {
      setError('Le titre et le prix sont obligatoires.');
      return;
    }
    if (form.category === 'rent' && !form.rent_price) {
      setError('Le prix location est obligatoire pour un produit en location.');
      return;
    }

    setSaving(true);
    setError('');
    const payload = { ...form, price: +form.price, rent_price: form.rent_price ? +form.rent_price : null };
    const result = editing ? await updateProduct(editing.id, payload) : await createProduct(payload);
    setSaving(false);

    if (result?.error) {
      setError(result.error.message || 'Erreur lors de la sauvegarde.');
      return;
    }

    setShowForm(false);
    load();
  };

  const handleArchive = async () => {
    if (!archiveReason.trim()) {
      setError("La raison d'archivage est obligatoire.");
      return;
    }

    const result = await archiveProduct(archivingId, archiveReason, admin.id);
    if (result?.error) {
      setError(result.error.message || "Erreur lors de l'archivage.");
      return;
    }

    setArchivingId(null);
    setArchiveReason('');
    setError('');
    load();
  };

  const toggle = (key, val) =>
    setForm(prev => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter(x => x !== val) : [...prev[key], val],
    }));

  const inp = (label, key, type = 'text', placeholder = '') => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', color: s.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 5 }}>{label}</label>
      <input
        type={type}
        value={form[key]}
        placeholder={placeholder}
        onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
        style={{ width: '100%', background: s.bg2, border: `1.5px solid ${s.border}`, color: s.text, padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none' }}
        onFocus={e => (e.target.style.borderColor = G)}
        onBlur={e => (e.target.style.borderColor = s.border)}
      />
    </div>
  );

  const sel = (label, key, opts) => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', color: s.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 5 }}>{label}</label>
      <select
        value={form[key]}
        onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
        style={{ width: '100%', background: s.bg2, border: `1.5px solid ${s.border}`, color: s.text, padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none' }}
      >
        {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, color: s.text }}>Produits</h1>
        <button onClick={openAdd} style={{ background: `linear-gradient(135deg,${G},#A08020)`, color: '#000', border: 'none', padding: '10px 22px', borderRadius: 10, cursor: 'pointer', fontWeight: 800, fontSize: 14 }}>+ Nouveau produit</button>
      </div>

      {showForm && (
        <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: 540, background: s.card, borderLeft: `1px solid ${s.border}`, zIndex: 500, overflowY: 'auto', padding: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
            <h2 style={{ color: s.text, fontSize: 20 }}>{editing ? 'Modifier' : 'Nouveau produit'}</h2>
            <button onClick={() => { setShowForm(false); setError(''); }} style={{ background: 'transparent', border: 'none', color: s.muted, cursor: 'pointer', fontSize: 22 }}>X</button>
          </div>

          {error && <div style={{ background: '#e74c3c15', border: '1px solid #e74c3c40', borderRadius: 8, padding: '10px 14px', color: s.error, fontSize: 13, marginBottom: 16 }}>{error}</div>}

          {inp('Titre *', 'title', 'text', 'Ex: Caftan Royal Brode')}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', color: s.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 5 }}>Description</label>
            <textarea value={form.description} onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))} rows={3} style={{ width: '100%', background: s.bg2, border: `1.5px solid ${s.border}`, color: s.text, padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none', resize: 'vertical' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {sel('Type', 'type', [['caftan', 'Caftan'], ['takchita', 'Takchita'], ['jalaba', 'Jalaba']])}
            {sel('Categorie', 'category', [['rent', 'Location'], ['buy', 'Achat']])}
            {inp('Prix (MAD) *', 'price', 'number')}
            {inp('Prix location (MAD)', 'rent_price', 'number')}
            {inp('Stock', 'stock', 'number')}
          </div>

          <div style={{ display: 'flex', gap: 20, marginBottom: 16 }}>
            {[['available', 'Disponible'], ['featured', 'Vedette']].map(([k, l]) => (
              <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 8, color: s.text, cursor: 'pointer', fontSize: 14 }}>
                <input type="checkbox" checked={form[k]} onChange={e => setForm(prev => ({ ...prev, [k]: e.target.checked }))} style={{ accentColor: G, width: 16, height: 16 }} />
                {l}
              </label>
            ))}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', color: s.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Couleurs</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {COLORS.map(c => (
                <div key={c} onClick={() => toggle('colors', c)} style={{ width: 30, height: 30, borderRadius: '50%', background: c, cursor: 'pointer', border: form.colors?.includes(c) ? `3px solid ${G}` : '2px solid #444', boxShadow: form.colors?.includes(c) ? `0 0 0 2px #141414` : 'none' }} />
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', color: s.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Tailles</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {ALL_SIZES.map(sz => (
                <button key={sz} onClick={() => toggle('sizes', sz)} style={{ padding: '6px 14px', borderRadius: 8, border: `1.5px solid ${form.sizes?.includes(sz) ? G : s.border}`, background: form.sizes?.includes(sz) ? `${G}20` : 'transparent', color: form.sizes?.includes(sz) ? G : s.muted, cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', color: s.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Photos du produit</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              {(form.images || []).map(url => (
                <div key={url} style={{ position: 'relative', width: 76, height: 76 }}>
                  <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8, border: `1px solid ${s.border}` }} />
                  <button onClick={() => removeImage(url)} style={{ position: 'absolute', top: -6, right: -6, width: 20, height: 20, borderRadius: '50%', background: s.error, color: '#fff', border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 800 }}>X</button>
                </div>
              ))}
              <div onClick={() => fileRef.current.click()} style={{ width: 76, height: 76, borderRadius: 8, border: `2px dashed ${G}60`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: G, fontSize: 10, fontWeight: 700 }}>
                {uploading ? 'Upload...' : 'Ajouter'}
              </div>
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={e => handleImages(e.target.files)} style={{ display: 'none' }} />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => { setShowForm(false); setError(''); }} style={{ flex: 1, background: 'transparent', border: `1px solid ${s.border}`, color: s.muted, padding: 13, borderRadius: 10, cursor: 'pointer', fontWeight: 700 }}>Annuler</button>
            <button onClick={handleSave} disabled={saving || !form.title || !form.price} style={{ flex: 2, background: saving ? '#555' : `linear-gradient(135deg,${G},#A08020)`, color: '#000', border: 'none', padding: 13, borderRadius: 10, cursor: 'pointer', fontWeight: 800, fontSize: 15 }}>
              {saving ? 'Sauvegarde...' : editing ? 'Modifier' : 'Ajouter'}
            </button>
          </div>
        </div>
      )}

      {archivingId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 16, padding: 32, maxWidth: 400, width: '90%' }}>
            <h3 style={{ color: s.text, marginBottom: 12 }}>Archiver ce produit ?</h3>
            <p style={{ color: s.muted, fontSize: 14, marginBottom: 16 }}>Le produit sera retire de la boutique. Raison :</p>
            <input value={archiveReason} onChange={e => setArchiveReason(e.target.value)} placeholder="Ex: Fin de saison..." style={{ width: '100%', background: s.bg2, border: `1.5px solid ${s.border}`, color: s.text, padding: '10px 14px', borderRadius: 8, fontSize: 14, outline: 'none', marginBottom: 16 }} />
            {error && <div style={{ color: s.error, fontSize: 12, marginBottom: 12 }}>{error}</div>}
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => { setArchivingId(null); setArchiveReason(''); setError(''); }} style={{ flex: 1, background: 'transparent', border: `1px solid ${s.border}`, color: s.muted, padding: 12, borderRadius: 8, cursor: 'pointer', fontWeight: 700 }}>Annuler</button>
              <button onClick={handleArchive} disabled={!archiveReason.trim()} style={{ flex: 2, background: archiveReason.trim() ? s.error : '#555', color: '#fff', border: 'none', padding: 12, borderRadius: 8, cursor: archiveReason.trim() ? 'pointer' : 'not-allowed', fontWeight: 800 }}>Archiver</button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: s.muted }}>Chargement...</div>
      ) : (
        <div style={{ background: s.card, border: `1px solid ${s.border}`, borderRadius: 14, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '56px 1fr 110px 110px 60px 60px 80px 110px', padding: '12px 18px', background: s.bg2, borderBottom: `1px solid ${s.border}` }}>
            {['Photo', 'Produit', 'Prix', 'Location', 'Stock', 'Dispo', 'Vedette', 'Actions'].map(h => (
              <div key={h} style={{ color: G, fontSize: 10, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase' }}>{h}</div>
            ))}
          </div>
          {products.map((p, i) => (
            <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '56px 1fr 110px 110px 60px 60px 80px 110px', padding: '12px 18px', alignItems: 'center', borderBottom: i < products.length - 1 ? `1px solid ${s.border}` : 'none' }}>
              <div style={{ width: 44, height: 44, borderRadius: 8, overflow: 'hidden', background: s.bg2 }}>
                {p.images?.[0] ? <img src={p.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>Produit</div>}
              </div>
              <div>
                <div style={{ fontWeight: 700, color: s.text, fontSize: 14 }}>{p.title}</div>
                <div style={{ color: s.muted, fontSize: 11 }}>{p.type} · {p.category === 'rent' ? 'Location' : 'Achat'} · {p.images?.length || 0} photo(s)</div>
              </div>
              <div style={{ color: s.text, fontWeight: 600 }}>{p.price} MAD</div>
              <div style={{ color: s.muted }}>{p.rent_price ? `${p.rent_price} MAD` : '-'}</div>
              <div style={{ color: p.stock < 2 ? s.error : s.text, fontWeight: 700 }}>{p.stock}</div>
              <div style={{ color: p.available ? s.success : s.error }}>{p.available ? 'Oui' : 'Non'}</div>
              <div style={{ color: p.featured ? G : s.muted }}>{p.featured ? 'Oui' : 'Non'}</div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => openEdit(p)} style={{ background: `${G}20`, color: G, border: `1px solid ${G}40`, padding: '5px 9px', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}>Edit</button>
                <button onClick={() => { setArchivingId(p.id); setError(''); }} style={{ background: '#e74c3c15', color: s.error, border: '1px solid #e74c3c40', padding: '5px 9px', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}>Arch</button>
              </div>
            </div>
          ))}
          {products.length === 0 && <div style={{ padding: 40, textAlign: 'center', color: s.muted }}>Aucun produit - ajoutez-en un.</div>}
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
