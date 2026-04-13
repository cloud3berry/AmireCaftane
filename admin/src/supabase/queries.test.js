import {
  ALLOWED_ORDER_STATUSES,
  VALID_STATUS_TRANSITIONS,
  sanitizeProductPayload,
  validateOrderStatusTransition,
} from './queries';

describe('admin helpers', () => {
  const validProduct = {
    title: 'Takchita Prestige',
    description: 'Modele premium',
    type: 'takchita',
    category: 'rent',
    price: 4800,
    rent_price: 1500,
    stock: 3,
    colors: ['Gold', 'Gold', ' Green '],
    sizes: ['M', 'L', 'L'],
    images: ['cover.jpg', 'cover.jpg', 'detail.jpg'],
    available: true,
    featured: true,
  };

  it('sanitizes a valid product payload', () => {
    const result = sanitizeProductPayload(validProduct);

    expect(result.error).toBeUndefined();
    expect(result.data).toEqual(expect.objectContaining({
      title: 'Takchita Prestige',
      type: 'takchita',
      category: 'rent',
      rent_price: 1500,
      colors: ['Gold', 'Green'],
      sizes: ['M', 'L'],
      images: ['cover.jpg', 'detail.jpg'],
      available: true,
      featured: true,
    }));
  });

  it('rejects invalid product payloads', () => {
    expect(sanitizeProductPayload({ ...validProduct, title: 'A' }).error).toBe('Titre produit invalide.');
    expect(sanitizeProductPayload({ ...validProduct, type: 'dress' }).error).toBe('Type produit invalide.');
    expect(sanitizeProductPayload({ ...validProduct, category: 'sale' }).error).toBe('Categorie produit invalide.');
    expect(sanitizeProductPayload({ ...validProduct, price: 0 }).error).toBe('Prix invalide.');
    expect(sanitizeProductPayload({ ...validProduct, rent_price: 0 }).error).toBe('Prix location invalide.');
    expect(sanitizeProductPayload({ ...validProduct, stock: -1 }).error).toBe('Stock invalide.');
  });

  it('allows valid order status transitions', () => {
    expect(ALLOWED_ORDER_STATUSES).toContain('delivered');
    expect(VALID_STATUS_TRANSITIONS.pending).toContain('confirmed');
    expect(validateOrderStatusTransition('pending', 'confirmed')).toBeNull();
    expect(validateOrderStatusTransition('shipped', 'delivered')).toBeNull();
  });

  it('rejects invalid order status transitions', () => {
    expect(validateOrderStatusTransition('pending', 'shipped')).toBe('Transition invalide: pending -> shipped.');
    expect(validateOrderStatusTransition('delivered', 'cancelled')).toBe('Transition invalide: delivered -> cancelled.');
    expect(validateOrderStatusTransition('pending', 'unknown')).toBe('Statut invalide.');
  });
});
