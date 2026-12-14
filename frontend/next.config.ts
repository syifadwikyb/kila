import type { NextConfig } from 'next';

const backend = process.env.BACKEND_URL || 'http://localhost:4000';

const config: NextConfig = {
  // Browser cukup bicara ke satu alamat; /api diteruskan ke Express.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${backend}/api/:path*` }];
  },
};
export default config;
