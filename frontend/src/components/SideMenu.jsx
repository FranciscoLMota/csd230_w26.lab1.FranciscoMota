import { useLocation } from 'react-router';
import { useEffect, useState } from 'react';

export default function SideMenu({ pages }) {
  const { pathname } = useLocation();
  const [activeCategory, setActiveCategory] = useState('all');
  const [price, setPrice] = useState(100);
  useEffect(() => { if (pathname !== '/') setActiveCategory('all'); }, [pathname]);
  function selectCategory(value) { setActiveCategory(value); window.dispatchEvent(new CustomEvent('catalog:category', { detail: value })); }
  return <aside className="border-b-2 border-[#29251f] bg-[#66805b] px-4 py-5 min-[801px]:sticky min-[801px]:top-0 min-[801px]:h-[calc(100vh-78px)] min-[801px]:border-r-2 min-[801px]:border-b-0 min-[801px]:px-5 min-[801px]:py-7" aria-label="Marketplace filters">
    <div className="mb-7 border-b border-[#f4e8cc]/40 pb-5"><span className="text-base font-bold uppercase tracking-[.1em] text-[#fff8e8]">Browse by</span><p className="mt-1 text-xs text-[#f4e8cc]">Shape your collection</p></div>
    <label className="mb-7 block text-xs font-bold uppercase tracking-[.14em] text-[#f4e8cc]">Search<input className="mt-2 w-full border-2 border-[#29251f] bg-[#fff8e8] px-3 py-2.5 text-sm text-[#29251f] outline-none focus:border-[#e9b949]" placeholder="Search products..." onChange={e => window.dispatchEvent(new CustomEvent('catalog:search', { detail: e.target.value }))} /></label>
    <fieldset><legend className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-[#f4e8cc]">Categories</legend><div className="grid gap-2">
      <button className={`border-2 px-3 py-2 text-left text-sm font-bold transition ${activeCategory === 'all' ? 'border-[#29251f] bg-[#e9b949] text-[#29251f] shadow-[3px_3px_0_#29251f]' : 'border-transparent text-[#fff8e8] hover:border-[#f4e8cc]'}`} onClick={() => selectCategory('all')}>* All products</button>
      {pages.map(page => { const id = page.id === 'discMag' ? 'discmag' : page.id; return <button key={page.id} className={`border-2 px-3 py-2 text-left text-sm font-bold transition ${activeCategory === id ? 'border-[#29251f] bg-[#e9b949] text-[#29251f] shadow-[3px_3px_0_#29251f]' : 'border-transparent text-[#fff8e8] hover:border-[#f4e8cc]'}`} onClick={() => selectCategory(id)}>o {page.label}</button>; })}
    </div></fieldset>
    <label className="mt-8 block text-xs font-bold uppercase tracking-[.14em] text-[#f4e8cc]">Maximum price<span className="float-right text-[#f4d58a]">${price}</span><input className="mt-3 w-full accent-[#e9b949]" type="range" min="0" max="100" value={price} onChange={e => { setPrice(e.target.value); window.dispatchEvent(new CustomEvent('catalog:price', { detail: Number(e.target.value) })); }} /></label>
  </aside>;
}
