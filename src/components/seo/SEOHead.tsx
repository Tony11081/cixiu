import Head from 'next/head';

interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'product';
  ogTitle?: string;
  ogDescription?: string;
  twitterCard?: 'summary' | 'summary_large_image' | 'app' | 'player';
  noindex?: boolean;
  nofollow?: boolean;
  hreflang?: Array<{ lang: string; url: string }>;
}

export default function SEOHead({
  title,
  description,
  keywords,
  canonicalUrl,
  ogImage = '/images/og-image.png',
  ogType = 'website',
  ogTitle,
  ogDescription,
  twitterCard = 'summary_large_image',
  noindex = false,
  nofollow = false,
  hreflang = []
}: SEOHeadProps) {
  const fullTitle = title.includes('StitchFlow') ? title : `${title} | StitchFlow`;
  const finalOgTitle = ogTitle || fullTitle;
  const finalOgDescription = ogDescription || description;
  
  const robotsContent = [
    noindex ? 'noindex' : 'index',
    nofollow ? 'nofollow' : 'follow'
  ].join(',');

  return (
    <Head>
      {/* Basic meta tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="robots" content={robotsContent} />
      
      {/* Canonical URL */}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      
      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={finalOgTitle} />
      <meta property="og:description" content={finalOgDescription} />
      <meta property="og:image" content={ogImage} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:site_name" content="StitchFlow" />
      <meta property="og:locale" content="zh_CN" />
      
      {/* Twitter Card */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={finalOgTitle} />
      <meta name="twitter:description" content={finalOgDescription} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:site" content="@StitchFlow" />
      
      {/* Hreflang tags */}
      {hreflang.map((lang, index) => (
        <link
          key={index}
          rel="alternate"
          hrefLang={lang.lang}
          href={lang.url}
        />
      ))}
      
      {/* Additional meta tags for embroidery/design tools */}
      <meta name="application-name" content="StitchFlow" />
      <meta name="author" content="StitchFlow Team" />
      <meta name="generator" content="StitchFlow AI Embroidery Platform" />
      
      {/* Mobile optimization */}
      <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
      <meta name="format-detection" content="telephone=no" />
      
      {/* Theme color */}
      <meta name="theme-color" content="#2563eb" />
      <meta name="msapplication-TileColor" content="#2563eb" />
      
      {/* Preconnect to external domains */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    </Head>
  );
}

// Utility function for creating SEO-optimized titles
export const createSEOTitle = (parts: {
  action?: string; // 例如: "转换", "生成", "优化"
  sourceFormat?: string; // 例如: "PNG", "JPG"
  targetFormat?: string; // 例如: "DST", "PES"
  modifier?: string; // 例如: "在线", "免费", "高质量"
  machineType?: string; // 例如: "Brother", "Janome"
  suffix?: string; // 例如: "AI刺绣文件生成"
}): string => {
  const titleParts: string[] = [];
  
  if (parts.sourceFormat && parts.targetFormat) {
    titleParts.push(`${parts.sourceFormat} 转 ${parts.targetFormat}`);
  }
  
  if (parts.modifier) {
    titleParts.push(parts.modifier);
  }
  
  if (parts.machineType) {
    titleParts.push(`适配 ${parts.machineType}`);
  }
  
  if (parts.suffix) {
    titleParts.push(parts.suffix);
  } else {
    titleParts.push('AI 刺绣文件生成');
  }
  
  return titleParts.join('｜');
};

// Utility function for creating SEO-optimized descriptions
export const createSEODescription = (parts: {
  action: string;
  formats?: string[];
  features?: string[];
  target?: string;
  quality?: string;
}): string => {
  let description = parts.action;
  
  if (parts.formats && parts.formats.length > 0) {
    description += `，支持${parts.formats.join('、')}格式`;
  }
  
  if (parts.features && parts.features.length > 0) {
    description += `。${parts.features.join('、')}`;
  }
  
  if (parts.target) {
    description += `，适合${parts.target}使用`;
  }
  
  if (parts.quality) {
    description += `，${parts.quality}`;
  }
  
  return description + '。';
};