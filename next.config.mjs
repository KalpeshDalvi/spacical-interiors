const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    // Cloud Run serves the public assets directly. Disabling the Next.js image
    // optimizer avoids runtime optimizer failures in this lightweight container.
    unoptimized: true,
  },
};

export default nextConfig;
