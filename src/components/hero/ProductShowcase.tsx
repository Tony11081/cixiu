'use client';

import { motion } from 'framer-motion';
import { 
  SparklesIcon, 
  ClockIcon, 
  CpuChipIcon, 
  DevicePhoneMobileIcon,
  CloudIcon,
  ShieldCheckIcon,
  PaintBrushIcon,
  CogIcon 
} from '@heroicons/react/24/outline';
import Link from 'next/link';

const features = [
  {
    icon: SparklesIcon,
    title: 'AI-Powered Conversion',
    description: 'Advanced deep learning algorithms automatically recognize image features and generate high-quality stitch patterns',
    color: 'from-gray-600 to-gray-800',
    stats: '99.8% Accuracy'
  },
  {
    icon: ClockIcon,
    title: 'Lightning Fast',
    description: 'Cloud-powered processing delivers complex designs converted in under 30 seconds',
    color: 'from-gray-600 to-gray-800',
    stats: 'Average 30s'
  },
  {
    icon: CpuChipIcon,
    title: 'Smart Optimization',
    description: 'Automatically adjusts parameters based on fabric type and machine model for optimal results',
    color: 'from-gray-600 to-gray-800',
    stats: '12+ Machine Types'
  },
  {
    icon: DevicePhoneMobileIcon,
    title: 'Universal Access',
    description: 'Works seamlessly across all devices - desktop, tablet, and mobile',
    color: 'from-gray-600 to-gray-800',
    stats: 'Cross-Platform'
  }
];

const formats = [
  { name: 'DST', description: 'Tajima Format', usage: '95%' },
  { name: 'PES', description: 'Brother Format', usage: '90%' },
  { name: 'EXP', description: 'Melco Format', usage: '85%' },
  { name: 'JEF', description: 'Janome Format', usage: '88%' },
  { name: 'VP3', description: 'Husqvarna Format', usage: '82%' },
  { name: 'XXX', description: 'Singer Format', usage: '80%' }
];

const ProcessSteps = () => {
  const steps = [
    { title: 'Upload Image', description: 'Supports JPG/PNG/SVG formats', icon: '📷' },
    { title: 'AI Analysis', description: 'Smart pattern and color recognition', icon: '🧠' },
    { title: 'Stitch Optimization', description: 'Auto-generate optimal stitch paths', icon: '✨' },
    { title: 'Format Export', description: 'Choose your machine format', icon: '💾' }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {steps.map((step, index) => (
        <motion.div
          key={index}
          className="relative text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: index * 0.2 }}
          viewport={{ once: true }}
        >
          <div className="relative mb-4">
            <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center text-2xl">
              {step.icon}
            </div>
            {index < steps.length - 1 && (
              <div className="hidden md:block absolute top-8 left-full w-full h-px bg-gray-300 dark:bg-gray-700 -translate-x-8" />
            )}
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">{step.title}</h3>
          <p className="text-gray-600 dark:text-gray-400 text-sm">{step.description}</p>
        </motion.div>
      ))}
    </div>
  );
};

export default function ProductShowcase() {
  return (
    <section className="relative py-12 sm:py-16 lg:py-20 bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Processing Steps */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl lg:text-5xl font-light text-gray-900 dark:text-white mb-6">
              Perfect Embroidery in Four Simple Steps
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-12 max-w-3xl mx-auto">
              From image to embroidery file - AI makes the entire process simple and professional
            </p>
            <ProcessSteps />
          </motion.div>

          {/* Core Features */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="mb-20"
          >
            <div className="text-center mb-16">
              <h2 className="text-4xl lg:text-5xl font-light text-gray-900 dark:text-white mb-6">
                Why Choose StitchFlow
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Integrated with the latest AI technology for professional-grade embroidery design experience
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  className="group relative p-8 rounded-2xl bg-gray-50 dark:bg-gray-900 border border-gray-200/50 dark:border-gray-800/50 hover:bg-white dark:hover:bg-gray-800 transition-all duration-300"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -4 }}
                >
                  <div className="flex items-start gap-6">
                    <div className="p-4 rounded-xl bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                      <feature.icon className="w-8 h-8 text-gray-700 dark:text-gray-300" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-2xl font-medium text-gray-900 dark:text-white">{feature.title}</h3>
                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                          {feature.stats}
                        </span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                  <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${feature.color}/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Supported Formats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="mb-20"
          >
            <div className="text-center mb-12">
              <h2 className="text-4xl lg:text-5xl font-light text-gray-900 dark:text-white mb-6">
                Compatible with All Major Formats
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Support for 95% of embroidery machines on the market, seamlessly integrated into your production workflow
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {formats.map((format, index) => (
                <motion.div
                  key={index}
                  className="group relative p-6 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-center hover:shadow-md transition-all duration-300"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -4 }}
                >
                  <div className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {format.name}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">{format.description}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    {format.usage} Compatible
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <div className="relative p-12 rounded-2xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="relative z-10">
                <h2 className="text-4xl lg:text-5xl font-light text-gray-900 dark:text-white mb-6">
                  Ready to Get Started?
                </h2>
                <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
                  Upload your first image and experience the magic of AI embroidery conversion
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link
                    href="/convert"
                    className="group inline-flex items-center gap-3 px-8 py-4 bg-black dark:bg-white text-white dark:text-black font-medium rounded-full hover:opacity-80 transition-all duration-200"
                  >
                    <SparklesIcon className="w-5 h-5" />
                    <span>Start Converting</span>
                  </Link>
                  
                  <Link
                    href="/glossary"
                    className="inline-flex items-center gap-2 px-8 py-4 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200"
                  >
                    <CogIcon className="w-5 h-5" />
                    <span>Learn More</span>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

    </section>
  );
}