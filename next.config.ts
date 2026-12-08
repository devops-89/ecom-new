/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value:
              "frame-ancestors 'self' https://theecomguru.com https://www.theecomguru.com",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;