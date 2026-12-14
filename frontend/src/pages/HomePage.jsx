import { useEffect, useMemo, useState } from 'react';
import api from '../api.js';

const sources = [
  ['album', 'Albums', '/albums'], ['book', 'Books', '/books'],
  ['discmag', 'Disc Mags', '/discmags'], ['magazine', 'Magazines', '/magazines'],
  ['ticket', 'Tickets', '/tickets']
];

function normalize(items, type, label) {
  return items.map(item => ({
    ...item, type, label,
    name: item.title || item.description || 'Untitled item',
    detail: item.author || (item.hasDisc ? 'Includes disc' : 'Available now'),
    stock: item.copies ?? null,
    price: Number(item.price || 0),
    image: `https://placehold.co/640x420/171923/e9d5ff?text=${encodeURIComponent(label)}`
  }));
}

export default function HomePage({ onAddToCart, cartPending, canManage, onAdd }) {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('all');
  const [maxPrice, setMaxPrice] = useState(100);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all(sources.map(([type, label, path]) => api.get(path).then(r => normalize(r.data, type, label))))
      .then(groups => setProducts(groups.flat()))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onCategory = e => setCategory(e.detail);
    const onPrice = e => setMaxPrice(e.detail);
    const onSearch = e => setQuery(e.detail);
    window.addEventListener('catalog:category', onCategory); window.addEventListener('catalog:price', onPrice); window.addEventListener('catalog:search', onSearch);
    return () => { window.removeEventListener('catalog:category', onCategory); window.removeEventListener('catalog:price', onPrice); window.removeEventListener('catalog:search', onSearch); };
  }, []);

  const filtered = useMemo(() => products.filter(p =>
    (category === 'all' || p.type === category) && p.price <= maxPrice &&
    p.name.toLowerCase().includes(query.toLowerCase())
  ), [products, category, maxPrice, query]);

  return <div>
    <div className="mb-8 rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 via-zinc-900 to-zinc-900 p-6 sm:p-8">
      <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-violet-300">Curated marketplace</p>
      <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">Find your next favorite thing.</h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-300">Explore books, music, magazines and tickets in one place. Filter the collection and add anything you like to your cart.</p>
    </div>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-xl font-semibold">All products</h2><p className="mt-1 text-sm text-zinc-500">{loading ? 'Loading collection…' : `${filtered.length} items found`}</p></div>
      {canManage && <button className="border border-violet-500 bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500" onClick={onAdd}>+ Add product</button>}
    </div>
    {error && <p className="border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300" role="alert">{error}</p>}
    {!loading && !error && <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {filtered.map(product => <article className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 transition hover:-translate-y-1 hover:border-violet-500/60" key={`${product.type}-${product.id}`}>
        <img className="h-44 w-full object-cover" src={product.image} alt={`${product.label} placeholder`} />
        <div className="p-5"><div className="mb-3 flex items-center justify-between gap-3"><span className="text-xs font-semibold uppercase tracking-wider text-violet-300">{product.label}</span><span className={`text-xs ${product.stock === 0 ? 'text-red-300' : 'text-emerald-300'}`}>{product.stock === null ? 'Digital' : product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span></div>
          <h3 className="truncate text-lg font-semibold text-white">{product.name}</h3><p className="mt-1 text-sm text-zinc-400">{product.detail}</p>
          <div className="mt-5 flex items-center justify-between"><span className="text-xl font-bold text-white">${product.price.toFixed(2)}</span><button disabled={cartPending || product.stock === 0} onClick={() => onAddToCart(product.id)} className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-zinc-950 hover:bg-violet-200 disabled:cursor-not-allowed disabled:opacity-40">Add to cart</button></div>
        </div>
      </article>)}
    </div>}
    {!loading && !error && filtered.length === 0 && <p className="py-16 text-center text-zinc-400">No products match these filters.</p>}
  </div>;
}
