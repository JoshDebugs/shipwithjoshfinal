/**
 * The site's canonical origin. Vercel sets VERCEL_PROJECT_PRODUCTION_URL to the
 * production domain once a custom domain is attached; until then it falls back
 * to the *.vercel.app deployment. Used for metadata, the sitemap and robots.
 */
export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://shipwithjosh.vercel.app";
