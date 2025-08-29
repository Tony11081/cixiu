import Link from 'next/link';
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/24/outline';
import StructuredData, { createBreadcrumbData } from './StructuredData';

interface BreadcrumbItem {
  name: string;
  href: string;
  current?: boolean;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export default function Breadcrumbs({ items, className = '' }: BreadcrumbsProps) {
  // Prepare items for structured data
  const allItems = [
    { name: '首页', href: 'https://stitchflow.com' },
    ...items
  ];
  
  const structuredDataItems = allItems.map(item => ({
    name: item.name,
    url: item.href.startsWith('/') ? `https://stitchflow.com${item.href}` : item.href
  }));

  return (
    <>
      {/* Structured Data for Breadcrumbs */}
      <StructuredData data={createBreadcrumbData(structuredDataItems)} />
      
      {/* Visual Breadcrumbs */}
      <nav className={`flex ${className}`} aria-label="面包屑导航">
        <ol role="list" className="flex items-center space-x-2">
          {/* Home */}
          <li>
            <div>
              <Link 
                href="/" 
                className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                title="返回首页"
              >
                <HomeIcon className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">首页</span>
              </Link>
            </div>
          </li>
          
          {items.map((item, index) => (
            <li key={item.href}>
              <div className="flex items-center">
                <ChevronRightIcon className="h-4 w-4 text-gray-400 mx-2" aria-hidden="true" />
                {item.current ? (
                  <span 
                    className="text-sm font-medium text-gray-900"
                    aria-current="page"
                  >
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors duration-200"
                    title={`前往${item.name}`}
                  >
                    {item.name}
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

// Utility functions for common breadcrumb patterns
export const createConvertBreadcrumbs = (sourceFormat: string, targetFormat: string): BreadcrumbItem[] => [
  { name: '转换工具', href: '/convert' },
  { name: `${sourceFormat} 转 ${targetFormat}`, href: `/convert/${sourceFormat.toLowerCase()}-to-${targetFormat.toLowerCase()}`, current: true }
];

export const createFormatBreadcrumbs = (format: string): BreadcrumbItem[] => [
  { name: '格式说明', href: '/glossary' },
  { name: `${format} 格式`, href: `/glossary/${format.toLowerCase()}`, current: true }
];

export const createMachineBreadcrumbs = (brand: string, model?: string): BreadcrumbItem[] => {
  const breadcrumbs: BreadcrumbItem[] = [
    { name: '机型支持', href: '/machines' },
    { name: brand, href: `/machines/${brand.toLowerCase()}` }
  ];
  
  if (model) {
    breadcrumbs.push({ 
      name: model, 
      href: `/machines/${brand.toLowerCase()}/${model.toLowerCase()}`, 
      current: true 
    });
  } else {
    breadcrumbs[breadcrumbs.length - 1].current = true;
  }
  
  return breadcrumbs;
};

export const createHowToBreadcrumbs = (topic: string): BreadcrumbItem[] => [
  { name: '使用教程', href: '/how-to' },
  { name: topic, href: `/how-to/${topic.toLowerCase().replace(/\s+/g, '-')}`, current: true }
];

export const createCompareBreadcrumbs = (competitor: string): BreadcrumbItem[] => [
  { name: '产品对比', href: '/compare' },
  { name: `StitchFlow vs ${competitor}`, href: `/compare/stitchflow-vs-${competitor.toLowerCase()}`, current: true }
];