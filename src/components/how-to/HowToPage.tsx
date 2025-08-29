import { ReactNode } from 'react';
import Link from 'next/link';
import { ClockIcon, UserIcon, TagIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import SEOHead from '@/components/seo/SEOHead';
import StructuredData, { createHowToData } from '@/components/seo/StructuredData';
import Breadcrumbs, { createHowToBreadcrumbs } from '@/components/seo/Breadcrumbs';
import OptimizedImage, { ImagePresets } from '@/components/common/OptimizedImage';

interface HowToStep {
  title: string;
  content: string;
  image?: {
    src: string;
    alt: string;
  };
  tips?: string[];
  warnings?: string[];
}

interface RelatedTutorial {
  title: string;
  description: string;
  href: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
}

interface HowToPageProps {
  title: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
  lastUpdated: string;
  author: string;
  tags: string[];
  steps: HowToStep[];
  prerequisites?: string[];
  materials?: string[];
  troubleshooting?: Array<{
    problem: string;
    solution: string;
  }>;
  relatedTutorials?: RelatedTutorial[];
  videoUrl?: string;
  downloadableResources?: Array<{
    title: string;
    description: string;
    url: string;
    type: string;
  }>;
}

export default function HowToPage({
  title,
  description,
  category,
  difficulty,
  estimatedTime,
  lastUpdated,
  author,
  tags,
  steps,
  prerequisites = [],
  materials = [],
  troubleshooting = [],
  relatedTutorials = [],
  videoUrl,
  downloadableResources = []
}: HowToPageProps) {
  const seoTitle = `${title} - 详细教程指南`;
  const seoDescription = `${description} 包含完整步骤、注意事项和故障排解，适合${difficulty === 'beginner' ? '新手' : difficulty === 'intermediate' ? '进阶' : '专业'}用户。`;
  const canonicalUrl = `https://stitchflow.com/how-to/${title.toLowerCase().replace(/\s+/g, '-')}`;

  // 结构化数据
  const structuredData = createHowToData({
    name: title,
    description: seoDescription,
    steps: steps.map((step, index) => ({
      name: step.title,
      text: step.content,
      image: step.image?.src
    })),
    totalTime: estimatedTime.includes('分钟') ? `PT${estimatedTime.replace('分钟', 'M')}` : undefined
  });

  const difficultyColors = {
    beginner: 'bg-green-100 text-green-800 border-green-300',
    intermediate: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    advanced: 'bg-red-100 text-red-800 border-red-300'
  };

  const difficultyLabels = {
    beginner: '新手',
    intermediate: '进阶',
    advanced: '专业'
  };

  return (
    <>
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords={`${tags.join(',')},刺绣教程,${category},操作指南`}
        canonicalUrl={canonicalUrl}
        ogImage={`/images/tutorials/${title.toLowerCase().replace(/\s+/g, '-')}-og.png`}
      />
      
      <StructuredData data={structuredData} />
      
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={createHowToBreadcrumbs(title)} className="mb-8" />
          
          {/* Header */}
          <article className="bg-white rounded-lg shadow-sm p-8 mb-8">
            <header className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm font-medium text-blue-600 bg-blue-100 px-3 py-1 rounded-full">
                  {category}
                </span>
                <span className={`text-sm font-medium px-3 py-1 rounded-full border ${difficultyColors[difficulty]}`}>
                  {difficultyLabels[difficulty]}
                </span>
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {title}
              </h1>
              
              <p className="text-xl text-gray-600 mb-6 leading-relaxed">
                {description}
              </p>
              
              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500">
                <div className="flex items-center">
                  <ClockIcon className="h-4 w-4 mr-2" />
                  <span>预计时间: {estimatedTime}</span>
                </div>
                <div className="flex items-center">
                  <UserIcon className="h-4 w-4 mr-2" />
                  <span>作者: {author}</span>
                </div>
                <div>
                  <span>最后更新: {lastUpdated}</span>
                </div>
              </div>
              
              {tags.length > 0 && (
                <div className="mt-4 flex items-center gap-2">
                  <TagIcon className="h-4 w-4 text-gray-400" />
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag, index) => (
                      <span
                        key={index}
                        className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </header>

            {/* Video */}
            {videoUrl && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">视频教程</h2>
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <iframe
                    src={videoUrl}
                    className="w-full h-full"
                    frameBorder="0"
                    allowFullScreen
                    title={`${title} 视频教程`}
                  />
                </div>
              </div>
            )}

            {/* Prerequisites */}
            {prerequisites.length > 0 && (
              <div className="mb-8 p-6 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                <h2 className="text-lg font-semibold text-blue-900 mb-3">前置条件</h2>
                <ul className="space-y-2">
                  {prerequisites.map((prerequisite, index) => (
                    <li key={index} className="flex items-start">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      <span className="text-blue-800">{prerequisite}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Materials */}
            {materials.length > 0 && (
              <div className="mb-8 p-6 bg-gray-50 rounded-lg">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">所需材料</h2>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {materials.map((material, index) => (
                    <li key={index} className="flex items-center">
                      <div className="w-2 h-2 bg-gray-400 rounded-full mr-3 flex-shrink-0"></div>
                      <span className="text-gray-700">{material}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Steps */}
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">操作步骤</h2>
              <div className="space-y-8">
                {steps.map((step, index) => (
                  <div key={index} className="relative">
                    <div className="flex items-start">
                      <div className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-full font-semibold text-sm mr-4 flex-shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">
                          {step.title}
                        </h3>
                        
                        {step.image && (
                          <div className="mb-4">
                            <OptimizedImage
                              src={step.image.src}
                              alt={step.image.alt}
                              {...ImagePresets.tutorialStep}
                              className="rounded-lg border border-gray-200"
                            />
                          </div>
                        )}
                        
                        <div className="text-gray-700 leading-relaxed mb-4">
                          <div dangerouslySetInnerHTML={{ __html: step.content }} />
                        </div>
                        
                        {step.tips && step.tips.length > 0 && (
                          <div className="mb-4 p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                            <h4 className="text-sm font-semibold text-green-900 mb-2">💡 小贴士</h4>
                            <ul className="space-y-1">
                              {step.tips.map((tip, tipIndex) => (
                                <li key={tipIndex} className="text-sm text-green-800">
                                  • {tip}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {step.warnings && step.warnings.length > 0 && (
                          <div className="mb-4 p-4 bg-amber-50 rounded-lg border-l-4 border-amber-500">
                            <h4 className="text-sm font-semibold text-amber-900 mb-2">⚠️ 注意事项</h4>
                            <ul className="space-y-1">
                              {step.warnings.map((warning, warningIndex) => (
                                <li key={warningIndex} className="text-sm text-amber-800">
                                  • {warning}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {index < steps.length - 1 && (
                      <div className="absolute left-4 top-8 w-px h-8 bg-gray-300"></div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Troubleshooting */}
            {troubleshooting.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">故障排解</h2>
                <div className="space-y-4">
                  {troubleshooting.map((item, index) => (
                    <div key={index} className="p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
                      <h3 className="font-semibold text-red-900 mb-2">
                        ❌ {item.problem}
                      </h3>
                      <p className="text-red-800">
                        ✅ {item.solution}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Downloadable Resources */}
            {downloadableResources.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">下载资源</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {downloadableResources.map((resource, index) => (
                    <a
                      key={index}
                      href={resource.url}
                      download
                      className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors group"
                    >
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 mb-2">
                        {resource.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">{resource.description}</p>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                        {resource.type}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* Related Tutorials */}
          {relatedTutorials.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">相关教程</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedTutorials.map((tutorial, index) => (
                  <Link
                    key={index}
                    href={tutorial.href}
                    className="group p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${difficultyColors[tutorial.difficulty]}`}>
                        {difficultyLabels[tutorial.difficulty]}
                      </span>
                      <ChevronRightIcon className="h-4 w-4 text-gray-400 group-hover:text-blue-500" />
                    </div>
                    
                    <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 mb-2 line-clamp-2">
                      {tutorial.title}
                    </h3>
                    
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {tutorial.description}
                    </p>
                    
                    <div className="flex items-center text-xs text-gray-500">
                      <ClockIcon className="h-3 w-3 mr-1" />
                      {tutorial.estimatedTime}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}