import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { getStyles } from '../styles/theme';
import { Btn, Input, Spinner } from '../components/UI';
import { createOrder, createStripeCheckoutSession } from '../supabase/queries';
import { CHECKOUT_PAYMENT_METHODS, getCheckoutMethod } from '../config/payments';

const CheckoutPage = () => {
  const { dark, cart, clearCart, setPage, showToast } = useApp();
  const { user, profile } = useAuth();
  const s = getStyles(dark);
  const [step, setStep] = useState(1);
  const [payMethod, setPayMethod] = useState('cash');
  const [placing, setPlacing] = useState(false);
  const [orderNum, setOrderNum] = useState('');
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
    city: profile?.city || '',
    event_date: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  const activePaymentMethod = getCheckoutMethod(payMethod);

  const sanitizedCart = useMemo(
    () => cart.filter((item) => item?.id && item?.title && Number(item.qty) > 0),
    [cart]
  );

  const cartTotal = useMemo(
    () =>
      sanitizedCart.reduce((sum, item) => {
        const unitPrice = item.category === 'rent' ? Number(item.rent_price || 0) : Number(item.price || 0);
        return sum + unitPrice * Number(item.qty || 0);
      }, 0),
    [sanitizedCart]
  );

  useEffect(() => {
    if (!sanitizedCart.length && step !== 3) {
      setPage('cart', { replace: true });
    }
  }, [sanitizedCart.length, step, setPage]);

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    const phoneOk = /^[0-9+\s()-]{8,20}$/.test(form.phone.trim());
    if (!form.full_name.trim() || form.full_name.trim().length < 3) nextErrors.full_name = 'Nom invalide';
    if (!phoneOk) nextErrors.phone = 'Telephone invalide';
    if (!form.address.trim() || form.address.trim().length < 5) nextErrors.address = 'Adresse invalide';
    if (!form.city.trim() || form.city.trim().length < 2) nextErrors.city = 'Ville invalide';
    if (form.event_date) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const eventDate = new Date(form.event_date);
      if (Number.isNaN(eventDate.getTime()) || eventDate < today) nextErrors.event_date = 'Date invalide';
    }
    if (!sanitizedCart.length) nextErrors.cart = 'Votre panier est vide';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const placeOrder = async () => {
    if (!user) {
      setPage('auth');
      return;
    }

    if (!validate()) {
      setStep(1);
      return;
    }

    setPlacing(true);
    try {
      const orderData = {
        user_id: user.id,
        customer_name: form.full_name,
        customer_email: user.email,
        customer_phone: form.phone,
        delivery_address: form.address,
        delivery_city: form.city,
        event_date: form.event_date || null,
        notes: form.notes,
        subtotal: cartTotal,
        delivery_fee: 0,
        total: cartTotal,
        payment_method: payMethod === 'stripe' ? 'stripe' : 'cash',
        payment_status: 'pending',
        status: 'pending',
      };

      const items = sanitizedCart.map((item) => ({
        product_id: item.id,
        size: item.size || item.sizes?.[0],
        color: item.color || item.colors?.[0],
        quantity: item.qty,
      }));

      if (payMethod === 'stripe') {
        const { data, error } = await createStripeCheckoutSession(orderData, items);
        if (error) {
          showToast(error.message || 'Erreur lors du paiement Stripe', 'error');
          return;
        }

        window.location.assign(data.url);
        return;
      }

      const { data, error } = await createOrder(orderData, items);
      if (error) {
        showToast(error.message || 'Erreur lors de la commande', 'error');
        return;
      }

      setOrderNum(data.order_number);
      clearCart();
      setStep(3);
    } finally {
      setPlacing(false);
    }
  };

  if (step === 3) {
    return (
      <div style={{ minHeight: '100vh', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <div style={{ textAlign: 'center', maxWidth: 480 }}>
          <div style={{ fontSize: 80 }}>OK</div>
          <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 42, color: s.gold, marginTop: 20 }}>Commande confirmee</h1>
          <p style={{ color: s.textMuted, fontSize: 16, marginTop: 12, lineHeight: 1.8 }}>
            Votre commande <strong style={{ color: s.text }}>{orderNum}</strong> a ete recue.
            <br />
            Nous vous contacterons pour confirmer les details.
          </p>
          <div style={{ background: `${s.gold}15`, border: `1px solid ${s.gold}40`, borderRadius: 18, padding: 16, marginTop: 20, color: s.text, fontSize: 14 }}>
            A preparer a la livraison: <strong>{cartTotal.toFixed(2)} MAD</strong>
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 28, flexWrap: 'wrap' }}>
            <Btn onClick={() => setPage('orders')}>Suivre ma commande</Btn>
            <Btn variant="outline" onClick={() => setPage('products')}>Continuer mes achats</Btn>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '88px 40px 60px', background: s.bg, minHeight: '100vh' }}>
      <div style={{ maxWidth: 960, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 340px', gap: 28, alignItems: 'start' }}>
        <div>
          <div style={{ background: dark ? 'linear-gradient(135deg, rgba(212,175,55,.12), rgba(166,93,84,.12))' : 'linear-gradient(135deg, rgba(212,175,55,.14), rgba(197,127,114,.12))', border: `1px solid ${s.cardBorder}`, borderRadius: 24, padding: 24, marginBottom: 28, boxShadow: s.shadow }}>
            <div style={{ maxWidth: 520 }}>
              <div style={{ color: s.gold, fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 10 }}>Finalisation</div>
              <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 44, color: s.text, marginBottom: 10 }}>Une commande digne de l'atelier</h1>
              <p style={{ color: s.textMuted, lineHeight: 1.8 }}>
                Verifiez vos informations, choisissez le mode de paiement adapte au lancement et nous nous occupons du reste.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 }}>
            {['Informations', 'Paiement'].map((label, index) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: step > index + 1 ? `linear-gradient(135deg,${s.gold},${s.goldDark})` : step === index + 1 ? `${s.gold}25` : s.bg3, border: step === index + 1 ? `2px solid ${s.gold}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13, color: step > index + 1 ? '#000' : step === index + 1 ? s.gold : s.textMuted }}>
                  {step > index + 1 ? 'OK' : index + 1}
                </div>
                <span style={{ fontSize: 14, fontWeight: 600, color: step === index + 1 ? s.text : s.textMuted }}>{label}</span>
                {index === 0 && <div style={{ width: 32, height: 2, background: step > 1 ? s.gold : s.bg3, margin: '0 4px' }} />}
              </div>
            ))}
          </div>

          {step === 1 && (
            <div style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 22, padding: 28, boxShadow: s.shadow }}>
              <h2 style={{ color: s.text, marginBottom: 20 }}>Informations de livraison</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <Input label="Nom complet *" value={form.full_name} onChange={e => set('full_name', e.target.value)} error={errors.full_name} dark={dark} />
                <Input label="Telephone *" value={form.phone} onChange={e => set('phone', e.target.value)} error={errors.phone} dark={dark} />
              </div>
              <Input label="Adresse *" placeholder="Rue, appartement..." value={form.address} onChange={e => set('address', e.target.value)} error={errors.address} dark={dark} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <Input label="Ville *" value={form.city} onChange={e => set('city', e.target.value)} error={errors.city} dark={dark} />
                <Input label="Date de l'evenement" type="date" value={form.event_date} onChange={e => set('event_date', e.target.value)} error={errors.event_date} dark={dark} />
              </div>
              <Input label="Notes" textarea placeholder="Instructions speciales..." value={form.notes} onChange={e => set('notes', e.target.value)} dark={dark} />
              {errors.cart && <div style={{ color: s.error, fontSize: 12, marginBottom: 14 }}>{errors.cart}</div>}
              <Btn fullWidth size="lg" onClick={() => validate() && setStep(2)}>Continuer</Btn>
            </div>
          )}

          {step === 2 && (
            <div style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 22, padding: 28, boxShadow: s.shadow }}>
              <h2 style={{ color: s.text, marginBottom: 20 }}>Mode de paiement</h2>
              <div style={{ display: 'grid', gap: 10, marginBottom: 24 }}>
                {CHECKOUT_PAYMENT_METHODS.map((method) => (
                  <div key={method.id} onClick={() => method.enabled && setPayMethod(method.id)} style={{ background: payMethod === method.id ? `${s.gold}12` : s.bg2, border: `2px solid ${payMethod === method.id ? s.gold : s.cardBorder}`, borderRadius: 16, padding: '16px 18px', cursor: method.enabled ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: 14, transition: 'all .2s', opacity: method.enabled ? 1 : 0.65 }}>
                    <span style={{ fontSize: 18, minWidth: 52 }}>{method.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: s.text, fontSize: 15 }}>{method.label}</div>
                      <div style={{ fontSize: 12, color: s.textMuted, marginTop: 2 }}>{method.desc}</div>
                    </div>
                    <div style={{ padding: '5px 10px', borderRadius: 999, background: `${s.gold}18`, color: s.gold, fontSize: 10, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase' }}>{method.badge}</div>
                    <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${payMethod === method.id ? s.gold : s.textMuted}`, background: payMethod === method.id ? s.gold : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#000', fontWeight: 900 }}>
                      {payMethod === method.id && method.enabled && 'OK'}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ background: s.bg2, border: `1px solid ${s.cardBorder}`, borderRadius: 16, padding: 16, marginBottom: 20 }}>
                <div style={{ color: s.text, fontWeight: 700, marginBottom: 4 }}>Selection actuelle: {activePaymentMethod.label}</div>
                <div style={{ color: s.textMuted, fontSize: 13, lineHeight: 1.7 }}>{activePaymentMethod.desc}</div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Btn variant="ghost" onClick={() => setStep(1)}>Retour</Btn>
                {placing ? <Spinner /> : <Btn fullWidth size="lg" onClick={placeOrder}>{payMethod === 'stripe' ? 'Payer avec Stripe' : 'Confirmer la commande'}</Btn>}
              </div>
            </div>
          )}
        </div>

        <div style={{ background: s.card, border: `1px solid ${s.cardBorder}`, borderRadius: 22, padding: 22, position: 'sticky', top: 88, boxShadow: s.shadow }}>
          <h3 style={{ color: s.text, marginBottom: 16, fontSize: 17 }}>Resume</h3>
          <div style={{ background: `${s.gold}12`, border: `1px solid ${s.gold}28`, borderRadius: 16, padding: 14, marginBottom: 16 }}>
            <div style={{ color: s.gold, fontSize: 11, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 4 }}>Service boutique</div>
            <div style={{ color: s.textMuted, fontSize: 13, lineHeight: 1.7 }}>Chaque commande est reverifiee avant confirmation pour proteger le stock, les tailles et les tarifs reels.</div>
          </div>
          {sanitizedCart.map((item) => (
            <div key={item.cartKey} style={{ display: 'flex', gap: 10, marginBottom: 12, paddingBottom: 12, borderBottom: `1px solid ${s.cardBorder}` }}>
              <div style={{ width: 50, height: 50, borderRadius: 8, background: s.bg2, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                {item.images?.[0] ? <img src={item.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : 'P'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: s.text, fontSize: 13, fontWeight: 600 }}>{item.title}</div>
                <div style={{ color: s.textMuted, fontSize: 11 }}>x {item.qty} - {item.size || '-'}</div>
                <div style={{ color: s.gold, fontSize: 13, fontWeight: 700 }}>{((item.category === 'rent' ? Number(item.rent_price || 0) : Number(item.price || 0)) * Number(item.qty || 0)).toFixed(2)} MAD</div>
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', color: s.textMuted, fontSize: 13, marginBottom: 6 }}><span>Livraison</span><span style={{ color: s.success, fontWeight: 700 }}>Gratuite</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 20, color: s.gold, borderTop: `2px solid ${s.gold}30`, paddingTop: 12, marginTop: 6 }}>
            <span>Total</span><span>{cartTotal.toFixed(2)} MAD</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
