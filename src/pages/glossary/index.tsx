import Link from 'next/link';
import { DocumentTextIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import SEOHead from '@/components/seo/SEOHead';
import StructuredData, { createSoftwareApplicationData } from '@/components/seo/StructuredData';
import Breadcrumbs from '@/components/seo/Breadcrumbs';

const embroideryFormats = [
  {
    format: 'DST',
    fullName: 'Tajima DST',
    description: '最通用的商业刺绣格式，几乎所有刺绣机都支持',
    category: '商业标准',
    maxStitches: '1,000,000',
    primaryMachines: ['Tajima', 'SWF', 'Happy'],
    href: '/glossary/dst',
    color: 'blue'
  },
  {
    format: 'PES',
    fullName: 'Brother PES',
    description: 'Brother家用刺绣机专用格式，功能丰富',
    category: '家用主流',
    maxStitches: '100,000',
    primaryMachines: ['Brother', 'Babylock'],
    href: '/glossary/pes',
    color: 'green'
  },
  {
    format: 'EXP',
    fullName: 'Melco EXP',
    description: '工业级高速刺绣格式，性能优化',
    category: '工业专用',
    maxStitches: '500,000',
    primaryMachines: ['Melco', 'Bernina'],
    href: '/glossary/exp',
    color: 'purple'
  },
  {
    format: 'JEF',
    fullName: 'Janome JEF',
    description: 'Janome专用格式，稳定可靠',
    category: '家用专业',
    maxStitches: '200,000',
    primaryMachines: ['Janome', 'Elna'],
    href: '/glossary/jef',
    color: 'orange'
  },
  {
    format: 'VP3',
    fullName: 'Husqvarna VP3',
    description: 'Husqvarna Viking专用格式',
    category: '北欧品质',
    maxStitches: '1,000,000',
    primaryMachines: ['Husqvarna', 'Pfaff'],
    href: '/glossary/vp3',
    color: 'red'
  },
  {
    format: 'EMD',
    fullName: 'Embird EMD',
    description: '多功能刺绣格式，支持分层设计',
    category: '设计软件',
    maxStitches: '无限制',
    primaryMachines: ['通用软件格式'],
    href: '/glossary/emd',
    color: 'indigo'
  }
];

const categories = [
  {
    name: '商业标准',
    description: '工业和商业刺绣的行业标准格式',
    formats: ['DST', 'TAP'],
    color: 'blue'
  },
  {
    name: '家用主流', 
    description: '家用刺绣机最常用的格式',
    formats: ['PES', 'JEF', 'VP3'],
    color: 'green'
  },
  {
    name: '工业专用',
    description: '大规模生产和高速刺绣格式',
    formats: ['EXP', 'U??'],
    color: 'purple'
  },
  {
    name: '设计软件',
    description: '设计软件专用的可编辑格式',
    formats: ['EMD', 'ART'],
    color: 'indigo'
  }
];

const comparisonTable = [
  {
    aspect: '兼容性',
    DST: '★★★★★',
    PES: '★★★☆☆',
    EXP: '★★★☆☆',
    JEF: '★★☆☆☆'
  },
  {
    aspect: '功能完整性',
    DST: '★★☆☆☆',
    PES: '★★★★☆',
    EXP: '★★★☆☆',
    JEF: '★★★★☆'
  },
  {
    aspect: '文件大小',
    DST: '★★★★☆',
    PES: '★★★☆☆',
    EXP: '★★★★★',
    JEF: '★★★☆☆'
  },
  {
    aspect: '处理速度',
    DST: '★★★★★',
    PES: '★★★☆☆',
    EXP: '★★★★★',
    JEF: '★★★☆☆'
  }
];

export default function GlossaryIndexPage() {
  const seoTitle = '刺绣文件格式大全 - DST/PES/EXP/JEF格式详解';
  const seoDescription = '全面了解主流刺绣文件格式：DST、PES、EXP、JEF等。包含格式规格、兼容机型、优缺点对比，帮您选择最适合的刺绣格式。';

  const structuredData = createSoftwareApplicationData({
    name: seoTitle,
    description: seoDescription,
    url: 'https://stitchflow.com/glossary',
    image: '/images/embroidery-formats-guide.png'
  });

  const breadcrumbItems = [
    { name: '格式说明', href: '/glossary', current: true }
  ];

  return (
    <>
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords="刺绣格式,DST,PES,EXP,JEF,刺绣文件,格式对比,兼容性"
        canonicalUrl="https://stitchflow.com/glossary"
        ogImage="/images/formats-guide-og.png"
      />
      
      <StructuredData data={structuredData} />

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={breadcrumbItems} className="mb-8" />
          
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              刺绣文件格式大全
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              深入了解各种刺绣文件格式的特点、规格和适用场景，
              为您的刺绣项目选择最合适的格式。
            </p>
          </div>

          {/* Format Categories */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">按类别分类</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((category) => {
                const colorClasses = {
                  blue: 'bg-blue-50 border-blue-200',
                  green: 'bg-green-50 border-green-200',
                  purple: 'bg-purple-50 border-purple-200',
                  indigo: 'bg-indigo-50 border-indigo-200'
                };
                
                return (
                  <div
                    key={category.name}
                    className={`p-6 rounded-lg border ${colorClasses[category.color as keyof typeof colorClasses]}`}
                  >
                    <h3 className="font-semibold text-gray-900 mb-2">{category.name}</h3>
                    <p className="text-sm text-gray-600 mb-3">{category.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {category.formats.map((format) => (
                        <span
                          key={format}
                          className="text-xs bg-white px-2 py-1 rounded border font-mono"
                        >
                          {format}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Format Cards */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">主流格式详解</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {embroideryFormats.map((format) => {
                const colorClasses = {
                  blue: 'border-blue-500 text-blue-700',
                  green: 'border-green-500 text-green-700',
                  purple: 'border-purple-500 text-purple-700',
                  orange: 'border-orange-500 text-orange-700',
                  red: 'border-red-500 text-red-700',
                  indigo: 'border-indigo-500 text-indigo-700'
                };

                return (
                  <Link
                    key={format.format}
                    href={format.href}
                    className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200 p-6 group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <DocumentTextIcon className="h-8 w-8 text-gray-600 mr-3" />
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                            {format.format}
                          </h3>
                          <p className="text-sm text-gray-500">{format.fullName}</p>
                        </div>
                      </div>
                      <ArrowRightIcon className="h-5 w-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {format.description}
                    </p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">分类:</span>
                        <span className={`font-medium border-l-2 pl-2 ${colorClasses[format.color as keyof typeof colorClasses]}`}>
                          {format.category}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">最大针数:</span>
                        <span className="font-mono text-gray-900">{format.maxStitches}</span>
                      </div>
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      主要机型: {format.primaryMachines.join(', ')}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Comparison Table */}
          <div className="bg-white rounded-lg shadow-sm p-8 mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">格式对比表</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left p-4 font-semibold text-gray-900">对比项目</th>
                    <th className="text-center p-4 font-semibold text-blue-600">DST</th>
                    <th className="text-center p-4 font-semibold text-green-600">PES</th>
                    <th className="text-center p-4 font-semibold text-purple-600">EXP</th>
                    <th className="text-center p-4 font-semibold text-orange-600">JEF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {comparisonTable.map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-900">{row.aspect}</td>
                      <td className="p-4 text-center text-blue-600">{row.DST}</td>
                      <td className="p-4 text-center text-green-600">{row.PES}</td>
                      <td className="p-4 text-center text-purple-600">{row.EXP}</td>
                      <td className="p-4 text-center text-orange-600">{row.JEF}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-gray-500 mt-4">
              ★★★★★ 优秀 | ★★★★☆ 良好 | ★★★☆☆ 一般 | ★★☆☆☆ 较差 | ★☆☆☆☆ 差
            </p>
          </div>

          {/* Quick Reference */}
          <div className="bg-white rounded-lg shadow-sm p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">快速参考指南</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <DocumentTextIcon className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">商业应用</h3>
                <p className="text-sm text-gray-600 mb-3">
                  大批量生产，多品牌兼容
                </p>
                <Link
                  href="/glossary/dst"
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  推荐 DST 格式 →
                </Link>
              </div>
              
              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <DocumentTextIcon className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">家用刺绣</h3>
                <p className="text-sm text-gray-600 mb-3">
                  个人DIY，功能丰富
                </p>
                <Link
                  href="/glossary/pes"
                  className="text-green-600 hover:text-green-700 text-sm font-medium"
                >
                  推荐 PES 格式 →
                </Link>
              </div>
              
              <div className="text-center">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <DocumentTextIcon className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">工业生产</h3>
                <p className="text-sm text-gray-600 mb-3">
                  高速刺绣，性能优化
                </p>
                <Link
                  href="/glossary/exp"
                  className="text-purple-600 hover:text-purple-700 text-sm font-medium"
                >
                  推荐 EXP 格式 →
                </Link>
              </div>
              
              <div className="text-center">
                <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                  <DocumentTextIcon className="h-8 w-8 text-orange-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">专业设计</h3>
                <p className="text-sm text-gray-600 mb-3">
                  精细控制，稳定可靠
                </p>
                <Link
                  href="/glossary/jef"
                  className="text-orange-600 hover:text-orange-700 text-sm font-medium"
                >
                  推荐 JEF 格式 →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}