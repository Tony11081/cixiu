import Head from 'next/head';

interface HrefLangLink {
  lang: string;
  url: string;
}

interface HrefLangLinksProps {
  currentPath: string;
  supportedLanguages?: string[];
}

// 支持的语言配置
const SUPPORTED_LANGUAGES = [
  { code: 'zh-CN', domain: '', name: '中文简体' },
  { code: 'en', domain: '/en', name: 'English' },
  { code: 'es', domain: '/es', name: 'Español' },
  { code: 'pt-BR', domain: '/pt-br', name: 'Português (Brasil)' },
  { code: 'de', domain: '/de', name: 'Deutsch' },
  { code: 'fr', domain: '/fr', name: 'Français' },
  { code: 'ja', domain: '/ja', name: '日本語' },
  { code: 'ko', domain: '/ko', name: '한국어' }
];

export default function HrefLangLinks({ 
  currentPath, 
  supportedLanguages = ['zh-CN', 'en'] 
}: HrefLangLinksProps) {
  const baseUrl = process.env.NEXT_PUBLIC_WEB_URL || 'https://stitchflow.com';
  
  // 生成hreflang链接
  const generateHrefLangLinks = (): HrefLangLink[] => {
    const links: HrefLangLink[] = [];
    
    // 清理路径，移除语言前缀
    const cleanPath = currentPath.replace(/^\/(en|es|pt-br|de|fr|ja|ko)/, '') || '';
    
    // 为每种支持的语言生成链接
    SUPPORTED_LANGUAGES
      .filter(lang => supportedLanguages.includes(lang.code))
      .forEach(lang => {
        const url = `${baseUrl}${lang.domain}${cleanPath}`;
        links.push({
          lang: lang.code,
          url
        });
      });
    
    // 添加x-default链接（指向中文版本）
    if (supportedLanguages.includes('zh-CN')) {
      links.push({
        lang: 'x-default',
        url: `${baseUrl}${cleanPath}`
      });
    }
    
    return links;
  };

  const hrefLangLinks = generateHrefLangLinks();

  return (
    <Head>
      {hrefLangLinks.map((link, index) => (
        <link
          key={index}
          rel="alternate"
          hrefLang={link.lang}
          href={link.url}
        />
      ))}
    </Head>
  );
}

// 页面类型的语言支持配置
export const PAGE_LANGUAGE_SUPPORT = {
  // 转换工具 - 优先支持多语言
  convert: ['zh-CN', 'en', 'es', 'pt-BR', 'de', 'fr', 'ja'],
  
  // 格式说明 - 技术性内容，重点语言
  glossary: ['zh-CN', 'en', 'es', 'de', 'ja'],
  
  // 机型兼容 - 按品牌分布的语言
  machines: ['zh-CN', 'en', 'es', 'de', 'fr', 'ja'],
  
  // 教程内容 - 基础语言
  howto: ['zh-CN', 'en', 'es'],
  
  // 对比页面 - 主要市场语言
  compare: ['zh-CN', 'en', 'es', 'de'],
  
  // 首页和基础页面 - 全语言支持
  home: ['zh-CN', 'en', 'es', 'pt-BR', 'de', 'fr', 'ja', 'ko']
};

// 根据页面路径自动确定语言支持
export function getLanguageSupportForPath(path: string): string[] {
  if (path.startsWith('/convert')) return PAGE_LANGUAGE_SUPPORT.convert;
  if (path.startsWith('/glossary')) return PAGE_LANGUAGE_SUPPORT.glossary;
  if (path.startsWith('/machines')) return PAGE_LANGUAGE_SUPPORT.machines;
  if (path.startsWith('/how-to')) return PAGE_LANGUAGE_SUPPORT.howto;
  if (path.startsWith('/compare')) return PAGE_LANGUAGE_SUPPORT.compare;
  if (path === '/') return PAGE_LANGUAGE_SUPPORT.home;
  
  // 默认支持中英文
  return ['zh-CN', 'en'];
}

// 语言切换组件
interface LanguageSwitcherProps {
  currentPath: string;
  currentLang: string;
  className?: string;
}

export function LanguageSwitcher({ 
  currentPath, 
  currentLang, 
  className = '' 
}: LanguageSwitcherProps) {
  const supportedLanguages = getLanguageSupportForPath(currentPath);
  const availableLanguages = SUPPORTED_LANGUAGES.filter(lang => 
    supportedLanguages.includes(lang.code)
  );

  if (availableLanguages.length <= 1) return null;

  return (
    <div className={`language-switcher ${className}`}>
      <select
        value={currentLang}
        onChange={(e) => {
          const selectedLang = e.target.value;
          const targetLang = SUPPORTED_LANGUAGES.find(lang => lang.code === selectedLang);
          if (targetLang) {
            const cleanPath = currentPath.replace(/^\/(en|es|pt-br|de|fr|ja|ko)/, '') || '';
            const newUrl = `${targetLang.domain}${cleanPath}`;
            window.location.href = newUrl;
          }
        }}
        className="text-sm border border-gray-300 rounded px-2 py-1 bg-white"
        title="选择语言 / Select Language"
      >
        {availableLanguages.map(lang => (
          <option key={lang.code} value={lang.code}>
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
}

// 语言信息工具函数
export const LanguageUtils = {
  // 获取当前语言信息
  getCurrentLanguage: (path: string) => {
    const langMatch = path.match(/^\/(en|es|pt-br|de|fr|ja|ko)/);
    return langMatch ? langMatch[1] : 'zh-CN';
  },
  
  // 检查路径是否支持指定语言
  isLanguageSupported: (path: string, lang: string) => {
    const supported = getLanguageSupportForPath(path);
    return supported.includes(lang);
  },
  
  // 获取本地化的页面标题
  getLocalizedTitle: (baseTitleKey: string, lang: string) => {
    const titles: Record<string, Record<string, string>> = {
      'convert.title': {
        'zh-CN': '在线刺绣转换工具',
        'en': 'Online Embroidery Converter',
        'es': 'Convertidor de Bordado en Línea',
        'de': 'Online-Stickerei-Konverter',
        'fr': 'Convertisseur de Broderie en Ligne',
        'ja': 'オンライン刺繍コンバーター'
      },
      'glossary.title': {
        'zh-CN': '刺绣文件格式大全',
        'en': 'Embroidery File Formats Guide',
        'es': 'Guía de Formatos de Bordado',
        'de': 'Stickerei-Dateiformate Leitfaden',
        'fr': 'Guide des Formats de Broderie',
        'ja': '刺繍ファイル形式ガイド'
      }
    };
    
    return titles[baseTitleKey]?.[lang] || titles[baseTitleKey]?.['zh-CN'] || baseTitleKey;
  }
};