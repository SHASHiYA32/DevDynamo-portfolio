/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Remote images used on the current site. Move them into /public later and delete this block.
    remotePatterns: [
      { protocol: "https", hostname: "dev-dynamo-official.vercel.app" },
      { protocol: "https", hostname: "zwrpnlrlzdlgdilbxzku.supabase.co" },
    ],
  },
};

export default nextConfig;
