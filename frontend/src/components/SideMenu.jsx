import { useLocation } from 'react-router';

export default function SideMenu({ pages }) {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  return <aside className="border-b border-zinc-800 bg-[#111113] px-4 py-5 min-[801px]:sticky min-[801px]:top-0 min-[801px]:h-[calc(100vh-73px)] min-[801px]:border-r min-[801px]:border-b-0 min-[801px]:px-5 min-[801px]:py-7" aria-label="Marketplace filters">
    <div className="mb-5"><span className="text-sm font-semibold text-zinc-100">Filter marketplace</span><p className="mt-1 text-xs text-zinc-500">Narrow your search</p></div>
    <label className="mb-5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">Search<input className="mt-2 w-full border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-violet-500" placeholder="Search products…" onChange={e => window.dispatchEvent(new CustomEvent('catalog:search', { detail: e.target.value }))} /></label>
    <fieldset><legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">Categories</legend><div className="grid gap-1">
      <button className={`px-3 py-2 text-left text-sm ${isHome ? 'bg-violet-500/15 text-violet-300' : 'text-zinc-400 hover:bg-zinc-900'}`} onClick={() => window.dispatchEvent(new CustomEvent('catalog:category', { detail: 'all' }))}>All products</button>
      {pages.map(page => <button key={page.id} className="px-3 py-2 text-left text-sm text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100" onClick={() => window.dispatchEvent(new CustomEvent('catalog:category', { detail: page.id === 'discMag' ? 'discmag' : page.id }))}>{page.label}</button>)}
    </div></fieldset>
    <label className="mt-7 block text-xs font-semibold uppercase tracking-wider text-zinc-500">Maximum price<span className="float-right text-violet-300">$100</span><input className="mt-3 w-full accent-violet-500" type="range" min="0" max="100" defaultValue="100" onChange={e => window.dispatchEvent(new CustomEvent('catalog:price', { detail: Number(e.target.value) }))} /></label>
  </aside>;
}
