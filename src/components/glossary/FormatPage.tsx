import { ReactNode } from 'react';
import Link from 'next/link';
import { DocumentTextIcon, CpuChipIcon, ArrowDownTrayIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';
import SEOHead from '@/components/seo/SEOHead';
import StructuredData, { createSoftwareApplicationData } from '@/components/seo/StructuredData';
import Breadcrumbs, { createFormatBreadcrumbs } from '@/components/seo/Breadcrumbs';
import FAQ, { getFormatGlossaryFAQs } from '@/components/seo/FAQ';

interface FormatSpec {
  maxStitches: number;
  maxJumps: number;
  maxColors: number;
  fileSize: string;
  resolution: string;
  supports3D: boolean;
  supportsMetadata: boolean;
}

interface MachineCompatibility {
  brand: string;
  models: string[];
  notes?: string;
}

interface FormatPageProps {
  format: string;
  fullName: string;
  description: string;
  developer: string;
  yearIntroduced: number;
  primaryUse: string;
  specifications: FormatSpec;
  compatibleMachines: MachineCompatibility[];
  advantages: string[];
  limitations: string[];
  fileExample?: {
    url: string;
    name: string;
    size: string;
  };
  relatedFormats?: string[];
  technicalDetails?: ReactNode;
}

export default function FormatPage({
  format,
  fullName,
  description,
  developer,
  yearIntroduced,
  primaryUse,
  specifications,
  compatibleMachines,
  advantages,
  limitations,
  fileExample,
  relatedFormats = [],
  technicalDetails
}: FormatPageProps) {
  const seoTitle = `${format} 格式详解 - ${fullName}刺绣文件格式说明`;
  const seoDescription = `详细了解${format}(${fullName})刺绣文件格式：规格参数、兼容机型、优缺点分析。由${developer}开发，${primaryUse}的专业格式。`;
  const canonicalUrl = `https://stitchflow.com/glossary/${format.toLowerCase()}`;

  const structuredData = createSoftwareApplicationData({
    name: `${format} 刺绣文件格式`,
    description: seoDescription,
    url: canonicalUrl,
    image: `/images/formats/${format.toLowerCase()}-format.png`
  });

  return (
    <>
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords={`${format},${fullName},刺绣格式,刺绣文件,${developer},刺绣机兼容`}
        canonicalUrl={canonicalUrl}
        ogImage={`/images/formats/${format.toLowerCase()}-og.png`}
      />
      
      <StructuredData data={structuredData} />
      
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={createFormatBreadcrumbs(format)} className="mb-8" />
          
          {/* Hero Section */}
          <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-4">
                  <DocumentTextIcon className="h-10 w-10 text-blue-600 mr-4" />
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                      {format} 格式
                    </h1>
                    <p className="text-lg text-gray-600">{fullName}</p>
                  </div>
                </div>
                
                <p className="text-gray-700 mb-6 text-lg leading-relaxed">
                  {description}
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">开发商:</span>
                    <span className="ml-2 font-medium">{developer}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">推出年份:</span>
                    <span className="ml-2 font-medium">{yearIntroduced}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">主要用途:</span>
                    <span className="ml-2 font-medium">{primaryUse}</span>
                  </div>
                </div>
              </div>
              
              {fileExample && (
                <div className="ml-8 bg-gray-50 rounded-lg p-4 text-center">
                  <ArrowDownTrayIcon className="h-8 w-8 text-gray-600 mx-auto mb-2" />
                  <div className="text-sm text-gray-900 font-medium">{fileExample.name}</div>
                  <div className="text-xs text-gray-500 mb-3">{fileExample.size}</div>
                  <a
                    href={fileExample.url}
                    download
                    className="inline-block bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 transition-colors"
                  >
                    下载示例
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Technical Specifications */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <CpuChipIcon className="h-5 w-5 mr-2" />
                  技术规格
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-500">最大针数</div>
                    <div className="text-lg font-semibold text-gray-900">
                      {specifications.maxStitches.toLocaleString()} 针
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-500">最大跳针</div>
                    <div className="text-lg font-semibold text-gray-900">
                      {specifications.maxJumps.toLocaleString()}
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-500">最大颜色数</div>
                    <div className="text-lg font-semibold text-gray-900">
                      {specifications.maxColors} 色
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-500">典型文件大小</div>
                    <div className="text-lg font-semibold text-gray-900">
                      {specifications.fileSize}
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">坐标精度</span>
                    <span className="font-medium">{specifications.resolution}</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">3D 效果支持</span>
                    <span className={`font-medium ${specifications.supports3D ? 'text-green-600' : 'text-red-600'}`}>
                      {specifications.supports3D ? '支持' : '不支持'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">元数据支持</span>
                    <span className={`font-medium ${specifications.supportsMetadata ? 'text-green-600' : 'text-red-600'}`}>
                      {specifications.supportsMetadata ? '支持' : '不支持'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Advantages and Limitations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-green-800 mb-4">优势特点</h3>
                  <ul className="space-y-2">
                    {advantages.map((advantage, index) => (
                      <li key={index} className="flex items-start">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-gray-700 text-sm">{advantage}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-orange-800 mb-4">使用限制</h3>
                  <ul className="space-y-2">
                    {limitations.map((limitation, index) => (
                      <li key={index} className="flex items-start">
                        <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-gray-700 text-sm">{limitation}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Technical Details */}
              {technicalDetails && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">技术细节</h3>
                  {technicalDetails}
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Machine Compatibility */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Cog6ToothIcon className="h-5 w-5 mr-2" />
                  兼容机型
                </h3>
                
                <div className="space-y-4">
                  {compatibleMachines.map((machine, index) => (
                    <div key={index} className="border-l-4 border-blue-500 pl-4">
                      <div className="font-medium text-gray-900">{machine.brand}</div>
                      <div className="text-sm text-gray-600 mt-1">
                        {machine.models.join('、')}
                      </div>
                      {machine.notes && (
                        <div className="text-xs text-gray-500 mt-1">{machine.notes}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">快速转换</h3>
                <div className="space-y-3">
                  <Link
                    href={`/convert/png-to-${format.toLowerCase()}`}
                    className="block w-full bg-blue-600 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    PNG 转 {format}
                  </Link>
                  <Link
                    href={`/convert/jpg-to-${format.toLowerCase()}`}
                    className="block w-full bg-blue-600 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    JPG 转 {format}
                  </Link>
                  <Link
                    href={`/convert/svg-to-${format.toLowerCase()}`}
                    className="block w-full bg-blue-600 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    SVG 转 {format}
                  </Link>
                </div>
              </div>

              {/* Related Formats */}
              {relatedFormats.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">相关格式</h3>
                  <div className="space-y-2">
                    {relatedFormats.map((relatedFormat, index) => (
                      <Link
                        key={index}
                        href={`/glossary/${relatedFormat.toLowerCase()}`}
                        className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="font-medium text-gray-900">{relatedFormat} 格式</div>
                        <div className="text-sm text-gray-600">点击了解详情</div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* FAQ Section */}
          <FAQ 
            items={getFormatGlossaryFAQs(format)}
            title={`${format} 格式常见问题`}
          />
        </div>
      </div>
    </>
  );
}