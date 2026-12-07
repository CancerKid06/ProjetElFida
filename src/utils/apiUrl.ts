/**
 * Resolves API endpoint paths against an optional VITE_API_BASE_URL environment variable.
 * Defaults to same-origin relative paths when served alongside server.ts.
 */
export function resolveApiUrl(apiPath: string): string {
  const normalizedPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`;
  const rawBase = import.meta.env.VITE_API_BASE_URL;
  if (!rawBase || typeof rawBase !== 'string') {
    return normalizedPath;
  }
  const trimmedBase = rawBase.trim().replace(/\/+$/, '');
  if (!trimmedBase) {
    return normalizedPath;
  }
  return `${trimmedBase}${normalizedPath}`;
}
