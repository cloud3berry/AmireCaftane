import { supabase } from './client';

const ALLOWED_TYPES = ['caftan', 'takchita', 'jalaba'];
const ALLOWED_CATEGORIES = ['rent', 'buy'];
export const ALLOWED_ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
export const VALID_STATUS_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['shipped', 'cancelled'],
  shipped: ['out_for_delivery', 'delivered'],
  out_for_delivery: ['delivered'],
  delivered: [],
  cancelled: [],
};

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

const sanitizeArray = (items) =>
  [...new Set((items || []).map(item => String(item || '').trim()).filter(Boolean))];

export const sanitizeProductPayload = (payload) => {
  const title = String(payload?.title || '').trim();
  const description = String(payload?.description || '').trim();
  const type = String(payload?.type || '').trim();
  const category = String(payload?.category || '').trim();
  const price = asNumber(payload?.price);
  const rentPrice = payload?.rent_price === '' || payload?.rent_price == null ? null : asNumber(payload.rent_price);
  const stock = Number.parseInt(payload?.stock, 10);
  const colors = sanitizeArray(payload?.colors);
  const sizes = sanitizeArray(payload?.sizes);
  const images = sanitizeArray(payload?.images);

  if (title.length < 3) return { error: 'Titre produit invalide.' };
  if (!ALLOWED_TYPES.includes(type)) return { error: 'Type produit invalide.' };
  if (!ALLOWED_CATEGORIES.includes(category)) return { error: 'Categorie produit invalide.' };
  if (!Number.isFinite(price) || price <= 0) return { error: 'Prix invalide.' };
  if (category === 'rent' && (!Number.isFinite(rentPrice) || rentPrice <= 0)) return { error: 'Prix location invalide.' };
  if (!Number.isInteger(stock) || stock < 0) return { error: 'Stock invalide.' };

  return {
    data: {
      title,
      description,
      type,
      category,
      price,
      rent_price: category === 'rent' ? rentPrice : null,
      stock,
      available: Boolean(payload?.available),
      featured: Boolean(payload?.featured),
      colors,
      sizes,
      images,
    },
  };
};

export const validateOrderStatusTransition = (currentStatus, nextStatus) => {
  if (!ALLOWED_ORDER_STATUSES.includes(nextStatus)) return 'Statut invalide.';
  if (currentStatus === nextStatus) return null;

  const allowedNext = VALID_STATUS_TRANSITIONS[currentStatus] || [];
  if (!allowedNext.includes(nextStatus)) {
    return `Transition invalide: ${currentStatus} -> ${nextStatus}.`;
  }

  return null;
};

export const getProfile = async (userId) =>
  supabase.from('profiles').select('*').eq('id', userId).single();

export const updateAdminProfile = async (userId, updates) =>
  supabase.from('profiles').update(updates).eq('id', userId).select().single();

export const getShopSettings = async () =>
  supabase.from('shop_settings').select('*').eq('id', 1).single();

export const updateShopSettings = async (payload) =>
  supabase.from('shop_settings').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', 1).select().single();

export const getProducts = async () =>
  supabase.from('products').select('*').order('created_at', { ascending: false });

export const createProduct = async (payload) => {
  const { data, error } = sanitizeProductPayload(payload);
  if (error) return { data: null, error: { message: error } };
  return supabase.from('products').insert([data]).select().single();
};

export const updateProduct = async (id, payload) => {
  const { data, error } = sanitizeProductPayload(payload);
  if (error) return { data: null, error: { message: error } };
  return supabase
    .from('products')
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
};

export const archiveProduct = async (id, reason, adminId) => {
  const cleanReason = String(reason || '').trim();
  if (cleanReason.length < 3) return { data: null, error: { message: "La raison d'archivage est requise." } };

  const { data: product, error: fetchError } = await supabase.from('products').select('*').eq('id', id).single();
  if (fetchError) return { data: null, error: fetchError };
  if (!product) return { data: null, error: { message: 'Produit introuvable.' } };

  const { error: archiveError } = await supabase.from('products_archive').insert([
    {
      original_id: product.id,
      title: product.title,
      description: product.description,
      type: product.type,
      category: product.category,
      price: product.price,
      rent_price: product.rent_price,
      colors: product.colors,
      sizes: product.sizes,
      images: product.images,
      stock: product.stock,
      reason: cleanReason,
      archived_by: adminId,
    },
  ]);
  if (archiveError) return { data: null, error: archiveError };

  return supabase.from('products').delete().eq('id', id);
};

export const getArchive = async () =>
  supabase.from('products_archive').select('*').order('archived_at', { ascending: false });

export const restoreProduct = async (archiveId) => {
  const { data: archived, error: fetchError } = await supabase.from('products_archive').select('*').eq('id', archiveId).single();
  if (fetchError) return { data: null, error: fetchError };
  if (!archived) return { data: null, error: { message: 'Archive introuvable.' } };

  const { data: cleanProduct, error: productValidationError } = sanitizeProductPayload({
    ...archived,
    available: false,
    featured: false,
  });
  if (productValidationError) return { data: null, error: { message: productValidationError } };

  const { data, error } = await supabase.from('products').insert([cleanProduct]).select().single();
  if (error) return { data: null, error };

  await supabase.from('products_archive').delete().eq('id', archiveId);
  return { data, error: null };
};

export const uploadProductImage = async (file, productId) => {
  const ext = file.name.split('.').pop();
  const path = `products/${productId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('product-images').upload(path, file, { upsert: true });
  if (error) return { url: null, error };
  const { data } = supabase.storage.from('product-images').getPublicUrl(path);
  return { url: data.publicUrl, error: null };
};

export const deleteProductImage = async (url) => {
  const path = url.split('/product-images/')[1];
  if (path) await supabase.storage.from('product-images').remove([path]);
};

export const getAllOrders = async () =>
  supabase.from('orders').select('*, order_items(*), profiles(full_name,phone)').order('created_at', { ascending: false });

export const updateOrderStatus = async (orderId, status, message, adminId) => {
  if (!ALLOWED_ORDER_STATUSES.includes(status)) {
    return { error: { message: 'Statut invalide.' } };
  }

  const { data: currentOrder, error: orderError } = await supabase.from('orders').select('id,status,user_id,order_number').eq('id', orderId).single();
  if (orderError) return { error: orderError };
  if (!currentOrder) return { error: { message: 'Commande introuvable.' } };
  if (currentOrder.status === status) return { data: currentOrder, error: null };

  const transitionError = validateOrderStatusTransition(currentOrder.status, status);
  if (transitionError) {
    return { error: { message: transitionError } };
  }

  const cleanMessage = String(message || '').trim() || `Statut mis a jour: ${status}.`;
  const { error: updateError } = await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', orderId);
  if (updateError) return { error: updateError };

  const { error: trackingError } = await supabase.from('order_tracking').insert([{ order_id: orderId, status, message: cleanMessage, created_by: adminId }]);
  if (trackingError) return { error: trackingError };

  await supabase.from('notifications').insert([{
    user_id: currentOrder.user_id,
    order_id: orderId,
    title: `Commande ${currentOrder.order_number}`,
    message: cleanMessage,
    type: status === 'cancelled' ? 'warning' : status === 'delivered' ? 'success' : 'info',
  }]);

  invokeEmailFunction({
    event: 'order_status_updated',
    orderNumber: currentOrder.order_number,
    customerUserId: currentOrder.user_id,
    status,
    message: cleanMessage,
  });

  return { error: null };
};

export const getAllCustomers = async () =>
  supabase.from('profiles').select('*, orders(id,total,status,created_at,order_number)').eq('role', 'client').order('created_at', { ascending: false });

export const getSalesAnalytics = async () => {
  const now = new Date();
  const thisStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const lastStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
  const lastEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString();
  const [a, b, c] = await Promise.all([
    supabase.from('orders').select('total,created_at,payment_method,status').gte('created_at', thisStart).neq('status', 'cancelled'),
    supabase.from('orders').select('total,created_at,payment_method,status').gte('created_at', lastStart).lte('created_at', lastEnd).neq('status', 'cancelled'),
    supabase.from('orders').select('total,created_at,status').order('created_at', { ascending: true }),
  ]);
  return { thisMonth: a.data || [], lastMonth: b.data || [], allOrders: c.data || [] };
};
