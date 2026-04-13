import Stripe from 'https://esm.sh/stripe@18.5.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';
import { corsHeaders } from '../_shared/cors.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY') ?? '';
const storefrontUrl = Deno.env.get('STOREFRONT_URL') ?? '';

const stripe = new Stripe(stripeSecretKey);

const asNumber = (value: unknown) => Number.parseFloat(Number(value || 0).toFixed(2));

const validatePhone = (phone: string) => /^[0-9+\s()-]{8,20}$/.test(phone.trim());
const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const validateOrderInput = (order: Record<string, unknown>) => {
  if (!order?.user_id) return 'Utilisateur manquant.';
  if (!String(order?.customer_name || '').trim() || String(order.customer_name).trim().length < 3) return 'Nom client invalide.';
  if (!String(order?.customer_email || '').trim() || !validateEmail(String(order.customer_email))) return 'Email client invalide.';
  if (!String(order?.customer_phone || '').trim() || !validatePhone(String(order.customer_phone))) return 'Telephone client invalide.';
  if (!String(order?.delivery_address || '').trim() || String(order.delivery_address).trim().length < 5) return 'Adresse de livraison invalide.';
  if (!String(order?.delivery_city || '').trim() || String(order.delivery_city).trim().length < 2) return 'Ville invalide.';
  if (order?.event_date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(String(order.event_date));
    if (Number.isNaN(eventDate.getTime()) || eventDate < today) return "Date d'evenement invalide.";
  }
  return null;
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) throw new Error('Authorization manquante.');
    if (!supabaseUrl || !serviceRoleKey || !anonKey || !stripeSecretKey || !storefrontUrl) {
      throw new Error('Variables de paiement Stripe incomplètes.');
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();
    if (userError || !user) throw new Error('Utilisateur introuvable.');

    const { order, items } = await request.json();
    const inputError = validateOrderInput(order || {});
    if (inputError) throw new Error(inputError);
    if (order.user_id !== user.id) throw new Error('Utilisateur invalide.');
    if (!Array.isArray(items) || items.length === 0) throw new Error('Le panier est vide.');

    const productIds = [...new Set(items.map((item) => item.product_id).filter(Boolean))];
    const { data: products, error: productsError } = await adminClient.from('products').select('*').in('id', productIds);
    if (productsError) throw productsError;

    const productsById = new Map((products || []).map((product) => [product.id, product]));
    const normalizedItems = [];

    for (const item of items) {
      const product = productsById.get(item.product_id);
      if (!product) throw new Error('Un produit du panier est introuvable.');
      if (!product.available) throw new Error(`Le produit "${product.title}" n'est plus disponible.`);

      const quantity = Number.parseInt(item.quantity, 10);
      if (!Number.isInteger(quantity) || quantity < 1) throw new Error(`Quantite invalide pour "${product.title}".`);
      if (product.stock != null && quantity > product.stock) throw new Error(`Stock insuffisant pour "${product.title}".`);

      const size = item.size || product.sizes?.[0] || null;
      const color = item.color || product.colors?.[0] || null;
      if (size && Array.isArray(product.sizes) && product.sizes.length > 0 && !product.sizes.includes(size)) throw new Error(`Taille invalide pour "${product.title}".`);
      if (color && Array.isArray(product.colors) && product.colors.length > 0 && !product.colors.includes(color)) throw new Error(`Couleur invalide pour "${product.title}".`);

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

    const subtotal = asNumber(normalizedItems.reduce((sum, item) => sum + item.subtotal, 0));
    const total = subtotal;

    const { data: insertedOrder, error: orderError } = await adminClient
      .from('orders')
      .insert([{
        user_id: user.id,
        customer_name: String(order.customer_name).trim(),
        customer_email: String(order.customer_email).trim(),
        customer_phone: String(order.customer_phone).trim(),
        delivery_address: String(order.delivery_address).trim(),
        delivery_city: String(order.delivery_city).trim(),
        event_date: order.event_date || null,
        notes: String(order.notes || '').trim(),
        subtotal,
        delivery_fee: 0,
        total,
        payment_method: 'stripe',
        payment_status: 'pending',
        status: 'pending',
      }])
      .select()
      .single();

    if (orderError || !insertedOrder) throw orderError || new Error('Creation de commande impossible.');

    const { error: itemsError } = await adminClient
      .from('order_items')
      .insert(normalizedItems.map((item) => ({ ...item, order_id: insertedOrder.id })));
    if (itemsError) throw itemsError;

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'payment',
      success_url: `${storefrontUrl.replace(/\/$/, '')}/orders`,
      cancel_url: `${storefrontUrl.replace(/\/$/, '')}/checkout`,
      customer_email: insertedOrder.customer_email,
      metadata: {
        order_id: insertedOrder.id,
        user_id: user.id,
      },
      line_items: normalizedItems.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: 'mad',
          unit_amount: Math.round(item.unit_price * 100),
          product_data: {
            name: item.title,
            description: [item.category, item.size, item.color].filter(Boolean).join(' / '),
            images: item.image_url ? [item.image_url] : undefined,
          },
        },
      })),
    });

    await adminClient
      .from('orders')
      .update({ payment_reference: checkoutSession.id })
      .eq('id', insertedOrder.id);

    await adminClient.from('order_tracking').insert([{
      order_id: insertedOrder.id,
      status: 'pending',
      message: 'Paiement Stripe initie, en attente de confirmation.',
    }]);

    return new Response(JSON.stringify({ url: checkoutSession.url, orderId: insertedOrder.id }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Erreur inconnue.' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
