import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { ArrowDownTrayIcon, PhotoIcon, Cog6ToothIcon, EyeIcon } from '@heroicons/react/24/outline';
import SEOHead, { createSEOTitle, createSEODescription } from '@/components/seo/SEOHead';
import StructuredData, { createSoftwareApplicationData } from '@/components/seo/StructuredData';
import Breadcrumbs, { createConvertBreadcrumbs } from '@/components/seo/Breadcrumbs';
import FAQ, { getConvertToolFAQs } from '@/components/seo/FAQ';

interface ConvertToolPageProps {
  sourceFormat: string;
  targetFormat: string;
  title?: string;
  description?: string;
  supportedMachines?: string[];
  fabricTypes?: string[];
  exampleImages?: Array<{
    src: string;
    alt: string;
    title: string;
  }>;
  parameterTips?: Array<{
    title: string;
    description: string;
    value: string;
  }>;
  onConvert?: (file: File, params: any) => void;
}

export default function ConvertToolPage({
  sourceFormat,
  targetFormat,
  title,
  description,
  supportedMachines = [],
  fabricTypes = [],
  exampleImages = [],
  parameterTips = [],
  onConvert
}: ConvertToolPageProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [parameters, setParameters] = useState({
    fabricType: 'cotton',
    density: 4.0,
    stitchLength: 3.0,
    colorCount: 8,
    removeBackground: false
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024 // 10MB
  });

  const handleConvert = async () => {
    if (!selectedFile || !onConvert) return;
    
    setIsProcessing(true);
    try {
      await onConvert(selectedFile, parameters);
    } finally {
      setIsProcessing(false);
    }
  };

  // SEO data
  const seoTitle = title || createSEOTitle({
    sourceFormat,
    targetFormat,
    modifier: '在线',
    suffix: 'AI高质量刺绣文件生成'
  });

  const seoDescription = description || createSEODescription({
    action: `上传${sourceFormat}图片，AI自动转换为${targetFormat}刺绣文件`,
    formats: [targetFormat],
    features: ['颜色映射', '密度优化', '实时预览'],
    target: '专业刺绣和个人用户',
    quality: '支持多种面料和机型'
  });

  const canonicalUrl = `https://stitchflow.com/convert/${sourceFormat.toLowerCase()}-to-${targetFormat.toLowerCase()}`;

  // Structured data
  const structuredData = createSoftwareApplicationData({
    name: seoTitle,
    description: seoDescription,
    url: canonicalUrl,
    image: `/images/tools/${sourceFormat.toLowerCase()}-to-${targetFormat.toLowerCase()}-preview.png`,
    isWebApp: true
  });

  return (
    <>
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords={`${sourceFormat},${targetFormat},刺绣转换,在线工具,AI刺绣,数字化刺绣`}
        canonicalUrl={canonicalUrl}
        ogImage={`/images/tools/${sourceFormat.toLowerCase()}-to-${targetFormat.toLowerCase()}-og.png`}
      />
      
      <StructuredData data={structuredData} />
      
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <Breadcrumbs 
            items={createConvertBreadcrumbs(sourceFormat, targetFormat)}
            className="mb-8"
          />
          
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {sourceFormat} 转 {targetFormat} 在线转换
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              AI驱动的专业刺绣文件生成，支持多种面料优化和机型适配，
              从图片到可缝制{targetFormat}文件只需几分钟。
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
            {/* Upload Area */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <PhotoIcon className="h-5 w-5 mr-2" />
                  上传{sourceFormat}图片
                </h2>
                
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
                    isDragActive 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input {...getInputProps()} />
                  <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-4 text-lg font-medium text-gray-900">
                    {selectedFile ? selectedFile.name : `拖拽${sourceFormat}文件到这里`}
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    或点击选择文件 (最大10MB)
                  </p>
                </div>

                {/* Quick Examples */}
                {exampleImages.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-sm font-medium text-gray-900 mb-3">
                      或使用示例图片快速体验：
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                      {exampleImages.map((example, index) => (
                        <button
                          key={index}
                          className="relative group overflow-hidden rounded-lg border border-gray-200 hover:border-blue-500 transition-colors"
                          onClick={() => {
                            // Here you would load the example image as File
                            console.log('Load example:', example.src);
                          }}
                        >
                          <img
                            src={example.src}
                            alt={example.alt}
                            className="w-full h-24 object-cover group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity" />
                          <div className="absolute bottom-1 left-1 right-1">
                            <p className="text-xs text-white bg-black bg-opacity-50 px-1 py-0.5 rounded">
                              {example.title}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Preview Area */}
              {selectedFile && (
                <div className="mt-6 bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <EyeIcon className="h-5 w-5 mr-2" />
                    预览与下载
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">原始图片</h4>
                      <img
                        src={URL.createObjectURL(selectedFile)}
                        alt="原始图片预览"
                        className="w-full h-48 object-contain bg-gray-50 rounded-lg border"
                      />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">针迹预览</h4>
                      <div className="w-full h-48 bg-gray-100 rounded-lg border flex items-center justify-center">
                        <p className="text-gray-500">处理后显示针迹预览</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex justify-center">
                    <button
                      onClick={handleConvert}
                      disabled={isProcessing}
                      className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center"
                    >
                      {isProcessing ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          处理中...
                        </>
                      ) : (
                        <>
                          <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                          生成 {targetFormat} 文件
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Parameters Panel */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Cog6ToothIcon className="h-5 w-5 mr-2" />
                  参数设置
                </h3>
                
                <div className="space-y-4">
                  {/* Fabric Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      面料类型
                    </label>
                    <select
                      value={parameters.fabricType}
                      onChange={(e) => setParameters({...parameters, fabricType: e.target.value})}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="cotton">棉质</option>
                      <option value="denim">牛仔</option>
                      <option value="silk">丝绸</option>
                      <option value="knit">针织</option>
                      <option value="leather">皮革</option>
                    </select>
                  </div>

                  {/* Density */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      针迹密度: {parameters.density}/mm
                    </label>
                    <input
                      type="range"
                      min="2"
                      max="6"
                      step="0.1"
                      value={parameters.density}
                      onChange={(e) => setParameters({...parameters, density: parseFloat(e.target.value)})}
                      className="w-full"
                    />
                  </div>

                  {/* Color Count */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      颜色数量: {parameters.colorCount}
                    </label>
                    <input
                      type="range"
                      min="2"
                      max="16"
                      step="1"
                      value={parameters.colorCount}
                      onChange={(e) => setParameters({...parameters, colorCount: parseInt(e.target.value)})}
                      className="w-full"
                    />
                  </div>

                  {/* Remove Background */}
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="removeBackground"
                      checked={parameters.removeBackground}
                      onChange={(e) => setParameters({...parameters, removeBackground: e.target.checked})}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="removeBackground" className="ml-2 block text-sm text-gray-700">
                      自动移除背景
                    </label>
                  </div>
                </div>
              </div>

              {/* Machine Compatibility */}
              {supportedMachines.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    兼容机型
                  </h3>
                  <div className="space-y-2">
                    {supportedMachines.map((machine, index) => (
                      <div key={index} className="flex items-center text-sm text-gray-700">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                        {machine}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Parameter Tips */}
              {parameterTips.length > 0 && (
                <div className="bg-blue-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-blue-900 mb-4">
                    参数建议
                  </h3>
                  <div className="space-y-3">
                    {parameterTips.map((tip, index) => (
                      <div key={index} className="text-sm">
                        <div className="font-medium text-blue-900">{tip.title}</div>
                        <div className="text-blue-700 mt-1">{tip.description}</div>
                        <div className="font-mono text-blue-800 bg-blue-100 px-2 py-1 rounded text-xs mt-1 inline-block">
                          {tip.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* FAQ Section */}
          <FAQ 
            items={getConvertToolFAQs(sourceFormat, targetFormat)}
            className="mb-16"
          />
        </div>
      </div>
    </>
  );
}