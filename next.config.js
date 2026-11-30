import "./src/env.js";

/**
 * Extrai hostname de uma URL de ambiente se definida.
 * @param {string | undefined} rawUrl
 */
function getHostnameFromEnv(rawUrl) {
  if (!rawUrl) return null;
  try {
    return new URL(rawUrl).hostname;
  } catch {
    return null;
  }
}

const extraHostnames = [
  getHostnameFromEnv(process.env.NEXT_PUBLIC_API_URL),
  getHostnameFromEnv(process.env.NEXT_PUBLIC_SUPABASE_URL),
].filter(/** @return {h is string} */ (h) => typeof h === "string" && h.length > 0);

/** @type {import("next").NextConfig} */
const config = {
  env: {
    NEXT_PUBLIC_GOOGLE_CLIENT_ID:
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "agilis-back-end.onrender.com",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
      ...extraHostnames.map((hostname) => ({
        protocol: /** @type {"https"} */ ("https"),
        hostname,
      })),
      {
        protocol: "https",
        hostname: "www.google.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "i.pravatar.cc",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)",
          },
        ],
      },
    ];
  },
};

export default config;