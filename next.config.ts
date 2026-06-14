import type { NextConfig } from 'next';

const isProd = process.env.COZE_PROJECT_ENV === 'PROD';

const nextConfig: NextConfig = {
  trailingSlash: true,
  basePath: isProd ? '/zhiqi' : undefined,
  assetPrefix: isProd ? '/zhiqi/' : undefined,
  allowedDevOrigins: ['*.dev.coze.site'],
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lf-coze-web-cdn.coze.cn',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;