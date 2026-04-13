export const defaultShopInfo = {
  brandName: 'Amir El Caftane',
  contactEmail: 'contact@amirelcaftane-demo.com',
  adminEmail: 'admin@amirelcaftane-demo.com',
  phone: '+212 600 11 22 33',
  whatsapp: '+212 600 11 22 33',
  city: 'Casablanca',
  address: '12 Rue des Artisans, Casablanca',
  hours: 'Lundi au Samedi, 10:00 - 19:00',
  instagram: '@amir.el.caftane.demo',
};

export const mapShopSettings = (settings) => ({
  brandName: settings?.brand_name || defaultShopInfo.brandName,
  contactEmail: settings?.contact_email || defaultShopInfo.contactEmail,
  adminEmail: settings?.admin_email || defaultShopInfo.adminEmail,
  phone: settings?.phone || defaultShopInfo.phone,
  whatsapp: settings?.whatsapp || defaultShopInfo.whatsapp,
  city: settings?.city || defaultShopInfo.city,
  address: settings?.address || defaultShopInfo.address,
  hours: settings?.hours || defaultShopInfo.hours,
  instagram: settings?.instagram || defaultShopInfo.instagram,
});
