import Stripe from 'https://esm.sh/stripe@18.5.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';
import { corsHeaders } from '../_shared/cors.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY') ?? '';
const stripeWebhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '';

const stripe = new Stripe(stripeSecretKey);

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    if (!supabaseUrl || !serviceRoleKey || !stripeSecretKey || !stripeWebhookSecret) {
      throw new Error('Variables webhook Stripe manquantes.');
    }

    const signature = request.headers.get('stripe-signature');
    if (!signature) throw new Error('Signature Stripe manquante.');

    const body = await request.text();
    const event = await stripe.webhooks.constructEventAsync(body, signature, stripeWebhookSecret);
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const orderId = session.metadata?.order_id;

      if (orderId) {
        await adminClient
          .from('orders')
          .update({
            payment_status: 'paid',
            payment_reference: session.id,
            paid_at: new Date().toISOString(),
            status: 'confirmed',
          })
          .eq('id', orderId);

        await adminClient.from('order_tracking').insert([{
          order_id: orderId,
          status: 'confirmed',
          message: 'Paiement Stripe confirme et commande validee.',
        }]);
      }
    }

    if (event.type === 'checkout.session.expired') {
      const session = event.data.object;
      const orderId = session.metadata?.order_id;

      if (orderId) {
        await adminClient
          .from('orders')
          .update({
            payment_status: 'failed',
            payment_reference: session.id,
          })
          .eq('id', orderId);

        await adminClient.from('order_tracking').insert([{
          order_id: orderId,
          status: 'pending',
          message: 'Session Stripe expiree avant paiement.',
        }]);
      }
    }

    return new Response(JSON.stringify({ received: true }), {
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
