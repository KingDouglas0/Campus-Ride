/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co" }],
  },
  transpilePackages: ["@campus-ride/types", "@campus-ride/utils", "@campus-ride/constants", "@campus-ride/api", "@campus-ride/ui"],
};

export default nextConfig;
