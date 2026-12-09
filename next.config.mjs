/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Document uploads go through a server action to OSPI (DOCUMENT_MAX_MB, 25 MB by default).
    serverActions: { bodySizeLimit: '26mb' },
    proxyClientMaxBodySize: '26mb',
  },
};

export default nextConfig;
