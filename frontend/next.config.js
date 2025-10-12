/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['via.placeholder.com', 'image.tmdb.org', 'placehold.co', 'assets.fanart.tv'],
  },
  async rewrites() {
    return [
      {
        source: '/api/graphql',
        destination: 'http://localhost:8000/graphql',
      },
    ]
  },
}

module.exports = nextConfig
