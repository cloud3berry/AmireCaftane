import { supabase } from './client';

export const SUPPORTED_PAYMENT_METHODS = ['cash'];

const asNumber = (value) => Number.parseFloat(Number(value || 0).toFixed(2));
const getFunctionsBaseUrl = () => `${process.env.REACT_APP_SUPABASE_URL.replace(/\/$/, '')}/functions/v1`;

const invokeEmailFunction = async (payload) => {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    await fetch(`${getFunctionsBaseUrl()}/send-order-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: process.env.REACT_APP_SUPABASE_ANON_KEY,
        Authorization: session?.access_token ? `Bearer ${session.access_token}` : '',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    return null;
  }
  return null;
};

export const validatePhone = (phone) => /^[0-9+\s()-]{8,20}$/.test(phone.trim());
export const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const getProducts = async (filters = {}) => {
  let q = supabase.from('products').select('*').order('created_at', { ascending: false });
  if (filters.type) q = q.eq('type', filters.type);
  if (filters.category) q = q.eq('category', filters.category);
  if (filters.available !== undefined) q = q.eq('available', filters.available);
  return await q;
};

export const getProductById = async (productId) => {
  return await supabase.from('products').select('*').eq('id', productId).single();
};

export const getProfile = async (userId) => {
  return await supabase.from('profiles').select('*').eq('id', userId).single();
};

export const getShopSettings = async () => {
  return await supabase.from('shop_settings').select('*').eq('id', 1).single();
};

export const updateProfile = async (userId, updates) => {
  return await supabase.from('profiles').update(updates).eq('id', userId).select().single();
};

export const uploadAvatar = async (file, userId) => {
  const ext = file.name.split('.').pop();
  const path = `avatars/${userId}.${ext}`;
  const { error } = await supabase.storage.from('product-images').upload(path, file, { upsert: true });
  if (error) return { url: null, error };
  const { data } = supabase.storage.from('product-images').getPublicUrl(path);
  await supabase.from('profiles').update({ avatar_url: data.publicUrl }).eq('id', userId);
  return { url: data.publicUrl, error: null };
};

export const validateOrderInput = (order) => {
  if (!order?.user_id) return 'Utilisateur manquant.';
  if (!order?.customer_name?.trim() || order.customer_name.trim().length < 3) return 'Nom client invalide.';
  if (!order?.customer_email?.trim() || !validateEmail(order.customer_email)) return 'Email client invalide.';
  if (!order?.customer_phone?.trim() || !validatePhone(order.customer_phone)) return 'Telephone client invalide.';
  if (!order?.delivery_address?.trim() || order.delivery_address.trim().length < 5) return 'Adresse de livraison invalide.';
  if (!order?.delivery_city?.trim() || order.delivery_city.trim().length < 2) return 'Ville invalide.';
  if (!SUPPORTED_PAYMENT_METHODS.includes(order?.payment_method)) return 'Mode de paiement non disponible.';
  if (order?.event_date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(order.event_date);
    if (Number.isNaN(eventDate.getTime()) || eventDate < today) return "Date d'evenement invalide.";
  }
  return null;
};

export const normalizeOrderItems = (items, productsById) => {
  const normalizedItems = [];

  for (const item of items) {
    const product = productsById.get(item.product_id);
    if (!product) return { error: 'Un produit du panier est introuvable.' };
    if (!product.available) return { error: `Le produit "${product.title}" n'est plus disponible.` };

    const quantity = Number.parseInt(item.quantity, 10);
    if (!Number.isInteger(quantity) || quantity < 1) return { error: `Quantite invalide pour "${product.title}".` };
    if (product.stock != null && quantity > product.stock) return { error: `Stock insuffisant pour "${product.title}".` };

    const size = item.size || product.sizes?.[0] || null;
    const color = item.color || product.colors?.[0] || null;

    if (size && Array.isArray(product.sizes) && product.sizes.length > 0 && !product.sizes.includes(size)) {
      return { error: `Taille invalide pour "${product.title}".` };
    }

    if (color && Array.isArray(product.colors) && product.colors.length > 0 && !product.colors.includes(color)) {
      return { error: `Couleur invalide pour "${product.title}".` };
    }

    const unitPrice = asNumber(product.category === 'rent' ? product.rent_price : product.price);
    const subtotal = asNumber(unitPrice * quantity);

    normalizedItems.push({
      product_id: product.id,
      title: product.title,
      image_url: product.images?.[0] || '',
      category: product.category,
      size,
      color,
      unit_price: unitPrice,
      quantity,
      subtotal,
    });
  }

  return { data: normalizedItems };
};

export const createOrder = async (order, items) => {
  const inputError = validateOrderInput(order);
  if (inputError) return { data: null, error: { message: inputError } };
  if (!Array.isArray(items) || items.length === 0) return { data: null, error: { message: 'Le panier est vide.' } };

  const productIds = [...new Set(items.map(item => item.product_id).filter(Boolean))];
  if (productIds.length === 0) return { data: null, error: { message: 'Aucun produit valide dans la commande.' } };

  const { data: products, error: productsError } = await supabase.from('products').select('*').in('id', productIds);
  if (productsError) return { data: null, error: productsError };

  const productsById = new Map((products || []).map(product => [product.id, product]));
  const { data: normalizedItems, error: itemsError } = normalizeOrderItems(items, productsById);
  if (itemsError) return { data: null, error: { message: itemsError } };

  const subtotal = asNumber(normalizedItems.reduce((sum, item) => sum + item.subtotal, 0));
  const deliveryFee = 0;
  const total = asNumber(subtotal + deliveryFee);

  const safeOrder = {
    user_id: order.user_id,
    customer_name: order.customer_name.trim(),
    customer_email: order.customer_email.trim(),
    customer_phone: order.customer_phone.trim(),
    delivery_address: order.delivery_address.trim(),
    delivery_city: order.delivery_city.trim(),
    event_date: order.event_date || null,
    notes: order.notes?.trim() || '',
    subtotal,
    delivery_fee: deliveryFee,
    total,
    payment_method: 'cash',
    payment_status: 'pending',
    status: 'pending',
  };

  const { data: newOrder, error } = await supabase.from('orders').insert([safeOrder]).select().single();
  if (error) return { data: null, error };

  const itemsWithOrderId = normalizedItems.map(item => ({ ...item, order_id: newOrder.id }));
  const { error: itemsInsertError } = await supabase.from('order_items').insert(itemsWithOrderId);
  if (itemsInsertError) return { data: null, error: itemsInsertError };

  await supabase.from('order_tracking').insert([
    {
      order_id: newOrder.id,
      status: 'pending',
      message: 'Commande recue, en attente de confirmation.',
    },
  ]);

  await supabase.from('notifications').insert([
    {
      user_id: newOrder.user_id,
      order_id: newOrder.id,
      title: 'Commande recue',
      message: `${newOrder.order_number} a bien ete enregistree et attend la confirmation de la boutique.`,
      type: 'success',
    },
  ]);

  invokeEmailFunction({
    event: 'order_created',
    orderNumber: newOrder.order_number,
    customerEmail: newOrder.customer_email,
    customerName: newOrder.customer_name,
    total: newOrder.total,
  });

  return { data: newOrder, error: null };
};

export const createStripeCheckoutSession = async (order, items) => {
  const inputError = validateOrderInput({ ...order, payment_method: 'cash' });
  if (inputError) return { data: null, error: { message: inputError } };
  if (!Array.isArray(items) || items.length === 0) return { data: null, error: { message: 'Le panier est vide.' } };

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) return { data: null, error: sessionError };
  if (!session?.access_token) return { data: null, error: { message: 'Session utilisateur introuvable.' } };

  const response = await fetch(`${getFunctionsBaseUrl()}/create-stripe-checkout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: process.env.REACT_APP_SUPABASE_ANON_KEY,
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      order,
      items,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    return {
      data: null,
      error: { message: payload.error || 'Impossible de demarrer le paiement Stripe.' },
    };
  }

  return { data: payload, error: null };
};

export const getOrdersByUser = async (userId) => {
  return await supabase
    .from('orders')
    .select('*, order_items(*), order_tracking(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
};

export const getNotificationsByUser = async (userId) => {
  return await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
};

export const markNotificationRead = async (notificationId) => {
  return await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId)
    .select()
    .single();
};
