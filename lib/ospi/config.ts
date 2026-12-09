/**
 * Where the OSPI API lives. Server-side only: the browser never talks to OSPI directly
 * (the API sends no CORS headers, and tokens stay in httpOnly cookies).
 *
 * Use the public surface (`API_SURFACE=public`), e.g. https://ospi-rust-production.up.railway.app
 */
export function ospiBaseUrl(): string {
  const url = process.env.OSPI_API_URL
  if (!url) {
    throw new Error('OSPI_API_URL is not set. Copy .env.example to .env.local and fill it in.')
  }
  return url.replace(/\/+$/, '')
}
