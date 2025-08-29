'use client';

import { motion } from 'framer-motion';
import { 
  CheckIcon,
  ClockIcon,
  CpuChipIcon,
  CogIcon
} from '@heroicons/react/24/outline';
import Link from 'next/link';

const showcaseItems = [
  {
    title: 'Logo Digitizing',
    description: 'Corporate logos converted to professional embroidery formats',
    beforeImage: '/imgs/showcases/1.png',
    afterFormat: 'DST',
    stitchCount: '8,432',
    complexity: 'Medium'
  },
  {
    title: 'Floral Design',
    description: 'Intricate botanical patterns with gradient shading',
    beforeImage: '/imgs/showcases/2.png', 
    afterFormat: 'PES',
    stitchCount: '15,267',
    complexity: 'High'
  },
  {
    title: 'Text Design',
    description: 'Custom typography with decorative elements',
    beforeImage: '/imgs/showcases/3.png',
    afterFormat: 'EXP',
    stitchCount: '5,124',
    complexity: 'Low'
  }
];

const machineCompatibility = [
  { brand: 'Brother', models: ['PE-800', 'SE-2000', 'VM5100'], compatibility: '100%' },
  { brand: 'Janome', models: ['MB-7', 'MC500E', 'Skyline S9'], compatibility: '100%' },
  { brand: 'Singer', models: ['XL-580', 'SE-300', 'Legacy SE300'], compatibility: '98%' },
  { brand: 'Husqvarna', models: ['Viking Epic', 'Designer Diamond', 'Topaz 50'], compatibility: '97%' }
];

const qualityMetrics = [
  { label: 'Stitch Precision', value: '0.1mm', description: 'Industry-leading accuracy' },
  { label: 'Color Matching', value: '99.2%', description: 'Pantone color accuracy' },
  { label: 'Thread Usage', value: '-15%', description: 'Optimized vs manual digitizing' },
  { label: 'Processing Speed', value: '<30s', description: 'Average conversion time' }
];

export default function EmbroideryShowcase() {
  return (
    <section className="py-16 sm:py-24 bg-white dark:bg-black">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light text-gray-900 dark:text-white mb-6">
              Professional Results, Every Time
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              See how StitchFlow transforms your designs into production-ready embroidery files with unmatched precision and quality
            </p>
          </motion.div>

          {/* Showcase Grid */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20"
          >
            {showcaseItems.map((item, index) => (
              <motion.div
                key={index}
                className="group relative bg-gray-50 dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 hover:shadow-lg transition-all duration-300"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -4 }}
              >
                {/* Image placeholder */}
                <div className="aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center text-gray-400 dark:text-gray-500">
                    <CogIcon className="w-16 h-16" />
                  </div>
                  {/* Before/After indicator */}
                  <div className="absolute top-4 left-4 bg-black/80 text-white px-3 py-1 rounded-full text-sm font-medium">
                    Before → After
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">{item.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{item.description}</p>
                  
                  <div className="flex justify-between items-center text-sm">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Format: </span>
                      <span className="font-medium text-gray-900 dark:text-white">{item.afterFormat}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Stitches: </span>
                      <span className="font-medium text-gray-900 dark:text-white">{item.stitchCount}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Quality Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="mb-20"
          >
            <div className="text-center mb-12">
              <h3 className="text-3xl font-light text-gray-900 dark:text-white mb-4">
                Uncompromising Quality Standards
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Every conversion meets professional digitizing standards
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {qualityMetrics.map((metric, index) => (
                <motion.div
                  key={index}
                  className="text-center"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="text-4xl font-light text-gray-900 dark:text-white mb-2">
                    {metric.value}
                  </div>
                  <div className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {metric.label}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {metric.description}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Machine Compatibility */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            <div className="text-center mb-12">
              <h3 className="text-3xl font-light text-gray-900 dark:text-white mb-4">
                Universal Machine Compatibility
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Works with all major embroidery machine brands
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {machineCompatibility.map((machine, index) => (
                <motion.div
                  key={index}
                  className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <CheckIcon className="w-5 h-5 text-green-500" />
                    <span className="font-medium text-gray-900 dark:text-white">{machine.brand}</span>
                    <span className="ml-auto text-sm text-green-600 dark:text-green-400">{machine.compatibility}</span>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {machine.models.join(', ')}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-12 border border-gray-200 dark:border-gray-800">
              <h3 className="text-3xl font-light text-gray-900 dark:text-white mb-4">
                Experience Professional Digitizing
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
                Join thousands of professionals who trust StitchFlow for their embroidery digitizing needs
              </p>
              <Link
                href="/convert"
                className="inline-flex items-center gap-2 px-8 py-4 bg-black dark:bg-white text-white dark:text-black font-medium rounded-full hover:opacity-80 transition-opacity duration-200"
              >
                <span>Try It Free</span>
                <ClockIcon className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}