import { router, json, error, requireAuth, db, storage } from '@appdeploy/sdk';

type ProductRecord = {
  id: string;
  name: string;
  category: string;
  price: number;
  color: string;
  tag: string;
  image: string;
  description: string;
  available: boolean;
};
type AdminRecord = { id: string; email: string };

const SUPER_ADMIN_EMAILS = [
  'fataimateen@gmail.com',
  'esthergift569@gmail.com',
];
const PRODUCT_TABLE = 'puffit_products';
const ADMIN_TABLE = 'puffit_admin_access';
const STORE_CONFIG_TABLE = 'puffit_storefront_config';

const defaultStoreConfig = {
  id: 'main',
  arrivals: [
    { title: 'The Everyday Puffer', subtitle: 'Your new everyday essential', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1500&q=90' },
    { title: 'Cloud Nine', subtitle: 'A softer way to carry it all', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1500&q=90' },
    { title: 'The Weekender', subtitle: 'Made for the little getaways', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1500&q=90' },
    { title: 'Mini Muse', subtitle: 'Small bag. Main character energy.', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=1500&q=90' },
  ],
  categories: ['All Bags', 'Water Resistant', 'Fits Laptop/Tablets', 'Stylish for Occasion', 'Unisex', 'Tote Bags', 'Shoulder Bags', 'Crossbody', 'Mini Bags', 'Travel'],
};

async function getStoreConfig() {
  const page = await db.list<typeof defaultStoreConfig>(STORE_CONFIG_TABLE, { limit: 5 });
  const saved = page.items.find(item => item.id === 'main');
  if (!saved) await db.tx.add(STORE_CONFIG_TABLE, [defaultStoreConfig]);
  const config = saved || defaultStoreConfig;
  const paths = config.arrivals.map((item: any) => typeof item.image === 'string' && item.image.startsWith('storage:') ? item.image.slice('storage:'.length) : '').filter(Boolean);
  const signed = paths.length ? await storage.url(paths) : [];
  const urls = new Map(signed.map(item => [item.path, item.url]));
  return {
    arrivals: config.arrivals.map((item: any) => {
      const path = typeof item.image === 'string' && item.image.startsWith('storage:') ? item.image.slice('storage:'.length) : '';
      return { ...item, image: path ? urls.get(path) || '' : item.image, imageStoragePath: path };
    }),
    categories: config.categories,
  };
}

async function validStoreConfig(body: unknown) {
  if (!body || typeof body !== 'object') return null;
  const value = body as Record<string, unknown>;
  if (!Array.isArray(value.arrivals) || value.arrivals.length !== 4 || !Array.isArray(value.categories) || value.categories.length !== 10) return null;
  const arrivals = value.arrivals.map((entry: unknown) => {
    if (!entry || typeof entry !== 'object') return null;
    const item = entry as Record<string, unknown>;
    const title = typeof item.title === 'string' ? item.title.trim() : '';
    const subtitle = typeof item.subtitle === 'string' ? item.subtitle.trim() : '';
    const image = typeof item.image === 'string' ? item.image.trim() : '';
    const existingPath = typeof item.imageStoragePath === 'string' ? item.imageStoragePath.trim() : '';
    if (!title || !subtitle || !image) return null;
    return { title: title.slice(0, 100), subtitle: subtitle.slice(0, 180), image, existingPath };
  });
  const categories = value.categories.map((item: unknown) => typeof item === 'string' ? item.trim().slice(0, 60) : '');
  if (arrivals.some((item: unknown) => !item) || categories.some((item: string) => !item) || new Set(categories).size !== 10) return null;
  const savedArrivals = [];
  for (const item of arrivals as Array<{title:string;subtitle:string;image:string;existingPath:string}>) {
    let storedImage = '';
    if (item.image.startsWith('data:')) {
      const match = item.image.match(/^data:(image[/](?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
      if (!match || match[2].length > 8 * 1024 * 1024) return null;
      const contentType = match[1];
      const extension = contentType === 'image/jpeg' ? 'jpg' : contentType === 'image/png' ? 'png' : 'webp';
      const path = 'arrivals/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9) + '.' + extension;
      const [uploaded] = await storage.write([{ path, content: match[2], contentType }]);
      if (!uploaded) return null;
      storedImage = 'storage:' + path;
    } else if (item.existingPath.startsWith('arrivals/') && item.image.startsWith('https://')) {
      storedImage = 'storage:' + item.existingPath;
    } else if (item.image.startsWith('https://')) {
      storedImage = item.image;
    } else return null;
    savedArrivals.push({ title: item.title, subtitle: item.subtitle, image: storedImage });
  }
  return { id: 'main', arrivals: savedArrivals, categories };
}

const starterProducts: ProductRecord[] = [
  { id: 'product-1', name: 'The Everyday Puffer', category: 'Tote Bags', price: 48500, color: 'Onyx', tag: 'BESTSELLER', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85', description: 'Your dependable everyday companion. A softly structured puffer tote with room for the essentials and a little more.', available: true },
  { id: 'product-2', name: 'Cloud Nine Shoulder Bag', category: 'Shoulder Bags', price: 42000, color: 'Oat Milk', tag: 'NEW', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85', description: 'A soft, easy-to-style shoulder bag made for days when comfort and understated polish matter equally.', available: true },
  { id: 'product-3', name: 'The City Crossbody', category: 'Crossbody', price: 36500, color: 'Espresso', tag: '', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=900&q=85', description: 'A hands-free favourite with a clean silhouette, ideal for errands, coffee runs and city days.', available: true },
  { id: 'product-4', name: 'Weekender Puffer', category: 'Travel', price: 68000, color: 'Black', tag: 'NEW', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85', description: 'A roomy travel-ready carryall for quick getaways, overnight plans and everything in between.', available: true },
  { id: 'product-5', name: 'Mini Muse', category: 'Mini Bags', price: 29500, color: 'Ivory', tag: '', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=900&q=85', description: 'Small in size, big on personality. The Mini Muse keeps your everyday essentials close at hand.', available: true },
  { id: 'product-6', name: 'The Workday Tote', category: 'Tote Bags', price: 55000, color: 'Stone', tag: '', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85', description: 'A polished, spacious tote designed to move from the workday to whatever comes after.', available: true },
  { id: 'product-7', name: 'After Hours Bag', category: 'Shoulder Bags', price: 39500, color: 'Cocoa', tag: '', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85', description: 'A refined little statement piece for dinner plans, celebrations and evenings out.', available: true },
  { id: 'product-8', name: 'The Daily Sling', category: 'Crossbody', price: 32000, color: 'Black', tag: '', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85', description: 'Lightweight and practical, with an easy silhouette that works for everyday movement.', available: true },
  { id: 'product-9', name: 'Soft Structure Tote', category: 'Tote Bags', price: 51000, color: 'Sand', tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85', description: 'A relaxed tote with enough structure to keep your essentials organised and your look effortless.', available: true },
  { id: 'product-10', name: 'Little Luxe Pouch', category: 'Accessories', price: 18000, color: 'Espresso', tag: '', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=900&q=85', description: 'A compact organiser for the small things you like to keep close, whether inside your bag or on its own.', available: true },
  { id: 'product-11', name: 'The Carryall', category: 'Travel', price: 72000, color: 'Mocha', tag: '', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85', description: 'A generous carryall for longer days, travel plans and packing a little extra without the fuss.', available: true },
  { id: 'product-12', name: 'Everywhere Mini', category: 'Mini Bags', price: 27500, color: 'Cream', tag: '', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85', description: 'A versatile mini bag that brings a neat finishing touch to casual and dressed-up looks.', available: true },
  { id: 'product-13', name: 'The Metro Tote', category: 'Tote Bags', price: 46500, color: 'Charcoal', tag: '', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85', description: 'A city-ready tote with a timeless shape and everyday capacity for your essentials.', available: true },
  { id: 'product-14', name: 'Puffer Tech Sleeve', category: 'Accessories', price: 24000, color: 'Black', tag: 'NEW', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85', description: 'A padded sleeve for keeping your tech protected while staying in step with your everyday style.', available: true },
  { id: 'product-15', name: 'The Weekend Edit', category: 'Travel', price: 62500, color: 'Taupe', tag: '', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85', description: 'A considered travel bag for weekends away, spontaneous plans and easy packing.', available: true },
];

const normalizedEmail = (value: unknown) =>
  typeof value === 'string' ? value.trim().toLowerCase() : '';
const isSuperAdmin = (email: string) => SUPER_ADMIN_EMAILS.includes(email);
const adminKey = (email: string) => 'admin-' + email.replace(/[^a-z0-9]/g, '-');

async function getProducts() {
  let page = await db.list<ProductRecord>(PRODUCT_TABLE, { limit: 100 });
  if (page.items.length === 0) {
    for (const product of starterProducts) {
      await db.tx.add(PRODUCT_TABLE, [product]);
    }
    page = await db.list<ProductRecord>(PRODUCT_TABLE, { limit: 100 });
  }
  const storedPaths = page.items
    .map(item => item.image.startsWith('storage:') ? item.image.slice('storage:'.length) : '')
    .filter(Boolean);
  const signedImages = storedPaths.length ? await storage.url(storedPaths) : [];
  const imageUrls = new Map(signedImages.map(item => [item.path, item.url]));
  return page.items.map(item => {
    const imageStoragePath = item.image.startsWith('storage:') ? item.image.slice('storage:'.length) : '';
    return {
      id: item.id,
      name: item.name,
      category: item.category,
      price: item.price,
      color: item.color,
      tag: item.tag,
      image: imageStoragePath ? imageUrls.get(imageStoragePath) || '' : item.image,
      imageStoragePath,
      description: item.description,
      available: item.available,
    };
  });
}

async function hasAdminAccess(email: string) {
  if (isSuperAdmin(email)) return true;
  const page = await db.list<AdminRecord>(ADMIN_TABLE, { limit: 100 });
  return page.items.some(item => normalizedEmail(item.email) === email);
}

const adminGate = async (ctx: { user?: { email?: string } }) => {
  const email = normalizedEmail(ctx.user?.email);
  if (!email) return error('A verified email address is required.', 403);
  if (!(await hasAdminAccess(email))) return error('Administrator access is required.', 403);
};

const superAdminGate = async (ctx: { user?: { email?: string } }) => {
  const email = normalizedEmail(ctx.user?.email);
  if (!email || !isSuperAdmin(email)) return error('Only the permanent super-admins can manage administrator access.', 403);
};

const validProduct = async (body: unknown): Promise<Omit<ProductRecord, 'id'> | null> => {
  if (!body || typeof body !== 'object') return null;
  const value = body as Record<string, unknown>;
  const name = typeof value.name === 'string' ? value.name.trim() : '';
  const description = typeof value.description === 'string' ? value.description.trim() : '';
  const imageValue = typeof value.image === 'string' ? value.image.trim() : '';
  const existingImagePath = typeof value.imageStoragePath === 'string' ? value.imageStoragePath.trim() : '';
  const price = Number(value.price);
  const category = typeof value.category === 'string' ? value.category.trim() : '';
  if (!name || !description || !imageValue || !Number.isFinite(price) || price <= 0 || !category) return null;

  let image = '';
  if (imageValue.startsWith('data:')) {
    const match = imageValue.match(/^data:(image[/](?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
    if (!match || match[2].length > 8 * 1024 * 1024) return null;
    const contentType = match[1];
    const extension = contentType === 'image/jpeg' ? 'jpg' : contentType === 'image/png' ? 'png' : 'webp';
    const path = 'products/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9) + '.' + extension;
    const [uploaded] = await storage.write([{ path, content: match[2], contentType }]);
    if (!uploaded) return null;
    image = 'storage:' + path;
  } else if (existingImagePath.startsWith('products/') && imageValue.startsWith('https://')) {
    image = 'storage:' + existingImagePath;
  } else if (imageValue.startsWith('https://')) {
    image = imageValue;
  } else {
    return null;
  }

  return {
    name,
    description,
    image,
    price,
    category,
    color: typeof value.color === 'string' ? value.color.trim() : '',
    tag: typeof value.tag === 'string' ? value.tag.trim() : '',
    available: value.available !== false,
  };
};

export const handler = router({
  'GET /api/public/store-config': [
    async () => json(await getStoreConfig()),
  ],
  'GET /api/admin/store-config': [
    requireAuth(),
    adminGate,
    async () => json(await getStoreConfig()),
  ],
  'PUT /api/admin/store-config': [
    requireAuth(),
    adminGate,
    async ctx => {
      const config = await validStoreConfig(ctx.body);
      if (!config) return error('Enter four complete arrival slides, ten unique dropdown names, and valid JPG, PNG or WEBP slide photos under 6 MB.', 400);
      const [updated] = await db.tx.update(STORE_CONFIG_TABLE, [{ id: 'main', record: config, if: { id: 'main' } }], { patch: true });
      if (updated) return json({ saved: true, arrivals: config.arrivals, categories: config.categories });
      const [created] = await db.tx.add(STORE_CONFIG_TABLE, [config]);
      return created ? json({ saved: true, arrivals: config.arrivals, categories: config.categories }) : error('Storefront settings could not be saved.', 500);
    },
  ],
  'GET /api/public/products': [
    async () => json({ products: await getProducts() }),
  ],
  'GET /api/public/products/:id': [
    async ({ params }) => {
      const products = await getProducts();
      const product = products.find(item => item.id === params.id);
      return product ? json({ product }) : error('Product not found.', 404);
    },
  ],
  'GET /api/admin/session': [
    requireAuth(),
    async ctx => {
      const email = normalizedEmail(ctx.user?.email);
      if (!email) return json({ authorized: false, isSuperAdmin: false }, 200);
      const authorized = await hasAdminAccess(email);
      return json({ email, authorized, isSuperAdmin: isSuperAdmin(email) });
    },
  ],
  'GET /api/admin/products': [
    requireAuth(),
    adminGate,
    async () => json({ products: await getProducts() }),
  ],
  'POST /api/admin/products': [
    requireAuth(),
    adminGate,
    async ctx => {
      const product = await validProduct(ctx.body);
      if (!product) return error('Enter valid product details and upload a JPG, PNG or WEBP product photo.', 400);
      const id = 'product-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
      const [created] = await db.tx.add(PRODUCT_TABLE, [{ id, ...product }]);
      return created ? json({ product: { id, ...product } }, 201) : error('Could not create product.', 500);
    },
  ],
  'PUT /api/admin/products/:id': [
    requireAuth(),
    adminGate,
    async ctx => {
      const product = await validProduct(ctx.body);
      if (!product) return error('Enter valid product details and upload a JPG, PNG or WEBP product photo.', 400);
      const [updated] = await db.tx.update(PRODUCT_TABLE, [{
        id: ctx.params.id,
        record: { id: ctx.params.id, ...product },
        if: { id: ctx.params.id },
      }], { patch: true });
      return updated ? json({ product: { id: ctx.params.id, ...product } }) : error('Product not found.', 404);
    },
  ],
  'DELETE /api/admin/products/:id': [
    requireAuth(),
    adminGate,
    async ({ params }) => {
      const [deleted] = await db.delete(PRODUCT_TABLE, [params.id]);
      return deleted ? json({ deleted: true }) : error('Product could not be removed.', 404);
    },
  ],
  'GET /api/admin/access': [
    requireAuth(),
    superAdminGate,
    async () => {
      const page = await db.list<AdminRecord>(ADMIN_TABLE, { limit: 100 });
      const additional = page.items.map(item => ({ email: normalizedEmail(item.email), isSuperAdmin: false }));
      const permanent = SUPER_ADMIN_EMAILS.map(email => ({ email, isSuperAdmin: true }));
      return json({ admins: [...permanent, ...additional.filter(item => item.email && !isSuperAdmin(item.email))] });
    },
  ],
  'POST /api/admin/access': [
    requireAuth(),
    superAdminGate,
    async ctx => {
      const email = normalizedEmail((ctx.body as { email?: unknown })?.email);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error('Enter a valid email address.', 400);
      if (isSuperAdmin(email)) return error('This email is already a permanent super-admin.', 409);
      if (await hasAdminAccess(email)) return error('This email already has administrator access.', 409);
      const id = adminKey(email);
      const [created] = await db.tx.add(ADMIN_TABLE, [{ id, email }]);
      return created ? json({ added: true, email }, 201) : error('This email already has access.', 409);
    },
  ],
  'POST /api/admin/access/remove': [
    requireAuth(),
    superAdminGate,
    async ctx => {
      const email = normalizedEmail((ctx.body as { email?: unknown })?.email);
      if (!email || isSuperAdmin(email)) return error('Permanent super-admin access cannot be removed.', 400);
      const [removed] = await db.delete(ADMIN_TABLE, [adminKey(email)]);
      return removed ? json({ removed: true, email }) : error('Administrator access was not found.', 404);
    },
  ],
});