const stripeEnabled = process.env.REACT_APP_ENABLE_STRIPE === 'true';

export const CHECKOUT_PAYMENT_METHODS = [
  {
    id: 'cash',
    icon: 'Cash',
    label: 'Paiement a la livraison',
    desc: 'Simple et fiable pour le lancement',
    enabled: true,
    badge: 'Actif',
  },
  {
    id: 'stripe',
    icon: 'Card',
    label: 'Carte bancaire',
    desc: stripeEnabled ? 'Paiement securise via Stripe Checkout' : 'Activez Stripe dans les variables de production',
    enabled: stripeEnabled,
    badge: stripeEnabled ? 'En ligne' : 'Configuration requise',
  },
];

export const getCheckoutMethod = (methodId) =>
  CHECKOUT_PAYMENT_METHODS.find((method) => method.id === methodId) || CHECKOUT_PAYMENT_METHODS[0];
