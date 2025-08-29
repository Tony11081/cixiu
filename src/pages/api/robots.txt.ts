import { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const baseUrl = process.env.NEXT_PUBLIC_WEB_URL || 'https://stitchflow.com';
  
  const robots = `# StitchFlow Robots.txt
# https://stitchflow.com/robots.txt

User-agent: *
Allow: /

# Sitemap location
Sitemap: ${baseUrl}/api/sitemap.xml
Sitemap: ${baseUrl}/api/sitemap-images.xml

# Allow all major search engines
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: Slurp
Allow: /

User-agent: DuckDuckBot
Allow: /

User-agent: Baiduspider
Allow: /

User-agent: YandexBot
Allow: /

User-agent: facebookexternalhit
Allow: /

User-agent: Twitterbot
Allow: /

# Disallow admin and API routes (except public APIs)
Disallow: /admin/
Disallow: /api/auth/
Disallow: /api/user/
Disallow: /api/embroidery/upload
Disallow: /api/embroidery/status/
Disallow: /api/embroidery/download/

# Allow public API endpoints for SEO
Allow: /api/sitemap.xml
Allow: /api/robots.txt
Allow: /api/embroidery/metrics

# Disallow temporary and test pages
Disallow: /test/
Disallow: /tmp/
Disallow: /_next/
Disallow: /static/

# Allow images and assets
Allow: /images/
Allow: /icons/
Allow: /assets/

# Crawl delay for different bots
Crawl-delay: 1

# Specific crawl delays for heavy crawlers
User-agent: Baiduspider
Crawl-delay: 5

User-agent: SemrushBot
Crawl-delay: 10

User-agent: AhrefsBot
Crawl-delay: 10

User-agent: MJ12bot
Disallow: /

# Block unwanted bots
User-agent: SemrushBot
Disallow: /api/

User-agent: AhrefsBot
Disallow: /api/

User-agent: MegaIndex
Disallow: /

User-agent: dotbot
Disallow: /

# Additional information
# Contact: support@stitchflow.com
# Preferred crawling times: 02:00-06:00 UTC (low traffic)
`;

  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
  res.send(robots);
}