import { corsHeaders } from '../_shared/cors.ts';

const providerKey = Deno.env.get('EMAIL_PROVIDER_API_KEY') ?? '';
const emailFrom = Deno.env.get('EMAIL_FROM') ?? '';
const contactEmail = Deno.env.get('SHOP_CONTACT_EMAIL') ?? '';
const adminEmail = Deno.env.get('SHOP_ADMIN_EMAIL') ?? '';

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const payload = await request.json();

    if (!providerKey || !emailFrom || !contactEmail || !adminEmail) {
      return new Response(JSON.stringify({
        ok: true,
        skipped: true,
        reason: 'Email provider not configured yet.',
        payload,
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({
      ok: true,
      skipped: true,
      reason: 'Provider integration placeholder. Replace with your real email provider call.',
      payload,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
