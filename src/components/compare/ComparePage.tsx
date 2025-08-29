import { ReactNode } from 'react';
import Link from 'next/link';
import { CheckIcon, XMarkIcon, StarIcon } from '@heroicons/react/24/outline';
import SEOHead from '@/components/seo/SEOHead';
import StructuredData, { createSoftwareApplicationData } from '@/components/seo/StructuredData';
import Breadcrumbs, { createCompareBreadcrumbs } from '@/components/seo/Breadcrumbs';
import OptimizedImage, { ImagePresets } from '@/components/common/OptimizedImage';

interface ComparisonItem {
  name: string;
  logo?: string;
  website?: string;
  category: string;
  pricing: {
    free?: boolean;
    starting_price?: string;
    license_type: string;
  };
  features: Record<string, boolean | string>;
  pros: string[];
  cons: string[];
  best_for: string[];
  rating?: number;
}

interface ComparePageProps {
  title: string;
  description: string;
  items: ComparisonItem[];
  comparisonTable: Array<{
    feature: string;
    category: string;
    importance: 'high' | 'medium' | 'low';
    values: Record<string, boolean | string | number>;
  }>;
  conclusion?: ReactNode;
  buyingGuide?: Array<{
    title: string;
    content: string;
  }>;
  lastUpdated: string;
  faqs?: Array<{
    question: string;
    answer: string;
  }>;
}

export default function ComparePage({
  title,
  description,
  items,
  comparisonTable,
  conclusion,
  buyingGuide = [],
  lastUpdated,
  faqs = []
}: ComparePageProps) {
  const seoTitle = `${title} - 详细对比分析`;
  const seoDescription = `${description} 包含功能对比、价格分析、优缺点评估，帮您做出最佳选择。`;
  
  // 从标题中提取比较项目
  const compareMatch = title.match(/(.+)\s*vs\s*(.+)/i);
  const canonicalUrl = compareMatch 
    ? `https://stitchflow.com/compare/${compareMatch[1].toLowerCase().replace(/\s+/g, '-')}-vs-${compareMatch[2].toLowerCase().replace(/\s+/g, '-')}`
    : `https://stitchflow.com/compare/${title.toLowerCase().replace(/\s+/g, '-')}`;

  const structuredData = createSoftwareApplicationData({
    name: seoTitle,
    description: seoDescription,
    url: canonicalUrl,
    image: `/images/comparisons/${title.toLowerCase().replace(/\s+/g, '-')}.png`
  });

  const renderFeatureValue = (value: boolean | string | number) => {
    if (typeof value === 'boolean') {
      return value ? (
        <CheckIcon className="h-5 w-5 text-green-600" />
      ) : (
        <XMarkIcon className="h-5 w-5 text-red-500" />
      );
    }
    return <span>{value}</span>;
  };

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case 'high': return 'border-l-red-500 bg-red-50';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50';
      case 'low': return 'border-l-green-500 bg-green-50';
      default: return 'border-l-gray-500 bg-gray-50';
    }
  };

  return (
    <>
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords={`${items.map(item => item.name).join(',')},对比,评测,选择指南`}
        canonicalUrl={canonicalUrl}
        ogImage={`/images/comparisons/${title.toLowerCase().replace(/\s+/g, '-')}-og.png`}
      />
      
      <StructuredData data={structuredData} />
      
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={createCompareBreadcrumbs(title)} className="mb-8" />
          
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {title}
            </h1>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-4">
              {description}
            </p>
            <p className="text-sm text-gray-500">
              最后更新: {lastUpdated}
            </p>
          </div>

          {/* Quick Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {items.map((item, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm p-6 border">
                <div className="flex items-center mb-4">
                  {item.logo && (
                    <OptimizedImage
                      src={item.logo}
                      alt={`${item.name} Logo`}
                      width={40}
                      height={40}
                      className="rounded mr-3"
                    />
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
                    <span className="text-sm text-gray-500">{item.category}</span>
                  </div>
                </div>
                
                {item.rating && (
                  <div className="flex items-center mb-3">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <StarIcon
                          key={star}
                          className={`h-4 w-4 ${
                            star <= item.rating! ? 'text-yellow-400 fill-current' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="ml-2 text-sm text-gray-600">{item.rating}/5</span>
                  </div>
                )}
                
                <div className="mb-4">
                  <div className="text-sm text-gray-500 mb-1">价格</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {item.pricing.free ? '免费' : item.pricing.starting_price || '联系询价'}
                  </div>
                  <div className="text-xs text-gray-500">{item.pricing.license_type}</div>
                </div>
                
                <div className="mb-4">
                  <div className="text-sm font-medium text-gray-700 mb-2">最适合</div>
                  <div className="space-y-1">
                    {item.best_for.slice(0, 3).map((use, useIndex) => (
                      <div key={useIndex} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full inline-block mr-1">
                        {use}
                      </div>
                    ))}
                  </div>
                </div>
                
                {item.website && (
                  <Link
                    href={item.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    访问官网
                  </Link>
                )}
              </div>
            ))}
          </div>

          {/* Detailed Comparison Table */}
          <div className="bg-white rounded-lg shadow-sm mb-12">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-semibold text-gray-900">详细功能对比</h2>
              <p className="text-gray-600 mt-2">全面对比各项功能特性，帮您找到最适合的解决方案。</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-4 font-semibold text-gray-900 min-w-[200px]">功能特性</th>
                    {items.map((item, index) => (
                      <th key={index} className="text-center p-4 font-semibold text-gray-900 min-w-[150px]">
                        {item.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {comparisonTable.map((row, rowIndex) => (
                    <tr 
                      key={rowIndex} 
                      className={`hover:bg-gray-50 ${getImportanceColor(row.importance)} border-l-4`}
                    >
                      <td className="p-4">
                        <div className="font-medium text-gray-900">{row.feature}</div>
                        <div className="text-xs text-gray-500 mt-1">{row.category}</div>
                      </td>
                      {items.map((item, itemIndex) => (
                        <td key={itemIndex} className="p-4 text-center">
                          {renderFeatureValue(row.values[item.name] || false)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="p-4 bg-gray-50 border-t border-gray-200">
              <div className="flex items-center space-x-4 text-xs">
                <div className="flex items-center">
                  <div className="w-3 h-3 border-l-4 border-red-500 mr-2"></div>
                  <span>核心功能</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 border-l-4 border-yellow-500 mr-2"></div>
                  <span>重要功能</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 border-l-4 border-green-500 mr-2"></div>
                  <span>附加功能</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pros and Cons */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 mb-12">
            {items.map((item, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">{item.name}</h3>
                
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-green-800 mb-2">✅ 优点</h4>
                  <ul className="space-y-1">
                    {item.pros.map((pro, proIndex) => (
                      <li key={proIndex} className="text-sm text-gray-700 flex items-start">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                        {pro}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-red-800 mb-2">❌ 缺点</h4>
                  <ul className="space-y-1">
                    {item.cons.map((con, conIndex) => (
                      <li key={conIndex} className="text-sm text-gray-700 flex items-start">
                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
                        {con}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* Buying Guide */}
          {buyingGuide.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-8 mb-12">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">选择指南</h2>
              <div className="space-y-6">
                {buyingGuide.map((guide, index) => (
                  <div key={index}>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">{guide.title}</h3>
                    <div className="text-gray-700 leading-relaxed">
                      <div dangerouslySetInnerHTML={{ __html: guide.content }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Conclusion */}
          {conclusion && (
            <div className="bg-blue-50 rounded-lg p-8 mb-12 border-l-4 border-blue-500">
              <h2 className="text-2xl font-semibold text-blue-900 mb-4">总结建议</h2>
              <div className="text-blue-800 leading-relaxed">
                {conclusion}
              </div>
            </div>
          )}

          {/* FAQs */}
          {faqs.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">常见问题</h2>
              <div className="space-y-6">
                {faqs.map((faq, index) => (
                  <div key={index}>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{faq.question}</h3>
                    <div className="text-gray-700 leading-relaxed">
                      <div dangerouslySetInnerHTML={{ __html: faq.answer }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}