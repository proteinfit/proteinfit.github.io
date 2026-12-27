import { getData } from '../lib/data';
import { SITE } from '../lib/site';

export default function sitemap() {
  const { products, meta } = getData();
  const lastModified = meta.collected ? new Date(meta.collected) : new Date();
  return [
    { url: `${SITE}/`, lastModified, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE}/products`, lastModified, changeFrequency: 'daily', priority: 0.8 },
    ...products.map(p => ({ url: `${SITE}/products/${p.r}`, lastModified, changeFrequency: 'daily', priority: 0.6 })),
    { url: `${SITE}/privacy.html`, changeFrequency: 'monthly', priority: 0.1 },
  ];
}
