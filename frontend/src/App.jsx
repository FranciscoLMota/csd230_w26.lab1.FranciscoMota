import { Link, Route, Routes, useLocation, useNavigate } from 'react-router';
import { useCallback, useEffect, useState } from 'react';
import api from './api.js';
import AuthProvider from './AuthProvider.jsx';
import Login from './Login.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import useAuth from './useAuth.js';
import SideMenu from './components/SideMenu.jsx';
import AlbumsPage from './pages/AlbumsPage.jsx';
import BooksPage from './pages/BooksPage.jsx';
import CartPage from './pages/CartPage.jsx';
import DiscMagsPage from './pages/DiscMagsPage.jsx';
import HomePage from './pages/HomePage.jsx';
import MagazinesPage from './pages/MagazinesPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import TicketsPage from './pages/TicketsPage.jsx';

const inventoryPages = [
  { id: 'album', label: 'Albums', path: '/inventory/album' },
  { id: 'book', label: 'Books', path: '/inventory/book' },
  { id: 'discMag', label: 'Disc Mags', path: '/inventory/discmag' },
  { id: 'magazine', label: 'Magazines', path: '/inventory/magazine' },
  { id: 'ticket', label: 'Tickets', path: '/inventory/ticket' }
];

const pageDetails = {
  '/': { label: 'Product Catalog', description: 'Choose a product type to browse and manage.' },
  '/inventory/album': { label: 'Albums', description: 'Manage your musical album collection.' },
  '/inventory/book': { label: 'Books', description: 'Manage your book collection.' },
  '/inventory/discmag': { label: 'Disc Mags', description: 'Manage your disc magazine collection.' },
  '/inventory/magazine': { label: 'Magazines', description: 'Manage your magazine collection.' },
  '/inventory/ticket': { label: 'Tickets', description: 'Manage your ticket collection.' },
  '/cart': { label: 'Shopping Cart', description: 'Review the products in your cart.' }
};

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="*" element={<SignedInCatalogApp />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

function SignedInCatalogApp() {
  const { token } = useAuth();

  return <CatalogApp key={token} />;
}

function CatalogApp() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logout, token, isAdmin } = useAuth();
  const isCurrent = useCallback(() => localStorage.getItem('token') === token, [token]);
  const [cart, setCart] = useState(null);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartError, setCartError] = useState('');
  const [cartPending, setCartPending] = useState(false);
  const [snackbar, setSnackbar] = useState('');
  const page = pageDetails[pathname] ?? { label: 'Page Not Found', description: 'The page you requested does not exist.' };

  useEffect(() => {
    let active = true;
    api.get('/carts/mine')
      .then(response => { if (active && isCurrent()) setCart(response.status === 204 ? null : response.data); })
      .catch(err => { if (active && isCurrent()) setCartError(err.message); })
      .finally(() => { if (active && isCurrent()) setCartLoading(false); });
    return () => { active = false; };
  }, [isCurrent]);

  async function changeCart(productId, remove = false) {
    if (cartLoading || cartPending || !isCurrent()) return;
    setCartError('');
    setCartPending(true);
    try {
      const path = `/carts/mine/products/${productId}`;
      const response = remove ? await api.delete(path) : await api.post(path);
      if (isCurrent()) setCart(response.status === 204 ? null : response.data);
      if (!remove && isCurrent()) setSnackbar('Added to your cart');
    } catch (err) {
      if (isCurrent()) setCartError(err.message);
    } finally {
      if (isCurrent()) setCartPending(false);
    }
  }

  useEffect(() => {
    if (!snackbar) return undefined;
    const timeout = window.setTimeout(() => setSnackbar(''), 3000);
    return () => window.clearTimeout(timeout);
  }, [snackbar]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="grid min-h-[78px] grid-cols-[1fr_auto] items-center border-b-2 border-zinc-800 px-5 py-4 sm:grid-cols-3 sm:px-6 lg:px-16">
        <Link className="group flex items-center gap-3 justify-self-start font-bold uppercase tracking-[.12em] text-zinc-900" to="/">
          <span className="grid size-9 place-items-center rounded-full border-2 border-[#29251f] bg-[#d65a3a] text-sm text-[#fff8e8] shadow-[3px_3px_0_#29251f] transition group-hover:rotate-12" aria-hidden="true">TC</span>
          <span>The Catalog</span>
        </Link>
        <p className="hidden justify-self-center text-xs font-bold uppercase tracking-[.2em] text-zinc-900 sm:block">Objects with character</p>
        <div className="flex items-center justify-self-end gap-2">
          <Link className="border-2 border-[#29251f] bg-[#fff8e8] px-3 py-2 text-sm font-bold text-zinc-900 shadow-[3px_3px_0_#29251f] transition hover:-translate-y-0.5 hover:bg-[#f4e8cc]" to="/cart">Cart ({cart?.products?.length ?? 0})</Link>
          <button className="top-nav-action cursor-pointer border-2 border-[#29251f] bg-[#29251f] px-3 py-2 text-sm font-bold text-[#fff8e8] shadow-[3px_3px_0_#29251f] transition hover:-translate-y-0.5 hover:bg-[#b9472e]" type="button" onClick={() => { logout(); navigate('/login', { replace: true }); }}>Logout</button>
        </div>
      </header>
      <div className="grid min-h-[calc(100vh-73px)] grid-cols-1 min-[801px]:grid-cols-[220px_minmax(0,1fr)]">
        <SideMenu pages={inventoryPages} />
        <main className="mx-auto w-full px-4 py-9 sm:px-6 sm:py-11" id="main-content">
          <Routes>
            <Route path="/" element={<HomePage onAddToCart={changeCart} cartPending={cartLoading || cartPending} canManage={isAdmin} onAdd={() => navigate('/add')} />} />
            <Route path="/inventory/album" element={<AlbumsPage onAddToCart={changeCart} cartPending={cartLoading || cartPending} canManage={isAdmin} />} />
            <Route path="/inventory/book" element={<BooksPage onAddToCart={changeCart} cartPending={cartLoading || cartPending} canManage={isAdmin} />} />
            <Route path="/add" element={isAdmin ? <BooksPage directAdd canManage={isAdmin} /> : <p role="alert">Administrator access is required.</p>} />
            <Route path="/inventory/discmag" element={<DiscMagsPage onAddToCart={changeCart} cartPending={cartLoading || cartPending} canManage={isAdmin} />} />
            <Route path="/inventory/magazine" element={<MagazinesPage onAddToCart={changeCart} cartPending={cartLoading || cartPending} canManage={isAdmin} />} />
            <Route path="/inventory/ticket" element={<TicketsPage onAddToCart={changeCart} cartPending={cartLoading || cartPending} canManage={isAdmin} />} />
            <Route path="/cart" element={<CartPage cart={cart} loading={cartLoading} error={cartError} pending={cartPending} onRemove={productId => changeCart(productId, true)} />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
      {snackbar && <div className="snackbar-slide fixed bottom-6 left-1/2 z-50 -translate-x-1/2 border-2 border-[#29251f] bg-[#66805b] px-5 py-3 text-sm font-bold text-[#fff8e8] shadow-[5px_5px_0_#29251f]" role="status" aria-live="polite">{snackbar}</div>}
    </div>
  );
}
