const nextConfig = {
  experimental: { instrumentationHook: true },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    // Serve local public assets directly on Cloud Run instead of using the
    // runtime image optimizer, which was returning broken images.
    unoptimized: true,
  },
  async rewrites() {
    return {
      beforeFiles: [
        // The original modular-kitchen.jpg in the repo is an empty file.
        // Reuse the valid kitchen image until that asset is replaced.
        {
          source: "/images/modular-kitchen.jpg",
          destination: "/images/kitchen1.jpg",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
