/**
 * Resolves a local public asset path into a relative URL (`./...`) so the app
 * works identically whether hosted at a domain root or inside any subdirectory.
 * Preserves external URLs (`http(s)://`, `mailto:`, `tel:`, `#`, `data:`).
 */
export function resolveAssetUrl(input) {
  if (!input || typeof input !== 'string') return '';
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (/^(https?:|mailto:|tel:|#|data:)/i.test(trimmed)) {
    return trimmed;
  }
  const normalized = trimmed.replace(/\\/g, '/').replace(/^\.?\//, '');
  return `./${normalized}`;
}
