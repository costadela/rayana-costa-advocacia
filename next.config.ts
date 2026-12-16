import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false, 
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "fotos.rayanacosta.adv.br",
      },
    ],
  },
};

export default nextConfig;