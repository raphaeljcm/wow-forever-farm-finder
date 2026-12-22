import type { NextConfig } from 'next';

// GitHub Pages serves the site from /<repository>; locally it is served from /.
const nextConfig: NextConfig = {
  output: 'export',
  basePath: process.env.PAGES_BASE_PATH ?? '',
};

export default nextConfig;
