import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Sans nonce pour garder les pages statiques : 'unsafe-inline' couvre les scripts d'hydratation de Next.
// frame-src : seuls les deux hébergeurs vidéo autorisés par VideoSource.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "media-src 'self'",
  "frame-src https://www.youtube-nocookie.com https://player.vimeo.com",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Langues : le français (défaut) est servi sans préfixe, l'anglais sous /en (app/[lang]).
  // Ajouter une route = ajouter sa réécriture ici. Tableau = « afterFiles » : appliqué avant les routes
  // dynamiques, donc /projects/x n'est pas pris pour la langue « projects ».
  async rewrites() {
    return [
      { source: "/", destination: "/fr" },
      { source: "/projects/:slug", destination: "/fr/projects/:slug" },
    ];
  },
  // Une seule URL par page : /fr/... renvoie vers l'adresse sans préfixe.
  async redirects() {
    return [
      { source: "/fr", destination: "/", permanent: true },
      { source: "/fr/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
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
