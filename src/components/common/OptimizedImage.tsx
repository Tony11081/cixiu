import Image from 'next/image';
import { useState } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  title?: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  quality?: number;
  sizes?: string;
  fill?: boolean;
  style?: React.CSSProperties;
}

export default function OptimizedImage({
  src,
  alt,
  title,
  width,
  height,
  className = '',
  priority = false,
  quality = 85,
  sizes,
  fill = false,
  style,
  ...props
}: OptimizedImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // 生成SEO友好的alt文本
  const generateSEOAlt = (originalAlt: string): string => {
    if (!originalAlt) return '';
    
    // 如果alt文本太短，尝试增强它
    if (originalAlt.length < 10) {
      const context = src.includes('/examples/') ? '刺绣设计示例' :
                    src.includes('/formats/') ? '刺绣文件格式' :
                    src.includes('/machines/') ? '刺绣机设备' :
                    src.includes('/tutorials/') ? '刺绣教程图解' :
                    src.includes('/tools/') ? '刺绣转换工具' : '刺绣相关';
      return `${originalAlt} - ${context}`;
    }
    
    return originalAlt;
  };

  const optimizedAlt = generateSEOAlt(alt);

  // 错误占位图
  const ErrorPlaceholder = () => (
    <div 
      className={`bg-gray-200 flex items-center justify-center ${className}`}
      style={{ width: width || '100%', height: height || '200px', ...style }}
    >
      <div className="text-center text-gray-500">
        <div className="text-sm">图片加载失败</div>
        <div className="text-xs mt-1">请检查网络连接</div>
      </div>
    </div>
  );

  // 加载占位图
  const LoadingPlaceholder = () => (
    <div 
      className={`bg-gray-100 animate-pulse ${className}`}
      style={{ width: width || '100%', height: height || '200px', ...style }}
    >
      <div className="w-full h-full bg-gradient-to-r from-gray-100 to-gray-200 animate-pulse rounded" />
    </div>
  );

  if (hasError) {
    return <ErrorPlaceholder />;
  }

  const imageProps = {
    src,
    alt: optimizedAlt,
    title: title || optimizedAlt,
    className: `transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'} ${className}`,
    priority,
    quality,
    onLoad: () => setIsLoading(false),
    onError: () => {
      setIsLoading(false);
      setHasError(true);
    },
    style,
    ...props
  };

  return (
    <div className="relative">
      {isLoading && <LoadingPlaceholder />}
      
      {fill ? (
        <Image
          {...imageProps}
          fill
          sizes={sizes || '100vw'}
        />
      ) : (
        <Image
          {...imageProps}
          width={width || 800}
          height={height || 600}
          sizes={sizes}
        />
      )}
    </div>
  );
}

// 预定义的常用尺寸和alt模板
export const ImagePresets = {
  // 工具预览图
  toolPreview: {
    width: 800,
    height: 500,
    quality: 90,
    sizes: '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
  },
  
  // 格式示例图
  formatExample: {
    width: 600,
    height: 400,
    quality: 85,
    sizes: '(max-width: 768px) 100vw, 50vw'
  },
  
  // 机型展示图
  machineDisplay: {
    width: 400,
    height: 300,
    quality: 80,
    sizes: '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw'
  },
  
  // 教程步骤图
  tutorialStep: {
    width: 500,
    height: 350,
    quality: 85,
    sizes: '(max-width: 768px) 100vw, 40vw'
  },
  
  // 对比结果图
  comparisonResult: {
    width: 700,
    height: 400,
    quality: 90,
    sizes: '(max-width: 768px) 100vw, 60vw'
  },
  
  // 缩略图
  thumbnail: {
    width: 150,
    height: 150,
    quality: 75,
    sizes: '150px'
  }
};

// 生成结构化数据的图片信息
export function generateImageStructuredData(src: string, alt: string, width?: number, height?: number) {
  return {
    "@type": "ImageObject",
    "url": src,
    "description": alt,
    "width": width || 800,
    "height": height || 600,
    "encodingFormat": src.split('.').pop()?.toLowerCase() === 'jpg' ? 'image/jpeg' : 
                     src.split('.').pop()?.toLowerCase() === 'png' ? 'image/png' :
                     src.split('.').pop()?.toLowerCase() === 'webp' ? 'image/webp' : 'image/jpeg'
  };
}