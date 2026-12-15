// Shared catalog metadata. Keep API paths stable because the Spring REST
// controllers and security rules use these exact resource names.
export const catalogCategories = [
  { id: 'album', label: 'Albums', path: '/inventory/album', apiPath: '/albums' },
  { id: 'book', label: 'Books', path: '/inventory/book', apiPath: '/books' },
  { id: 'discMag', label: 'Disc Mags', path: '/inventory/discmag', apiPath: '/discmags' },
  { id: 'magazine', label: 'Magazines', path: '/inventory/magazine', apiPath: '/magazines' },
  { id: 'ticket', label: 'Tickets', path: '/inventory/ticket', apiPath: '/tickets' }
];

export const catalogApiResources = catalogCategories.map(({ id, label, apiPath }) => ({ id, label, apiPath }));
