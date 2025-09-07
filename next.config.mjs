/** @type {import("next").NextConfig} */
const nextConfig = {
  webpack(config) {
    // Ne pas toucher config.watchOptions ici (figé par Next en dev)
    return config;
  },
};
export default nextConfig;
