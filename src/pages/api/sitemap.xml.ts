import { NextApiRequest, NextApiResponse } from 'next';

// 静态页面列表
const staticPages = [
  { url: '', changefreq: 'daily', priority: '1.0' }, // 首页
  { url: 'convert', changefreq: 'weekly', priority: '0.9' },
  { url: 'glossary', changefreq: 'weekly', priority: '0.8' },
  { url: 'machines', changefreq: 'monthly', priority: '0.7' },
  { url: 'how-to', changefreq: 'weekly', priority: '0.8' },
  { url: 'compare', changefreq: 'monthly', priority: '0.7' },
  { url: 'about', changefreq: 'monthly', priority: '0.5' },
  { url: 'contact', changefreq: 'monthly', priority: '0.5' },
  { url: 'privacy', changefreq: 'yearly', priority: '0.3' },
  { url: 'terms', changefreq: 'yearly', priority: '0.3' }
];

// 转换工具页面
const convertPages = [
  'png-to-dst', 'png-to-pes', 'png-to-exp', 'png-to-jef',
  'jpg-to-dst', 'jpg-to-pes', 'jpg-to-exp', 'jpg-to-jef',
  'svg-to-dst', 'svg-to-pes', 'svg-to-exp', 'svg-to-jef',
  'gif-to-dst', 'gif-to-pes', 'webp-to-dst', 'webp-to-pes'
];

// 格式说明页面
const glossaryPages = [
  'dst', 'pes', 'exp', 'jef', 'vp3', 'emd', 'art', 'xxx', 
  'tap', 'u??', 'sew', 'phc', 'phx', 'csd', 'dat'
];

// 机型页面
const machinePages = [
  'brother', 'janome', 'tajima', 'melco', 'bernina', 'pfaff',
  'husqvarna', 'barudan', 'swf', 'happy', 'zsk', 'ricoma'
];

// 教程页面
const howToPages = [
  'png-to-embroidery', 'jpg-photo-embroidery', 'svg-logo-embroidery',
  'choose-embroidery-format', 'optimize-stitch-density', 
  'fix-bird-nest', 'prevent-thread-break', 'fabric-selection',
  'color-matching', 'hoop-selection', 'stabilizer-guide',
  'thread-tension-adjustment'
];

// 对比页面
const comparePages = [
  'stitchflow-vs-wilcom', 'stitchflow-vs-brother-pe-design',
  'stitchflow-vs-embird', 'stitchflow-vs-inkstitch',
  'dst-vs-pes', 'commercial-vs-home-embroidery',
  'online-vs-desktop-software'
];

function generateSitemap(baseUrl: string): string {
  const urls: string[] = [];

  // 添加静态页面
  staticPages.forEach(page => {
    urls.push(`
  <url>
    <loc>${baseUrl}/${page.url}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`);
  });

  // 添加转换工具页面
  convertPages.forEach(page => {
    urls.push(`
  <url>
    <loc>${baseUrl}/convert/${page}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`);
  });

  // 添加格式说明页面
  glossaryPages.forEach(page => {
    urls.push(`
  <url>
    <loc>${baseUrl}/glossary/${page}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`);
  });

  // 添加机型页面
  machinePages.forEach(brand => {
    urls.push(`
  <url>
    <loc>${baseUrl}/machines/${brand}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`);
  });

  // 添加教程页面
  howToPages.forEach(page => {
    urls.push(`
  <url>
    <loc>${baseUrl}/how-to/${page}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`);
  });

  // 添加对比页面
  comparePages.forEach(page => {
    urls.push(`
  <url>
    <loc>${baseUrl}/compare/${page}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`);
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${urls.join('')}
</urlset>`;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const baseUrl = process.env.NEXT_PUBLIC_WEB_URL || 'https://stitchflow.com';
  
  res.setHeader('Content-Type', 'text/xml');
  res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
  
  const sitemap = generateSitemap(baseUrl);
  res.write(sitemap);
  res.end();
}