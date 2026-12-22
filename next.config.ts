import type { NextConfig } from 'next';

// GitHub Pages serves the site from /<repository>; locally it is served from /.
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  basePath: process.env.PAGES_BASE_PATH ?? '',
};

export default nextConfig;
