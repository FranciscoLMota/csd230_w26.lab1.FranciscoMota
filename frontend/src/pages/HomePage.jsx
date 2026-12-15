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
    image: null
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

  return <div className="text-[#29251f]">

    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-xl font-semibold">All products</h2><p className="mt-1 text-sm text-zinc-500">{loading ? 'Loading collection…' : `${filtered.length} items found`}</p></div>
      {canManage && <button className="marketplace-button border border-[#d65a3a] bg-[#d65a3a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b9472e]" onClick={onAdd}>+ Add product</button>}
    </div>
    {error && <p className="border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300" role="alert">{error}</p>}
    {!loading && !error && <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {filtered.map(product => <article className="overflow-hidden border-2 border-[#29251f] bg-[#fff8e8] shadow-[5px_5px_0_#29251f] transition hover:-translate-y-1" key={`${product.type}-${product.id}`}>
        <div className="h-44 w-full overflow-hidden border-b-2 border-[#29251f] bg-[#dddddd]">
          <img className="h-full w-full object-cover" src="https://placeholdit.com/600x400/dddddd/999999" alt={`${product.label} image placeholder`} />
        </div>
        <div className="p-5"><div className="mb-3 flex items-center justify-between gap-3"><span className="text-xs font-bold uppercase tracking-wider text-[#b9472e]">{product.label}</span><span className={`text-xs ${product.stock === 0 ? 'text-[#b9472e]' : 'text-[#66805b]'}`}>{product.stock === null ? 'Digital' : product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span></div>
          <h3 className="truncate text-lg font-bold text-[#29251f]">{product.name}</h3><p className="mt-1 text-sm text-[#756b5e]">{product.detail}</p>
          <div className="mt-5 flex items-center justify-between"><span className="text-xl font-bold text-[#29251f]">${product.price.toFixed(2)}</span><button disabled={cartPending || product.stock === 0} onClick={() => onAddToCart(product.id)} className="marketplace-button border-2 border-[#29251f] bg-[#29251f] px-3 py-2 text-sm font-bold text-[#fff8e8] hover:bg-[#b9472e] disabled:cursor-not-allowed disabled:opacity-40">Add to cart</button></div>
        </div>
      </article>)}
    </div>}
    {!loading && !error && filtered.length === 0 && <p className="py-16 text-center text-zinc-400">No products match these filters.</p>}
  </div>;
}
