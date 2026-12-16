import { useMemo, useState } from 'react';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
  Plus,
  Minus,
  ArrowRight,
} from 'lucide-react';

const products = [
  [
    'The Everyday Puffer',
    'Tote Bags',
    48500,
    'Onyx',
    'BESTSELLER',
    'photo-1584917865442-de89df76afd3',
  ],
  [
    'Cloud Nine Shoulder Bag',
    'Shoulder Bags',
    42000,
    'Oat Milk',
    'NEW',
    'photo-1590874103328-eac38a683ce7',
  ],
  [
    'The City Crossbody',
    'Crossbody',
    36500,
    'Espresso',
    '',
    'photo-1591561954557-26941169b49e',
  ],
  [
    'Weekender Puffer',
    'Travel',
    68000,
    'Black',
    'NEW',
    'photo-1553062407-98eeb64c6a62',
  ],
  [
    'Mini Muse',
    'Mini Bags',
    29500,
    'Ivory',
    '',
    'photo-1591561954557-26941169b49e',
  ],
  [
    'The Workday Tote',
    'Tote Bags',
    55000,
    'Stone',
    '',
    'photo-1548036328-c9fa89d128fa',
  ],
  [
    'After Hours Bag',
    'Shoulder Bags',
    39500,
    'Cocoa',
    '',
    'photo-1584917865442-de89df76afd3',
  ],
  [
    'The Daily Sling',
    'Crossbody',
    32000,
    'Black',
    '',
    'photo-1590874103328-eac38a683ce7',
  ],
  [
    'Soft Structure Tote',
    'Tote Bags',
    51000,
    'Sand',
    'POPULAR',
    'photo-1548036328-c9fa89d128fa',
  ],
  [
    'Little Luxe Pouch',
    'Accessories',
    18000,
    'Espresso',
    '',
    'photo-1591561954557-26941169b49e',
  ],
  [
    'The Carryall',
    'Travel',
    72000,
    'Mocha',
    '',
    'photo-1553062407-98eeb64c6a62',
  ],
  [
    'Everywhere Mini',
    'Mini Bags',
    27500,
    'Cream',
    '',
    'photo-1590874103328-eac38a683ce7',
  ],
  [
    'The Metro Tote',
    'Tote Bags',
    46500,
    'Charcoal',
    '',
    'photo-1584917865442-de89df76afd3',
  ],
  [
    'Puffer Tech Sleeve',
    'Accessories',
    24000,
    'Black',
    'NEW',
    'photo-1548036328-c9fa89d128fa',
  ],
  [
    'The Weekend Edit',
    'Travel',
    62500,
    'Taupe',
    '',
    'photo-1553062407-98eeb64c6a62',
  ],
].map((p, i) => ({
  id: i + 1,
  name: p[0],
  category: p[1],
  price: p[2],
  color: p[3],
  tag: p[4],
  image:
    'https://images.unsplash.com/' + p[5] + '?auto=format&fit=crop&w=900&q=85',
}));

const arrivals = [
  [
    'The Everyday Puffer',
    'Your new everyday essential',
    'photo-1584917865442-de89df76afd3',
  ],
  [
    'Cloud Nine',
    'A softer way to carry it all',
    'photo-1590874103328-eac38a683ce7',
  ],
  [
    'The Weekender',
    'Made for the little getaways',
    'photo-1553062407-98eeb64c6a62',
  ],
  [
    'Mini Muse',
    'Small bag. Main character energy.',
    'photo-1591561954557-26941169b49e',
  ],
].map(a => ({
  title: a[0],
  subtitle: a[1],
  image:
    'https://images.unsplash.com/' + a[2] + '?auto=format&fit=crop&w=1500&q=90',
}));
const money = n => '₦' + n.toLocaleString('en-NG');

function App() {
  const [slide, setSlide] = useState(0),
    [cart, setCart] = useState([]),
    [cartOpen, setCartOpen] = useState(false),
    [searchOpen, setSearchOpen] = useState(false),
    [query, setQuery] = useState(''),
    [menuOpen, setMenuOpen] = useState(false),
    [aboutOpen, setAboutOpen] = useState(false),
    [filter, setFilter] = useState('All Bags'),
    [toast, setToast] = useState('');
  const filtered = useMemo(
    () =>
      products.filter(p => {
        const category =
          filter === 'All Bags' ||
          filter === 'Water Resistant' ||
          (filter === 'Fits Laptop/Tablets'
            ? [
                'The Everyday Puffer',
                'The Workday Tote',
                'The Carryall',
                'The Metro Tote',
              ].includes(p.name)
            : filter === 'Stylish for Occasion'
              ? ['Shoulder Bags', 'Mini Bags'].includes(p.category)
              : filter === 'Unisex'
                ? ['Tote Bags', 'Crossbody', 'Travel'].includes(p.category)
                : p.category === filter);
        return category && p.name.toLowerCase().includes(query.toLowerCase());
      }),
    [filter, query]
  );
  const add = p => {
    setCart(c => {
      const old = c.find(x => x.id === p.id);
      return old
        ? c.map(x => (x.id === p.id ? { ...x, qty: x.qty + 1 } : x))
        : [...c, { ...p, qty: 1 }];
    });
    setToast(p.name + ' added to your bag');
    window.setTimeout(() => setToast(''), 2200);
  };
  const qty = (id, d) =>
    setCart(c =>
      c
        .map(p => (p.id === id ? { ...p, qty: p.qty + d } : p))
        .filter(p => p.qty > 0)
    );
  const count = cart.reduce((s, p) => s + p.qty, 0),
    subtotal = cart.reduce((s, p) => s + p.price * p.qty, 0);
  const choose = f => {
    setFilter(f);
    setMenuOpen(false);
    document
      .getElementById('collection')
      ?.scrollIntoView({ behavior: 'smooth' });
  };
  return (
    <div className="site">
      <div className="announcement">
        COMPLIMENTARY DELIVERY ON ORDERS OVER ₦100,000 <span>✦</span> MADE FOR
        EVERY SIDE OF YOU
      </div>
      <header className="nav">
        <button
          className="mobile icon"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
        <a className="logo" href="#top">
          PUFFIT LUXE<span>PLX</span>
        </a>
        <nav className={menuOpen ? 'links open' : 'links'}>
          <div className="dropdown">
            <button className="navlink" onClick={() => setMenuOpen(!menuOpen)}>
              Bags <ChevronDown size={13} />
            </button>
            <div className="dropmenu">
              {[
                'All Bags',
                'Water Resistant',
                'Fits Laptop/Tablets',
                'Stylish for Occasion',
                'Unisex',
                'Tote Bags',
                'Shoulder Bags',
                'Crossbody',
                'Mini Bags',
                'Travel',
              ].map(x => (
                <button key={x} onClick={() => choose(x)}>
                  {x}
                </button>
              ))}
            </div>
          </div>
          <button className="navlink" onClick={() => choose('Accessories')}>
            Accessories
          </button>
          <button
            className="navlink"
            onClick={() => {
              setAboutOpen(true);
              setMenuOpen(false);
            }}
          >
            About
          </button>
        </nav>
        <div className="actions">
          <button
            className="searchbtn"
            onClick={() => setSearchOpen(!searchOpen)}
          >
            <Search size={17} />
            <span>Search</span>
          </button>
          <button
            className="icon bagicon"
            onClick={() => setCartOpen(true)}
            aria-label="Shopping bag"
          >
            <ShoppingBag size={20} />
            <b>{count}</b>
          </button>
        </div>
      </header>
      {searchOpen && (
        <div className="searchbar">
          <Search size={18} />
          <input
            autoFocus
            placeholder="Search bags, styles and more..."
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              document
                .getElementById('collection')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
          <button
            onClick={() => {
              setQuery('');
              setSearchOpen(false);
            }}
          >
            <X />
          </button>
        </div>
      )}
      <main id="top">
        <section className="hero">
          <img
            src="/resources/puffit-luxe-banner.jpeg"
            alt="Puffit Luxe — Bags for every side of you"
          />
        </section>
        <section className="arrivals">
          <div className="kicker">
            JUST LANDED <span>✳</span> THE LATEST FROM PUFFIT LUXE
          </div>
          <div className="arrival-heading">
            <div>
              <p className="eyebrow">A FRESH PERSPECTIVE</p>
              <h1>
                New <em>arrivals.</em>
              </h1>
            </div>
            <p className="intro">
              New moods, new movement, same effortless carry. Meet the pieces
              making their way into your everyday.
            </p>
          </div>
          <div className="feature">
            <div className="feature-img">
              <img src={arrivals[slide].image} alt={arrivals[slide].title} />
              <span>
                0{slide + 1} <i>/ 04</i>
              </span>
            </div>
            <div className="feature-copy">
              <p className="eyebrow">THE NEW EDIT</p>
              <h2>{arrivals[slide].title}</h2>
              <p>{arrivals[slide].subtitle}</p>
              <button className="textlink" onClick={() => choose('All Bags')}>
                DISCOVER THE EDIT <ArrowUpRight size={16} />
              </button>
              <div className="controls">
                <span>
                  0{slide + 1} <i>— 04</i>
                </span>
                <div>
                  <button
                    onClick={() => setSlide((slide + 3) % 4)}
                    aria-label="Previous"
                  >
                    ←
                  </button>
                  <button
                    onClick={() => setSlide((slide + 1) % 4)}
                    aria-label="Next"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="dots">
            {arrivals.map((a, i) => (
              <button
                key={a.title}
                className={slide === i ? 'active' : ''}
                onClick={() => setSlide(i)}
                aria-label={'Show ' + a.title}
              />
            ))}
          </div>
        </section>
        <section className="collection" id="collection">
          <div className="collection-heading">
            <div>
              <p className="eyebrow">THE PUFFIT LUXE COLLECTION</p>
              <h2>
                Find your <em>everyday.</em>
              </h2>
            </div>
            <p>
              Thoughtfully designed to move with you — wherever the day takes
              you.
            </p>
          </div>
          <div className="toolbar">
            <span>
              {filter.toUpperCase()} <small>({filtered.length} PIECES)</small>
            </span>
            <div>
              {[
                'All Bags',
                'Tote Bags',
                'Shoulder Bags',
                'Crossbody',
                'Mini Bags',
                'Travel',
                'Accessories',
              ].map(x => (
                <button
                  key={x}
                  className={filter === x ? 'selected' : ''}
                  onClick={() => setFilter(x)}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
          {filtered.length ? (
            <div className="grid">
              {filtered.map(p => (
                <article className="product" key={p.id}>
                  <div className="product-img">
                    <img src={p.image} alt={p.name} loading="lazy" />
                    {p.tag && <span className="tag">{p.tag}</span>}
                    <button
                      className="quick"
                      onClick={() => add(p)}
                      aria-label={'Add ' + p.name + ' to bag'}
                    >
                      <Plus />
                    </button>
                  </div>
                  <div className="meta">
                    <div>
                      <h3>{p.name}</h3>
                      <p>
                        {p.color} <i>·</i> {p.category}
                      </p>
                    </div>
                    <strong>{money(p.price)}</strong>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty">No pieces found. Try another search.</div>
          )}
        </section>
        <section className="brandnote">
          <div className="monogram">
            PL<span>✳</span>X
          </div>
          <div>
            <p className="eyebrow">CARRY YOUR OWN KIND OF LUXE</p>
            <h2>
              Made to move.
              <br />
              <em>Made to be you.</em>
            </h2>
          </div>
          <p className="brandtext">
            From the everyday rush to the unplanned escape, Puffit Luxe brings
            together thoughtful function and a little extra feeling. Your bag,
            your pace, your side of the story.
          </p>
        </section>
      </main>
      <footer>
        <div className="footergrid">
          <div>
            <a className="logo footlogo" href="#top">
              PUFFIT LUXE<span>PLX</span>
            </a>
            <p>Bags for every side of you.</p>
          </div>
          <div>
            <b>EXPLORE</b>
            <a href="#collection">Shop all bags</a>
            <a href="#collection">New arrivals</a>
            <button onClick={() => setAboutOpen(true)}>Our story</button>
          </div>
          <div>
            <b>THE DETAILS</b>
            <a href="#collection">Care guide</a>
            <a href="#collection">Delivery & returns</a>
            <a href="#collection">Contact</a>
          </div>
          <div>
            <b>STAY IN THE LOOP</b>
            <p>Good things, thoughtfully carried.</p>
            <a href="https://instagram.com" target="_blank" rel="noreferrer">
              Instagram <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
        <div className="footbottom">
          <span>© 2026 PUFFIT LUXE. ALL RIGHTS RESERVED.</span>
          <span>THOUGHTFULLY MADE FOR EVERY SIDE OF YOU.</span>
        </div>
      </footer>
      {cartOpen && (
        <div className="overlay" onClick={() => setCartOpen(false)}>
          <aside className="drawer" onClick={e => e.stopPropagation()}>
            <div className="drawerhead">
              <div>
                <p className="eyebrow">YOUR SELECTION</p>
                <h2>
                  Your bag <small>({count})</small>
                </h2>
              </div>
              <button className="icon" onClick={() => setCartOpen(false)}>
                <X />
              </button>
            </div>
            {cart.length ? (
              <>
                <div className="cartitems">
                  {cart.map(p => (
                    <div className="cartitem" key={p.id}>
                      <img src={p.image} alt={p.name} />
                      <div>
                        <h3>{p.name}</h3>
                        <p>{p.color}</p>
                        <strong>{money(p.price)}</strong>
                        <div className="quantity">
                          <button onClick={() => qty(p.id, -1)}>
                            <Minus size={13} />
                          </button>
                          <span>{p.qty}</span>
                          <button onClick={() => qty(p.id, 1)}>
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                      <button
                        className="remove"
                        onClick={() =>
                          setCart(c => c.filter(x => x.id !== p.id))
                        }
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="summary">
                  <div>
                    <span>Subtotal</span>
                    <strong>{money(subtotal)}</strong>
                  </div>
                  <p>Delivery calculated at checkout.</p>
                  <button
                    onClick={() =>
                      setToast('Online checkout will be available soon.')
                    }
                  >
                    CONTINUE TO CHECKOUT <ArrowRight size={16} />
                  </button>
                </div>
              </>
            ) : (
              <div className="emptycart">
                <ShoppingBag size={32} />
                <h3>Your bag is taking a little breather.</h3>
                <p>Find something lovely to carry.</p>
                <button onClick={() => setCartOpen(false)}>
                  EXPLORE THE COLLECTION
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
      {aboutOpen && (
        <div className="overlay" onClick={() => setAboutOpen(false)}>
          <section className="about" onClick={e => e.stopPropagation()}>
            <button className="icon close" onClick={() => setAboutOpen(false)}>
              <X />
            </button>
            <p className="eyebrow">A NOTE FROM PUFFIT LUXE</p>
            <h2>
              More than a bag.
              <br />
              <em>A little piece of you.</em>
            </h2>
            <p>
              PUFFIT LUXE is for every version of you — the early starter, the
              always-on-the-go, the spontaneous explorer and the one who simply
              loves a beautiful everyday essential.
            </p>
            <p>
              We believe a great bag should feel as good as it looks: considered
              in its details, effortless in its function and unmistakably yours.
            </p>
            <b>BAGS FOR EVERY SIDE OF YOU. ✳</b>
          </section>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
export default App;
