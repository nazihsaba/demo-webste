import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Two root layouts (English and Arabic) need one shared 404 page.
  experimental: { globalNotFound: true },
  images: {
    // Photos come from your Supabase Storage bucket. Google's own photo
    // servers are allowed too, as a fallback for rows saved before storage.
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
      { protocol: "https", hostname: "*.googleusercontent.com" },
    ],
  },
};

export default nextConfig;
