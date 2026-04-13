import {
  SUPPORTED_PAYMENT_METHODS,
  normalizeOrderItems,
  validateEmail,
  validateOrderInput,
  validatePhone,
} from './queries';

describe('client order helpers', () => {
  const validOrder = {
    user_id: 'user-1',
    customer_name: 'Amira Test',
    customer_email: 'amira@example.com',
    customer_phone: '+212600000000',
    delivery_address: '123 Rue Hassan',
    delivery_city: 'Casablanca',
    payment_method: 'cash',
    event_date: '2099-12-31',
  };

  it('keeps cash as the only supported payment method', () => {
    expect(SUPPORTED_PAYMENT_METHODS).toEqual(['cash']);
  });

  it('accepts a valid order payload', () => {
    expect(validateOrderInput(validOrder)).toBeNull();
  });

  it('rejects invalid contact fields', () => {
    expect(validateEmail('bad-email')).toBe(false);
    expect(validatePhone('12')).toBe(false);
    expect(validateOrderInput({ ...validOrder, customer_email: 'bad-email' })).toBe('Email client invalide.');
    expect(validateOrderInput({ ...validOrder, customer_phone: '12' })).toBe('Telephone client invalide.');
  });

  it('rejects unsupported payment methods and past event dates', () => {
    expect(validateOrderInput({ ...validOrder, payment_method: 'stripe' })).toBe('Mode de paiement non disponible.');
    expect(validateOrderInput({ ...validOrder, event_date: '2000-01-01' })).toBe("Date d'evenement invalide.");
  });

  it('normalizes valid cart items from current product data', () => {
    const productsById = new Map([
      ['p1', {
        id: 'p1',
        title: 'Caftan Royal',
        available: true,
        stock: 4,
        category: 'rent',
        rent_price: 1200,
        price: 3500,
        sizes: ['M', 'L'],
        colors: ['Blue'],
        images: ['cover.jpg'],
      }],
    ]);

    const result = normalizeOrderItems([{ product_id: 'p1', quantity: 2, size: 'M', color: 'Blue' }], productsById);

    expect(result.error).toBeUndefined();
    expect(result.data).toEqual([
      expect.objectContaining({
        product_id: 'p1',
        quantity: 2,
        unit_price: 1200,
        subtotal: 2400,
        size: 'M',
        color: 'Blue',
      }),
    ]);
  });

  it('rejects invalid stock and option selections', () => {
    const productsById = new Map([
      ['p1', {
        id: 'p1',
        title: 'Caftan Royal',
        available: true,
        stock: 1,
        category: 'buy',
        rent_price: null,
        price: 3500,
        sizes: ['M'],
        colors: ['Blue'],
        images: [],
      }],
    ]);

    expect(normalizeOrderItems([{ product_id: 'p1', quantity: 2 }], productsById).error).toBe('Stock insuffisant pour "Caftan Royal".');
    expect(normalizeOrderItems([{ product_id: 'p1', quantity: 1, size: 'XL' }], productsById).error).toBe('Taille invalide pour "Caftan Royal".');
    expect(normalizeOrderItems([{ product_id: 'p1', quantity: 1, color: 'Red' }], productsById).error).toBe('Couleur invalide pour "Caftan Royal".');
  });
});
