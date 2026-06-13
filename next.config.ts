import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  // 关键：开发环境无 basePath，生产环境和 GitHub 仓库名保持一致
  basePath: process.env.NODE_ENV === 'production' ? '/zhiqi' : '',
  assetPrefix: process.env.NODE_ENV === 'production' ? '/zhiqi/' : '',
  trailingSlash: true,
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