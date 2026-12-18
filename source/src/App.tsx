import { useEffect, useMemo, useState } from 'react';
import { api, auth } from '@appdeploy/client';
import {
  Search, ShoppingBag, Menu, X, ChevronDown, ArrowUpRight, Plus, Minus,
  ArrowRight, ArrowLeft, ShieldCheck, Package, Users, LogOut, Pencil,
  Trash2, Save, ChevronLeft, LockKeyhole, CircleCheck, AlertCircle,
} from 'lucide-react';
import './admin.css';

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  color: string;
  tag: string;
  image: string;
  imageStoragePath?: string;
  description: string;
  available: boolean;
};
type CartItem = Product & { qty: number };
type ProductDraft = Omit<Product, 'id'>;
type AdminSession = { email: string; authorized: boolean; isSuperAdmin: boolean };
type AdminEntry = { email: string; isSuperAdmin: boolean };

const initialProducts: Product[] = [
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

const arrivals = [
  { title: 'The Everyday Puffer', subtitle: 'Your new everyday essential', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1500&q=90' },
  { title: 'Cloud Nine', subtitle: 'A softer way to carry it all', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1500&q=90' },
  { title: 'The Weekender', subtitle: 'Made for the little getaways', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1500&q=90' },
  { title: 'Mini Muse', subtitle: 'Small bag. Main character energy.', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=1500&q=90' },
];

const defaultCategories = ['All Bags', 'Water Resistant', 'Fits Laptop/Tablets', 'Stylish for Occasion', 'Unisex', 'Tote Bags', 'Shoulder Bags', 'Crossbody', 'Mini Bags', 'Travel'];

type StoreConfig = { arrivals: { title: string; subtitle: string; image: string; imageStoragePath?: string }[]; categories: string[] };

const emptyDraft: ProductDraft = {
  name: '', category: 'Tote Bags', price: 0, color: '', tag: '',
  image: '', imageStoragePath: '', description: '', available: true,
};
const money = (n: number) => '₦' + Number(n || 0).toLocaleString('en-NG');

function App() {
  const [slide, setSlide] = useState(0);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [storeConfig, setStoreConfig] = useState<StoreConfig>({ arrivals, categories: defaultCategories });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [filter, setFilter] = useState('All Bags');
  const [toast, setToast] = useState('');
  const [route, setRoute] = useState(window.location.hash || '#/');
  const [detailQty, setDetailQty] = useState(1);

  useEffect(() => {
    const syncRoute = () => setRoute(window.location.hash || '#/');
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  useEffect(() => {
    api.get('/api/public/store-config').then(({ data }) => {
      if (Array.isArray(data.arrivals) && data.arrivals.length === 4 && Array.isArray(data.categories)) {
        setStoreConfig({ arrivals: data.arrivals, categories: data.categories });
      }
    }).catch(() => undefined);
    api.get('/api/public/products')
      .then(({ data }) => {
        if (Array.isArray(data.products) && data.products.length) {
          setProducts(data.products);
        }
      })
      .catch(() => {
        // Keep the original catalogue visible if the product service is temporarily unavailable.
      });
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlide(current => (current + 1) % storeConfig.arrivals.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [storeConfig.arrivals.length]);

  useEffect(() => {
    setDetailQty(1);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [route]);

  const filtered = useMemo(() => products.filter(p => {
    const selectedFilter = defaultCategories[storeConfig.categories.indexOf(filter)] || filter;
    const category =
      selectedFilter === 'All Bags' ||
      selectedFilter === 'Water Resistant' ||
      (selectedFilter === 'Fits Laptop/Tablets'
        ? ['The Everyday Puffer', 'The Workday Tote', 'The Carryall', 'The Metro Tote'].includes(p.name)
        : selectedFilter === 'Stylish for Occasion'
          ? ['Shoulder Bags', 'Mini Bags'].includes(p.category)
          : selectedFilter === 'Unisex'
            ? ['Tote Bags', 'Crossbody', 'Travel'].includes(p.category)
            : p.category === selectedFilter);
    return category && p.available !== false && p.name.toLowerCase().includes(query.toLowerCase());
  }), [filter, query, products, storeConfig.categories]);

  const navigate = (path: string) => {
    if (window.location.hash === path) setRoute(path);
    else window.location.hash = path;
    setMenuOpen(false);
  };

  const add = (product: Product, quantity = 1) => {
    setCart(current => {
      const existing = current.find(item => item.id === product.id);
      return existing
        ? current.map(item => item.id === product.id ? { ...item, qty: item.qty + quantity } : item)
        : [...current, { ...product, qty: quantity }];
    });
    setToast(product.name + ' added to your bag');
    window.setTimeout(() => setToast(''), 2200);
  };

  const qty = (id: string, delta: number) => {
    setCart(current => current.map(item => item.id === id ? { ...item, qty: item.qty + delta } : item).filter(item => item.qty > 0));
  };

  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const choose = (value: string) => {
    setFilter(value);
    setMenuOpen(false);
    navigate('#/');
    window.setTimeout(() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }), 80);
  };

  const productRoute = route.match(/^#\/product\/([^/]+)$/);
  const selectedProduct = productRoute
    ? products.find(product => product.id === decodeURIComponent(productRoute[1]))
    : undefined;
  const isAdminRoute = route === '#/admin';

  return (
    <div className="site">
      <div className="announcement">
        COMPLIMENTARY DELIVERY ON ORDERS OVER ₦100,000 <span>✦</span> MADE FOR EVERY SIDE OF YOU
      </div>
      <header className="nav">
        <button className="mobile icon" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
          {menuOpen ? <X /> : <Menu />}
        </button>
        <a className="logo" href="#/">PUFFIT LUXE<span>PLX</span></a>
        <nav className={menuOpen ? 'links open' : 'links'}>
          <div className="dropdown">
            <button className="navlink" onClick={() => setMenuOpen(!menuOpen)}>Bags <ChevronDown size={13} /></button>
            <div className="dropmenu">
              {storeConfig.categories.map(item => (
                <button key={item} onClick={() => choose(item)}>{item}</button>
              ))}
            </div>
          </div>
          <button className="navlink" onClick={() => choose('Accessories')}>Accessories</button>
          <button className="navlink" onClick={() => { setAboutOpen(true); setMenuOpen(false); }}>About</button>
        </nav>
        <div className="actions">
          {!isAdminRoute && (
            <button className="searchbtn" onClick={() => setSearchOpen(!searchOpen)}>
              <Search size={17} /><span>Search</span>
            </button>
          )}
          <button className="icon bagicon" onClick={() => setCartOpen(true)} aria-label="Shopping bag">
            <ShoppingBag size={20} /><b>{count}</b>
          </button>
        </div>
      </header>

      {searchOpen && !isAdminRoute && (
        <div className="searchbar">
          <Search size={18} />
          <input autoFocus placeholder="Search bags, styles and more..." value={query} onChange={event => {
            setQuery(event.target.value);
            document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
          }} />
          <button onClick={() => { setQuery(''); setSearchOpen(false); }}><X /></button>
        </div>
      )}

      {isAdminRoute ? (
        <AdminControlRoom onStore={() => navigate('#/')} />
      ) : selectedProduct ? (
        <ProductDetail product={selectedProduct} quantity={detailQty} setQuantity={setDetailQty} onAdd={() => add(selectedProduct, detailQty)} onBack={() => navigate('#/')} />
      ) : (
        <main id="top">
          <section className="hero">
            <img src="/resources/puffit-luxe-banner.jpeg" alt="Puffit Luxe — Bags for every side of you" />
          </section>
          <section className="arrivals">
            <div className="kicker">JUST LANDED <span>✳</span> THE LATEST FROM PUFFIT LUXE</div>
            <div className="arrival-heading">
              <div><p className="eyebrow">A FRESH PERSPECTIVE</p><h1>New <em>arrivals.</em></h1></div>
              <p className="intro">New moods, new movement, same effortless carry. Meet the pieces making their way into your everyday.</p>
            </div>
            <div className="feature">
              <div className="feature-img">
                <img src={storeConfig.arrivals[slide].image} alt={storeConfig.arrivals[slide].title} />
                <span>0{slide + 1} <i>/ 04</i></span>
              </div>
              <div className="feature-copy">
                <p className="eyebrow">THE NEW EDIT</p>
                <h2>{storeConfig.arrivals[slide].title}</h2>
                <p>{storeConfig.arrivals[slide].subtitle}</p>
                <button className="textlink" onClick={() => choose('All Bags')}>DISCOVER THE EDIT <ArrowUpRight size={16} /></button>
                <div className="controls">
                  <span>0{slide + 1} <i>— 04</i></span>
                  <div>
                    <button onClick={() => setSlide(current => (current + arrivals.length - 1) % arrivals.length)} aria-label="Previous"><ArrowLeft size={17} /></button>
                    <button onClick={() => setSlide(current => (current + 1) % arrivals.length)} aria-label="Next"><ArrowRight size={17} /></button>
                  </div>
                </div>
              </div>
            </div>
            <div className="dots">
              {storeConfig.arrivals.map((arrival, index) => <button key={arrival.title} className={slide === index ? 'active' : ''} onClick={() => setSlide(index)} aria-label={'Show ' + arrival.title} />)}
            </div>
          </section>

          <section className="collection" id="collection">
            <div className="collection-heading">
              <div><p className="eyebrow">THE PUFFIT LUXE COLLECTION</p><h2>Find your <em>everyday.</em></h2></div>
              <p>Thoughtfully designed to move with you — wherever the day takes you.</p>
            </div>
            <div className="toolbar">
              <span>{filter.toUpperCase()} <small>({filtered.length} PIECES)</small></span>
              <div>
                {['All Bags', 'Tote Bags', 'Shoulder Bags', 'Crossbody', 'Mini Bags', 'Travel', 'Accessories'].map(item => (
                  <button key={item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)}>{item}</button>
                ))}
              </div>
            </div>
            {filtered.length ? (
              <div className="grid">
                {filtered.map(product => (
                  <article
                    className="product product-clickable"
                    key={product.id}
                    role="link"
                    tabIndex={0}
                    aria-label={'View ' + product.name}
                    onClick={() => navigate('#/product/' + encodeURIComponent(product.id))}
                    onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); navigate('#/product/' + encodeURIComponent(product.id)); } }}
                  >
                    <div className="product-img">
                      <img src={product.image} alt={product.name} loading="lazy" />
                      {product.tag && <span className="tag">{product.tag}</span>}
                      <button className="quick" onClick={event => { event.stopPropagation(); add(product); }} aria-label={'Add ' + product.name + ' to bag'}><Plus /></button>
                    </div>
                    <div className="meta">
                      <div><h3>{product.name}</h3><p>{product.color} <i>·</i> {product.category}</p></div>
                      <strong>{money(product.price)}</strong>
                    </div>
                  </article>
                ))}
              </div>
            ) : <div className="empty">No pieces found. Try another search.</div>}
          </section>

          <section className="brandnote">
            <div className="monogram">PL<span>✳</span>X</div>
            <div><p className="eyebrow">CARRY YOUR OWN KIND OF LUXE</p><h2>Made to move.<br /><em>Made to be you.</em></h2></div>
            <p className="brandtext">From the everyday rush to the unplanned escape, Puffit Luxe brings together thoughtful function and a little extra feeling. Your bag, your pace, your side of the story.</p>
          </section>
        </main>
      )}

      {!isAdminRoute && (
        <footer>
          <div className="footergrid">
            <div><a className="logo footlogo" href="#/">PUFFIT LUXE<span>PLX</span></a><p>Bags for every side of you.</p></div>
            <div><b>EXPLORE</b><a href="#/">Shop all bags</a><a href="#/">New arrivals</a><button onClick={() => setAboutOpen(true)}>Our story</button></div>
            <div><b>THE DETAILS</b><a href="#/">Care guide</a><a href="#/">Delivery & returns</a><a href="#/">Contact</a></div>
            <div><b>STAY IN THE LOOP</b><p>Good things, thoughtfully carried.</p><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={13} /></a><button className="admin-footer-link" onClick={() => navigate('#/admin')}>Admin Control Room</button></div>
          </div>
          <div className="footbottom"><span>© 2026 PUFFIT LUXE. ALL RIGHTS RESERVED.</span><span>THOUGHTFULLY MADE FOR EVERY SIDE OF YOU.</span></div>
        </footer>
      )}

      {cartOpen && (
        <div className="overlay" onClick={() => setCartOpen(false)}>
          <aside className="drawer" onClick={event => event.stopPropagation()}>
            <div className="drawerhead"><div><p className="eyebrow">YOUR SELECTION</p><h2>Your bag <small>({count})</small></h2></div><button className="icon" onClick={() => setCartOpen(false)}><X /></button></div>
            {cart.length ? (
              <>
                <div className="cartitems">
                  {cart.map(item => (
                    <div className="cartitem" key={item.id}>
                      <img src={item.image} alt={item.name} />
                      <div><h3>{item.name}</h3><p>{item.color}</p><strong>{money(item.price)}</strong><div className="quantity"><button onClick={() => qty(item.id, -1)}><Minus size={13} /></button><span>{item.qty}</span><button onClick={() => qty(item.id, 1)}><Plus size={13} /></button></div></div>
                      <button className="remove" onClick={() => setCart(current => current.filter(entry => entry.id !== item.id))}>Remove</button>
                    </div>
                  ))}
                </div>
                <div className="summary"><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><p>Delivery calculated at checkout.</p><button onClick={() => setToast('Online checkout will be available soon.')}>CONTINUE TO CHECKOUT <ArrowRight size={16} /></button></div>
              </>
            ) : <div className="emptycart"><ShoppingBag size={32} /><h3>Your bag is taking a little breather.</h3><p>Find something lovely to carry.</p><button onClick={() => setCartOpen(false)}>EXPLORE THE COLLECTION</button></div>}
          </aside>
        </div>
      )}

      {aboutOpen && (
        <div className="overlay" onClick={() => setAboutOpen(false)}>
          <section className="about" onClick={event => event.stopPropagation()}>
            <button className="icon close" onClick={() => setAboutOpen(false)}><X /></button>
            <p className="eyebrow">A NOTE FROM PUFFIT LUXE</p>
            <h2>More than a bag.<br /><em>A little piece of you.</em></h2>
            <p>PUFFIT LUXE is for every version of you — the early starter, the always-on-the-go, the spontaneous explorer and the one who simply loves a beautiful everyday essential.</p>
            <p>We believe a great bag should feel as good as it looks: considered in its details, effortless in its function and unmistakably yours.</p>
            <b>BAGS FOR EVERY SIDE OF YOU. ✳</b>
          </section>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function ProductDetail({ product, quantity, setQuantity, onAdd, onBack }: {
  product: Product; quantity: number; setQuantity: (value: number) => void; onAdd: () => void; onBack: () => void;
}) {
  return (
    <main className="detail-page">
      <button className="detail-back" onClick={onBack}><ChevronLeft size={16} /> BACK TO COLLECTION</button>
      <section className="detail-card">
        <div className="detail-image-wrap"><img src={product.image} alt={product.name} /><span>{product.tag || 'PUFFIT LUXE'}</span></div>
        <div className="detail-copy">
          <p className="eyebrow">{product.category.toUpperCase()} · {product.color.toUpperCase()}</p>
          <h1>{product.name}</h1>
          <strong className="detail-price">{money(product.price)}</strong>
          <p className="detail-description">{product.description || 'A considered everyday piece, designed to move with you.'}</p>
          <div className="detail-stock"><CircleCheck size={15} /> {product.available ? 'Available to order' : 'Currently unavailable'}</div>
          <div className="detail-quantity"><span>QUANTITY</span><div><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity"><Minus size={14} /></button><b>{quantity}</b><button onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity"><Plus size={14} /></button></div></div>
          <button className="detail-add" disabled={!product.available} onClick={onAdd}>ADD TO BAG <ShoppingBag size={17} /></button>
          <p className="detail-note">A little more room for everything that makes the day yours.</p>
        </div>
      </section>
    </main>
  );
}

function AdminControlRoom({ onStore }: { onStore: () => void }) {
  const [user, setUser] = useState<{ email?: string } | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [session, setSession] = useState<AdminSession | null>(null);
  const [accessError, setAccessError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [items, setItems] = useState<Product[]>([]);
  const [admins, setAdmins] = useState<AdminEntry[]>([]);
  const [tab, setTab] = useState<'products' | 'storefront' | 'access'>('products');
  const [storeConfig, setStoreConfig] = useState<StoreConfig>({ arrivals, categories: defaultCategories });
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newAdminEmail, setNewAdminEmail] = useState('');

  const loadStoreConfig = async () => {
    const { data } = await api.get('/api/admin/store-config');
    setStoreConfig({ arrivals: data.arrivals || arrivals, categories: data.categories || defaultCategories });
  };
  const loadProducts = async () => {
    const { data } = await api.get('/api/admin/products');
    setItems(data.products || []);
  };
  const loadAdmins = async () => {
    const { data } = await api.get('/api/admin/access');
    setAdmins(data.admins || []);
  };

  useEffect(() => {
    let active = true;
    auth.getUser()
      .then(current => { if (active) setUser(current); })
      .catch(() => { if (active) setAccessError('We could not restore your sign-in. Please try again.'); })
      .finally(() => { if (active) setAuthLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setBusy(true);
    api.get('/api/admin/session')
      .then(async ({ data }) => {
        if (!active) return;
        setSession(data);
        if (data.authorized) {
          await loadProducts();
          await loadStoreConfig();
          if (data.isSuperAdmin) await loadAdmins();
        } else {
          setAccessError('This email does not have permission to enter the Control Room.');
        }
      })
      .catch(() => { if (active) setAccessError('This account does not have admin access.'); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [user]);

  const signIn = async () => {
    setAccessError('');
    try { await auth.signInWithRedirect(); }
    catch { setAccessError('Sign-in could not start. Check browser storage and try again.'); }
  };
  const signOut = async () => {
    await auth.signOut();
    setUser(null);
    setSession(null);
    setAccessError('');
  };
  const updateDraft = (key: keyof ProductDraft, value: string | number | boolean) => {
    setDraft(current => ({ ...current, [key]: value }));
  };
  const handleImageSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setNotice('Please choose a JPG, PNG or WEBP image.');
      event.target.value = '';
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setNotice('Please choose an image smaller than 6 MB.');
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft(current => ({ ...current, image: reader.result as string, imageStoragePath: '' }));
        setNotice('Photo selected. Save the product to upload it.');
      }
    };
    reader.onerror = () => setNotice('The selected photo could not be read. Please try another image.');
    reader.readAsDataURL(file);
  };
  const editProduct = (product: Product) => {
    setEditingId(product.id);
    setDraft({
      name: product.name, category: product.category, price: product.price,
      color: product.color, tag: product.tag, image: product.image,
      imageStoragePath: product.imageStoragePath || '',
      description: product.description, available: product.available,
    });
    setTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const resetForm = () => { setEditingId(null); setDraft(emptyDraft); };
  const saveProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice('');
    if (!draft.name.trim() || !draft.description.trim() || draft.price <= 0 || !draft.image.trim()) {
      setNotice('Please enter a name, description, valid price and choose a product photo.');
      return;
    }
    setBusy(true);
    try {
      if (editingId) await api.put('/api/admin/products/' + encodeURIComponent(editingId), draft);
      else await api.post('/api/admin/products', draft);
      await loadProducts();
      resetForm();
      setNotice(editingId ? 'Product updated successfully.' : 'Product added successfully.');
    } catch {
      setNotice('The product could not be saved. Please check the details and try again.');
    } finally { setBusy(false); }
  };
  const deleteProduct = async (product: Product) => {
    if (!window.confirm('Remove ' + product.name + ' from the shop?')) return;
    setBusy(true);
    try {
      await api.delete('/api/admin/products/' + encodeURIComponent(product.id));
      await loadProducts();
      if (editingId === product.id) resetForm();
      setNotice('Product removed from the shop.');
    } catch { setNotice('The product could not be removed. Please try again.'); }
    finally { setBusy(false); }
  };
  const updateArrival = (index: number, key: 'title' | 'subtitle', value: string) => {
    setStoreConfig(current => ({ ...current, arrivals: current.arrivals.map((item, i) => i === index ? { ...item, [key]: value } : item) }));
  };
  const handleArrivalImageSelection = (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setNotice('Please choose a JPG, PNG or WEBP image.');
      event.target.value = '';
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setNotice('Please choose an image smaller than 6 MB.');
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setStoreConfig(current => ({ ...current, arrivals: current.arrivals.map((item, i) => i === index ? { ...item, image: reader.result as string, imageStoragePath: '' } : item) }));
        setNotice('Slide photo selected. Save storefront changes to upload it.');
      }
    };
    reader.onerror = () => setNotice('The selected slide photo could not be read. Please try another image.');
    reader.readAsDataURL(file);
    event.target.value = '';
  };
  const updateCategory = (index: number, value: string) => {
    setStoreConfig(current => ({ ...current, categories: current.categories.map((item, i) => i === index ? value : item) }));
  };
  const saveStoreConfig = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    try {
      await api.put('/api/admin/store-config', storeConfig);
      setNotice('New Arrivals slider and dropdown names saved successfully.');
    } catch {
      setNotice('Could not save. Check that all four slides have a photo and title, all ten dropdown names are unique, and each photo is a valid JPG, PNG or WEBP under 6 MB.');
    } finally { setBusy(false); }
  };
  const addAdmin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice('');
    try {
      await api.post('/api/admin/access', { email: newAdminEmail.trim().toLowerCase() });
      setNewAdminEmail('');
      await loadAdmins();
      setNotice('Admin access added. They can sign in using that email address.');
    } catch { setNotice('That email could not be added. It may already have access or may be invalid.'); }
  };
  const removeAdmin = async (email: string) => {
    if (!window.confirm('Remove admin access for ' + email + '?')) return;
    try {
      await api.post('/api/admin/access/remove', { email });
      await loadAdmins();
      setNotice('Admin access removed.');
    } catch { setNotice('Admin access could not be removed.'); }
  };

  if (authLoading) return <main className="admin-shell"><div className="admin-loading">Opening secure Control Room…</div></main>;

  if (!user) return (
    <main className="admin-shell">
      <div className="admin-login">
        <div className="admin-mark"><LockKeyhole size={22} /></div>
        <p className="eyebrow">PUFFIT LUXE · PRIVATE ACCESS</p>
        <h1>Admin <em>Control Room.</em></h1>
        <p>Sign in with an authorised email address to manage products and store access.</p>
        {accessError && <div className="admin-alert"><AlertCircle size={16} />{accessError}</div>}
        <button className="admin-primary" onClick={signIn}>SIGN IN SECURELY <ArrowRight size={16} /></button>
        <button className="admin-back-link" onClick={onStore}>Return to the store</button>
      </div>
    </main>
  );

  if (accessError || (session && !session.authorized)) return (
    <main className="admin-shell">
      <div className="admin-login">
        <div className="admin-mark"><ShieldCheck size={22} /></div>
        <p className="eyebrow">ACCESS RESTRICTED</p>
        <h1>This room is <em>private.</em></h1>
        <p>{accessError || 'This email has not been granted administrator access.'}</p>
        <div className="admin-account">Signed in as <strong>{user.email}</strong></div>
        <button className="admin-primary" onClick={signOut}>SIGN OUT <LogOut size={16} /></button>
        <button className="admin-back-link" onClick={onStore}>Return to the store</button>
      </div>
    </main>
  );

  return (
    <main className="admin-shell">
      <div className="admin-topline">
        <div><p className="eyebrow">PUFFIT LUXE · PRIVATE AREA</p><h1>Control <em>Room.</em></h1><p className="admin-subtitle">Manage your catalogue and who can access the store dashboard.</p></div>
        <div className="admin-top-actions"><span className="admin-user"><ShieldCheck size={15} /> {user.email}</span><button onClick={signOut}><LogOut size={15} /> Sign out</button></div>
      </div>
      <div className="admin-tabs">
        <button className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}><Package size={16} /> Products</button>
        <button className={tab === 'storefront' ? 'active' : ''} onClick={() => setTab('storefront')}><Pencil size={16} /> Storefront</button>
        {session?.isSuperAdmin && <button className={tab === 'access' ? 'active' : ''} onClick={() => setTab('access')}><Users size={16} /> Admin access</button>}
      </div>
      {notice && <div className="admin-notice"><CircleCheck size={16} />{notice}</div>}
      {busy && <div className="admin-progress">Updating securely…</div>}

      {tab === 'products' && (
        <div className="admin-content-grid">
          <section className="admin-panel admin-form-panel">
            <div className="admin-panel-heading"><div><p className="eyebrow">{editingId ? 'EDIT LISTING' : 'NEW LISTING'}</p><h2>{editingId ? 'Update product' : 'Add a product'}</h2></div>{editingId && <button className="admin-cancel" onClick={resetForm}>Cancel edit</button>}</div>
            <form onSubmit={saveProduct} className="admin-product-form">
              <label>Product name<input value={draft.name} onChange={event => updateDraft('name', event.target.value)} required placeholder="e.g. The Weekend Tote" /></label>
              <div className="admin-form-row">
                <label>Price (₦)<input type="number" min="1" value={draft.price || ''} onChange={event => updateDraft('price', Number(event.target.value))} required /></label>
                <label>Category<select value={draft.category} onChange={event => updateDraft('category', event.target.value)}>{['Tote Bags', 'Shoulder Bags', 'Crossbody', 'Mini Bags', 'Travel', 'Accessories'].map(category => <option key={category}>{category}</option>)}</select></label>
              </div>
              <div className="admin-form-row">
                <label>Colour<input value={draft.color} onChange={event => updateDraft('color', event.target.value)} placeholder="e.g. Cocoa" /></label>
                <label>Badge / tag<input value={draft.tag} onChange={event => updateDraft('tag', event.target.value)} placeholder="NEW, BESTSELLER…" /></label>
              </div>
              <div className="admin-image-field">
                <span className="admin-image-label">Product photo</span>
                <label className="admin-upload-button">
                  <Plus size={15} /> {draft.image ? 'CHANGE PHOTO' : 'UPLOAD PHOTO'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageSelection} />
                </label>
                {draft.image && <div className="admin-image-preview"><img src={draft.image} alt="Selected product preview" /><span>Photo ready to upload</span></div>}
                <small>Choose a photo from your device or use your phone camera. JPG, PNG or WEBP · Max 6 MB.</small>
              </div>
              <label>Description<textarea rows={4} value={draft.description} onChange={event => updateDraft('description', event.target.value)} required placeholder="Describe the product…" /></label>
              <label className="admin-availability"><input type="checkbox" checked={draft.available} onChange={event => updateDraft('available', event.target.checked)} /> Available for customers</label>
              <button className="admin-primary" type="submit" disabled={busy}><Save size={16} /> {editingId ? 'SAVE CHANGES' : 'ADD PRODUCT'}</button>
            </form>
          </section>
          <section className="admin-panel admin-list-panel">
            <div className="admin-panel-heading"><div><p className="eyebrow">YOUR CATALOGUE</p><h2>Products <small>{items.length}</small></h2></div></div>
            <div className="admin-product-list">
              {items.map(product => (
                <article className="admin-product-row" key={product.id}>
                  <img src={product.image} alt="" />
                  <div className="admin-product-info"><strong>{product.name}</strong><span>{money(product.price)} · {product.category}</span><small className={product.available ? 'available' : 'unavailable'}>{product.available ? 'Available' : 'Hidden from store'}</small></div>
                  <div className="admin-row-actions"><button onClick={() => editProduct(product)} aria-label={'Edit ' + product.name}><Pencil size={15} /></button><button onClick={() => deleteProduct(product)} aria-label={'Delete ' + product.name}><Trash2 size={15} /></button></div>
                </article>
              ))}
              {!items.length && <p className="admin-empty">No products yet. Add your first product using the form.</p>}
            </div>
          </section>
        </div>
      )}

      {tab === 'storefront' && (
        <section className="admin-panel admin-storefront-panel">
          <div className="admin-panel-heading"><div><p className="eyebrow">STOREFRONT CONTENT</p><h2>Edit New Arrivals & dropdowns</h2></div></div>
          <p className="admin-access-intro">Update the four slides shown in the New Arrivals feature and rename the ten options in the Bags dropdown. Upload slide photos directly from your device.</p>
          <form className="admin-product-form" onSubmit={saveStoreConfig}>
            <h3 className="admin-settings-heading">NEW ARRIVALS · FOUR SLIDES</h3>
            {storeConfig.arrivals.map((item, index) => (
              <div className="admin-slide-editor" key={index}>
                <p className="eyebrow">SLIDE 0{index + 1}</p>
                <label>Slide title<input value={item.title} onChange={event => updateArrival(index, 'title', event.target.value)} required /></label>
                <label>Slide subtitle<input value={item.subtitle} onChange={event => updateArrival(index, 'subtitle', event.target.value)} required /></label>
                <div className="admin-image-field">
                  <span className="admin-image-label">Slide photo</span>
                  <label className="admin-upload-button"><Plus size={15} /> {item.image ? 'CHANGE PHOTO' : 'UPLOAD PHOTO'}
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => handleArrivalImageSelection(index, event)} />
                  </label>
                  {item.image && <div className="admin-image-preview"><img src={item.image} alt={'Preview slide ' + (index + 1)} /><span>Slide preview</span></div>}
                  <small>Choose a photo from your computer or phone. JPG, PNG or WEBP · Max 6 MB.</small>
                </div>
              </div>
            ))}
            <h3 className="admin-settings-heading">BAGS DROPDOWN · TEN OPTIONS</h3>
            <div className="admin-category-editor">
              {storeConfig.categories.map((category, index) => (
                <label key={index}>Option {index + 1}<input value={category} onChange={event => updateCategory(index, event.target.value)} required /></label>
              ))}
            </div>
            <button className="admin-primary" type="submit" disabled={busy}><Save size={16} /> SAVE STOREFRONT CHANGES</button>
          </form>
        </section>
      )}
      {tab === 'access' && session?.isSuperAdmin && (
        <section className="admin-panel admin-access-panel">
          <div className="admin-panel-heading"><div><p className="eyebrow">OWNER PERMISSIONS</p><h2>Who can enter the Control Room?</h2></div></div>
          <p className="admin-access-intro">Only the two permanent super-admins can change this list. Other administrators can manage products, but cannot grant or remove administrator access.</p>
          <form className="admin-add-access" onSubmit={addAdmin}><label htmlFor="new-admin-email">Add an administrator by email</label><div><input id="new-admin-email" type="email" value={newAdminEmail} onChange={event => setNewAdminEmail(event.target.value)} placeholder="name@example.com" required /><button className="admin-primary" type="submit">ADD EMAIL <Plus size={15} /></button></div></form>
          <div className="admin-access-list">
            {admins.map(admin => <div className="admin-access-row" key={admin.email}><div><strong>{admin.email}</strong><span>{admin.isSuperAdmin ? 'Permanent super-admin' : 'Product administrator'}</span></div>{!admin.isSuperAdmin && <button onClick={() => removeAdmin(admin.email)}><Trash2 size={14} /> Remove access</button>}</div>)}
          </div>
          <p className="admin-access-footnote">New administrators must sign in using the exact email address added here. They do not receive permission to manage this access list.</p>
        </section>
      )}
      <div className="admin-bottom"><button className="admin-back-link" onClick={onStore}><ChevronLeft size={15} /> Back to storefront</button><span>SECURE PUFFIT LUXE ADMINISTRATION</span></div>
    </main>
  );
}

export default App;