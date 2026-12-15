export default function DisplayCart({ cart, loading, error, pending, onRemove }) {
  const products = cart?.products ?? [];
  const total = products.reduce((sum, product) => sum + Number(product.price || 0), 0);

  return (
    <section aria-labelledby="cart-title">
      <div className="mb-8 border-2 border-[#29251f] bg-[#66805b] p-6 text-[#fff8e8] shadow-[7px_7px_0_#29251f] sm:p-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[#f4d58a]">Your selection</p>
        <h2 className="text-4xl font-bold tracking-[-.04em]" id="cart-title">Shopping cart</h2>
        <p className="mt-2 text-sm text-[#f4e8cc]">{loading ? 'Loading cart...' : `${products.length} ${products.length === 1 ? 'item' : 'items'} ready for checkout`}</p>
      </div>
      {error && <p className="border-2 border-[#b9472e] bg-[#f4d8c9] p-4 text-sm text-[#7b2f21]" role="alert">{error}</p>}
      {!loading && !error && products.length === 0 && <div className="border-2 border-[#29251f] bg-[#fff8e8] p-12 text-center shadow-[4px_4px_0_#29251f]"><p className="text-lg font-bold">Your cart is empty.</p><p className="mt-2 text-sm text-[#756b5e]">Browse the marketplace and add something wonderful.</p></div>}
      {!loading && !error && products.length > 0 && <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <ul className="grid gap-4">
          {products.map(product => <li className="flex items-center gap-4 border-2 border-[#29251f] bg-[#fff8e8] p-4 shadow-[4px_4px_0_#29251f]" key={product.id}>
            <img className="h-20 w-24 border-2 border-[#29251f] object-cover" src="https://placeholdit.com/600x400/dddddd/999999" alt="Product placeholder" />
            <div className="min-w-0 flex-1"><p className="truncate font-bold text-[#29251f]">{product.title || product.description || `${product.productType || 'Product'} #${product.id}`}</p><p className="mt-1 text-sm text-[#756b5e]">{product.productType || 'Marketplace item'}</p><p className="mt-2 font-bold text-[#b9472e]">${Number(product.price || 0).toFixed(2)}</p></div>
            <button className="border-2 border-[#b9472e] px-3 py-2 text-xs font-bold text-[#b9472e] hover:bg-[#f4d8c9] disabled:cursor-wait disabled:opacity-60" type="button" onClick={() => onRemove(product.id)} disabled={pending}>Remove</button>
          </li>)}
        </ul>
        <aside className="h-fit border-2 border-[#29251f] bg-[#e9b949] p-5 text-[#29251f] shadow-[5px_5px_0_#29251f]"><h3 className="text-lg font-bold uppercase tracking-wide">Order summary</h3><div className="my-5 border-t border-[#29251f]/40 pt-4"><div className="flex justify-between text-sm"><span>Items</span><span>{products.length}</span></div><div className="mt-3 flex justify-between text-xl font-bold"><span>Total</span><span>${total.toFixed(2)}</span></div></div><button className="w-full border-2 border-[#29251f] bg-[#29251f] px-4 py-3 text-sm font-bold text-[#fff8e8] hover:bg-[#b9472e]">Continue to checkout</button></aside>
      </div>}
    </section>
  );
}
