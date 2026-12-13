/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/lyvia-19-anos',
  assetPrefix: '/lyvia-19-anos/',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
