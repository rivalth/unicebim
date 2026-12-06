import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

// Analytics is optional; when it is configured its host has to be allowed
// through the CSP, otherwise the script is blocked and events vanish silently.
const analyticsHost = process.env.NEXT_PUBLIC_PLAUSIBLE_HOST || "https://plausible.io";
const analyticsEnabled = Boolean(process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN);

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  // Allow images from same origin, data URIs, blob URIs, and Supabase Storage
  "img-src 'self' data: blob: https://*.supabase.co",
  "font-src 'self' data:",
  // Next.js and CSS-in-JS/font pipelines can rely on inline styles.
  "style-src 'self' 'unsafe-inline'",
  // Dev tooling may rely on eval; keep it disabled in production.
  // Next.js Turbopack requires 'unsafe-inline' for inline scripts in dev mode
  [
    process.env.NODE_ENV === "production"
      ? "script-src 'self' 'unsafe-inline'"
      : "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
    analyticsEnabled ? analyticsHost : "",
  ]
    .filter(Boolean)
    .join(" "),
  // Supabase (Auth + PostgREST) runs over HTTPS/WSS.
  // Sentry error tracking (only when DSN is configured)
  [
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.ingest.sentry.io",
    analyticsEnabled ? analyticsHost : "",
  ]
    .filter(Boolean)
    .join(" "),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  ...(process.env.NODE_ENV === "production"
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  // Workspace packages ship raw TypeScript; Next compiles them like local source.
  transpilePackages: ["@unicebim/shared", "@unicebim/api-client"],
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "unavatar.io",
      },
    ],
  },
  async redirects() {
    return [
      {
        // The tool moved under the Turkish /araclar namespace; keep the old
        // URL working so nothing that already links to it breaks.
        source: "/tools/bill-splitter",
        destination: "/araclar/hesap-bolustur",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // The JSON API is consumed by the Expo mobile app (and Expo web in dev).
        // No credentials are ever allowed cross-origin, so `*` stays safe:
        // browsers only attach cookies when `Allow-Credentials` is set.
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, POST, PATCH, PUT, DELETE, OPTIONS" },
          {
            key: "Access-Control-Allow-Headers",
            value: "Authorization, Content-Type, X-Request-Id",
          },
          { key: "Access-Control-Max-Age", value: "86400" },
        ],
      },
    ];
  },
  // Configure Server Actions body size limit (default: 1MB, increase to 5MB for avatar uploads)
  experimental: {
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
};

// Wrap Next.js config with Sentry if DSN is configured
export default process.env.NEXT_PUBLIC_SENTRY_DSN
  ? withSentryConfig(nextConfig, {
      // Sentry options
      silent: true, // Suppresses source map uploading logs during build
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      // Only upload source maps in production builds
      widenClientFileUpload: true,
      tunnelRoute: "/monitoring",
      sourcemaps: {
        disable: true,
      },
      // Webpack options (moved from deprecated top-level options)
      webpack: {
        treeshake: {
          removeDebugLogging: true,
        },
        automaticVercelMonitors: true,
      },
    })
  : nextConfig;