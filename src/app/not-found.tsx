import Link from 'next/link';
import { HomeIcon } from '@heroicons/react/24/outline';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white dark:bg-black flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-md mx-auto">
        <div className="mb-8">
          <h1 className="text-6xl font-light text-gray-900 dark:text-white mb-4">404</h1>
          <div className="w-20 h-px bg-gray-300 dark:bg-gray-700 mx-auto mb-6"></div>
          <h2 className="text-2xl font-light text-gray-800 dark:text-gray-200 mb-4">页面未找到</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
            抱歉，您访问的页面不存在或已被移动
          </p>
        </div>
        
        <div className="space-y-4">
          <Link 
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-black dark:bg-white text-white dark:text-black font-medium rounded-full hover:opacity-80 transition-opacity duration-200"
          >
            <HomeIcon className="w-5 h-5" />
            返回首页
          </Link>
          
          <div className="text-sm text-gray-500 dark:text-gray-400 mt-6">
            或尝试访问以下页面：
          </div>
          
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/convert" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 text-sm transition-colors">
              图片转换
            </Link>
            <Link href="/glossary" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 text-sm transition-colors">
              格式说明
            </Link>
            <Link href="/pricing" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 text-sm transition-colors">
              价格方案
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}