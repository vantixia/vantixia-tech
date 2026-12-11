// The single list of public website paths. build-site.mjs publishes only these, and
// serve.mjs serves only these, so local preview matches what GitHub Pages receives.
export const ALLOW = [
  // root files
  'index.html', '404.html', 'CNAME', '.nojekyll', 'robots.txt', 'sitemap.xml', 'feed.xml',
  // shared assets
  'css', 'js', 'fonts', 'img', '.well-known',
  // pages
  'about', 'contact', 'engagements', 'faq', 'insights', 'privacy', 'process',
  'security-policy', 'services', 'terms',
];

// True when a URL path (already decoded, starting with "/") falls inside the allow-list.
// Compared lower-cased so a case-insensitive file system cannot be used to reach other files.
export function isAllowedPath(urlPath) {
  const first = urlPath.replace(/^\/+/, '').split('/')[0].toLowerCase();
  if (first === '') return true;
  return ALLOW.some((entry) => entry.toLowerCase() === first);
}
