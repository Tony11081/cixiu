import Link from 'next/link';
import { HomeIcon } from '@heroicons/react/24/outline';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white dark:bg-black flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-md mx-auto">
        <div className="mb-8">
          <h1 className="text-6xl font-light text-gray-900 dark:text-white mb-4">404</h1>
          <div className="w-20 h-px bg-gray-300 dark:bg-gray-700 mx-auto mb-6"></div>
          <h2 className="text-2xl font-light text-gray-800 dark:text-gray-200 mb-4">Page Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
            Sorry, the page you're looking for doesn't exist or has been moved.
          </p>
        </div>
        
        <div className="space-y-4">
          <Link 
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-black dark:bg-white text-white dark:text-black font-medium rounded-full hover:opacity-80 transition-opacity duration-200"
          >
            <HomeIcon className="w-5 h-5" />
            Back to Home
          </Link>
          
          <div className="text-sm text-gray-500 dark:text-gray-400 mt-6">
            Or try visiting these pages:
          </div>
          
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/convert" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 text-sm transition-colors">
              Convert Images
            </Link>
            <Link href="/glossary" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 text-sm transition-colors">
              Format Guide
            </Link>
            <Link href="/pricing" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 text-sm transition-colors">
              Pricing
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}