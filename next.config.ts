import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dữ liệu (sản phẩm, đơn hàng) được đọc từ database ở mỗi request,
  // nên không dùng Cache Components.
  cacheComponents: false,
  experimental: {
    // Cho phép admin tải ảnh tới 4 MB (giới hạn request của Vercel là 4,5 MB).
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  serverExternalPackages: ["@electric-sql/pglite"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
    qualities: [70, 80],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
