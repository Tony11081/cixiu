import Link from 'next/link';
import { ArrowRightIcon, PhotoIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import SEOHead from '@/components/seo/SEOHead';
import StructuredData, { createSoftwareApplicationData } from '@/components/seo/StructuredData';
import Breadcrumbs from '@/components/seo/Breadcrumbs';

const conversionTools = [
  {
    id: 'png-to-dst',
    title: 'PNG 转 DST',
    description: '将PNG图片转换为DST商业刺绣格式，适用于Tajima、SWF等专业刺绣机',
    sourceFormat: 'PNG',
    targetFormat: 'DST',
    category: '商业刺绣',
    href: '/convert/png-to-dst',
    machines: ['Tajima', 'SWF', 'Happy'],
    icon: PhotoIcon
  },
  {
    id: 'png-to-pes', 
    title: 'PNG 转 PES',
    description: '将PNG图片转换为PES家用刺绣格式，适用于Brother、Babylock等家用机',
    sourceFormat: 'PNG',
    targetFormat: 'PES', 
    category: '家用刺绣',
    href: '/convert/png-to-pes',
    machines: ['Brother', 'Babylock'],
    icon: PhotoIcon
  },
  {
    id: 'jpg-to-dst',
    title: 'JPG 转 DST', 
    description: '将JPG照片转换为DST刺绣文件，智能处理照片细节和颜色过渡',
    sourceFormat: 'JPG',
    targetFormat: 'DST',
    category: '照片刺绣',
    href: '/convert/jpg-to-dst', 
    machines: ['Tajima', 'ZSK', 'Barudan'],
    icon: PhotoIcon
  },
  {
    id: 'jpg-to-pes',
    title: 'JPG 转 PES',
    description: '将JPG照片转换为PES格式，适合家用机制作照片刺绣作品',
    sourceFormat: 'JPG', 
    targetFormat: 'PES',
    category: '照片刺绣',
    href: '/convert/jpg-to-pes',
    machines: ['Brother', 'Janome'],
    icon: PhotoIcon
  },
  {
    id: 'svg-to-dst',
    title: 'SVG 转 DST',
    description: '将SVG矢量图转换为DST格式，完美保持图形清晰度，适合标志刺绣',
    sourceFormat: 'SVG',
    targetFormat: 'DST', 
    category: '矢量刺绣',
    href: '/convert/svg-to-dst',
    machines: ['Tajima', 'Melco'], 
    icon: DocumentTextIcon
  },
  {
    id: 'svg-to-pes',
    title: 'SVG 转 PES',
    description: '将SVG矢量图转换为PES格式，家用机也能制作专业水准的标志刺绣',
    sourceFormat: 'SVG',
    targetFormat: 'PES',
    category: '矢量刺绣', 
    href: '/convert/svg-to-pes',
    machines: ['Brother', 'Babylock'],
    icon: DocumentTextIcon
  },
  {
    id: 'png-to-exp',
    title: 'PNG 转 EXP',
    description: '将PNG图片转换为EXP工业刺绣格式，适用于Melco、Bernina等工业机',
    sourceFormat: 'PNG',
    targetFormat: 'EXP',
    category: '工业刺绣',
    href: '/convert/png-to-exp', 
    machines: ['Melco', 'Bernina'],
    icon: PhotoIcon
  },
  {
    id: 'png-to-jef',
    title: 'PNG 转 JEF',
    description: '将PNG图片转换为JEF格式，专为Janome、Elna等机型优化',
    sourceFormat: 'PNG',
    targetFormat: 'JEF',
    category: '家用刺绣',
    href: '/convert/png-to-jef',
    machines: ['Janome', 'Elna'], 
    icon: PhotoIcon
  }
];

const categories = [
  { name: '商业刺绣', color: 'blue', description: '适合批量生产和专业应用' },
  { name: '家用刺绣', color: 'green', description: '适合个人DIY和小批量定制' }, 
  { name: '工业刺绣', color: 'purple', description: '适合大规模工业生产' },
  { name: '照片刺绣', color: 'orange', description: '照片级细节的刺绣转换' },
  { name: '矢量刺绣', color: 'red', description: '标志和图标的精确刺绣' }
];

export default function ConvertIndexPage() {
  const seoTitle = '在线刺绣转换工具 - PNG/JPG/SVG转DST/PES/EXP/JEF格式';
  const seoDescription = '免费在线图片转刺绣文件工具，支持PNG、JPG、SVG转DST、PES、EXP、JEF等格式。AI智能优化，适配各大刺绣机品牌，专业质量保证。';

  const structuredData = createSoftwareApplicationData({
    name: seoTitle,
    description: seoDescription,
    url: 'https://stitchflow.com/convert',
    image: '/images/convert-tools-overview.png',
    isWebApp: true
  });

  const breadcrumbItems = [
    { name: '转换工具', href: '/convert', current: true }
  ];

  return (
    <>
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords="刺绣转换,PNG转DST,JPG转PES,SVG刺绣,在线转换工具,刺绣文件格式"
        canonicalUrl="https://stitchflow.com/convert"
        ogImage="/images/convert-tools-og.png"
      />
      
      <StructuredData data={structuredData} />

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={breadcrumbItems} className="mb-8" />
          
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              在线刺绣转换工具
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              AI驱动的专业刺绣文件转换，支持多种图片格式转换为主流刺绣机格式。
              一键转换，专业品质，完全免费。
            </p>
          </div>

          {/* Categories */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">按类别选择</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {categories.map((category) => {
                const categoryTools = conversionTools.filter(tool => tool.category === category.name);
                const colorClasses = {
                  blue: 'bg-blue-50 border-blue-200 text-blue-800',
                  green: 'bg-green-50 border-green-200 text-green-800', 
                  purple: 'bg-purple-50 border-purple-200 text-purple-800',
                  orange: 'bg-orange-50 border-orange-200 text-orange-800',
                  red: 'bg-red-50 border-red-200 text-red-800'
                };
                
                return (
                  <div
                    key={category.name}
                    className={`p-4 rounded-lg border ${colorClasses[category.color as keyof typeof colorClasses]} text-center`}
                  >
                    <div className="font-medium text-sm mb-1">{category.name}</div>
                    <div className="text-xs opacity-75 mb-2">{category.description}</div>
                    <div className="text-xs font-mono">{categoryTools.length} 个工具</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Conversion Tools Grid */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">全部转换工具</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {conversionTools.map((tool) => {
                const IconComponent = tool.icon;
                return (
                  <Link
                    key={tool.id}
                    href={tool.href}
                    className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200 p-6 group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <IconComponent className="h-8 w-8 text-blue-600 mr-3" />
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                            {tool.title}
                          </h3>
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                            {tool.category}
                          </span>
                        </div>
                      </div>
                      <ArrowRightIcon className="h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {tool.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-500">
                        支持: {tool.machines.join(', ')}
                      </div>
                      <div className="text-xs font-mono text-blue-600">
                        {tool.sourceFormat} → {tool.targetFormat}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Features Section */}
          <div className="bg-white rounded-lg shadow-sm p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">为什么选择 StitchFlow？</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <PhotoIcon className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">AI智能转换</h3>
                <p className="text-gray-600 text-sm">
                  先进的AI算法自动优化颜色、密度和针法，确保专业级刺绣质量。
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <DocumentTextIcon className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">多格式支持</h3>
                <p className="text-gray-600 text-sm">
                  支持DST、PES、EXP、JEF等主流格式，兼容各大刺绣机品牌。
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ArrowRightIcon className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">即时转换</h3>
                <p className="text-gray-600 text-sm">
                  云端处理，无需安装软件，上传即转换，几分钟即可下载成品。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}