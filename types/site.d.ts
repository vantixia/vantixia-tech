// Ambient types for the site's own ES modules (type-checked by `npm run typecheck`).
// Not published: `types/` is outside the build allow-list in scripts/site-files.mjs.

interface Window {
  /** Set before js/moments/moments.js loads to stop it mounting every [data-moment] on its own. */
  __momentsManual?: boolean;
}
