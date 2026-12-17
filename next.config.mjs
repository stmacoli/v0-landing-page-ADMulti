/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      { source: '/portfolio/:path*', destination: 'https://criacao-de-portfolio-orpin.vercel.app/portfolio/:path*' },
    ]
  },
  async redirects() {
    return [
      { source: '/projetos/:path*', destination: '/portfolio/projetos/:path*', permanent: false },
    ]
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
