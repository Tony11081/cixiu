'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { 
  SparklesIcon, 
  CloudIcon, 
  DevicePhoneMobileIcon, 
  CpuChipIcon,
  SwatchIcon,
  BoltIcon
} from '@heroicons/react/24/outline';
import OptimizedImage from '@/components/common/OptimizedImage';

const Features = [
  {
    id: 'ai-conversion',
    title: 'AI智能转换',
    subtitle: '深度学习算法',
    description: '基于先进的深度学习技术，自动识别图像特征，智能生成最优的针迹路径和密度分布',
    icon: SparklesIcon,
    gradient: 'from-purple-500 to-pink-500',
    image: '/images/features/ai-conversion-demo.jpg',
    stats: [
      { label: '转换准确率', value: '99.8%' },
      { label: '处理时间', value: '< 30秒' },
      { label: '支持格式', value: '12+' }
    ]
  },
  {
    id: 'cloud-processing',
    title: '云端处理',
    subtitle: '强大算力支持',
    description: '采用分布式云计算架构，提供强大的算力资源，支持大型复杂设计的快速处理',
    icon: CloudIcon,
    gradient: 'from-blue-500 to-cyan-500',
    image: '/images/features/cloud-processing.jpg',
    stats: [
      { label: '服务器节点', value: '50+' },
      { label: '并发处理', value: '1000+' },
      { label: '可用性', value: '99.9%' }
    ]
  },
  {
    id: 'mobile-friendly',
    title: '移动端适配',
    subtitle: '随时随地创作',
    description: '完美适配移动设备，支持触摸操作，让您在任何地点都能进行刺绣设计创作',
    icon: DevicePhoneMobileIcon,
    gradient: 'from-emerald-500 to-teal-500',
    image: '/images/features/mobile-design.jpg',
    stats: [
      { label: '响应速度', value: '< 2秒' },
      { label: '设备兼容', value: '100%' },
      { label: '离线缓存', value: '支持' }
    ]
  },
  {
    id: 'smart-optimization',
    title: '智能优化',
    subtitle: '自动参数调整',
    description: '根据面料类型和设计复杂度，自动调整针迹密度、走向和参数，确保最佳刺绣效果',
    icon: CpuChipIcon,
    gradient: 'from-orange-500 to-red-500',
    image: '/images/features/smart-optimization.jpg',
    stats: [
      { label: '优化算法', value: '5种+' },
      { label: '面料支持', value: '20+' },
      { label: '参数精度', value: '0.1mm' }
    ]
  },
  {
    id: 'color-matching',
    title: '色彩匹配',
    subtitle: '专业配色系统',
    description: '内置专业刺绣线色谱，智能匹配最接近的线色，支持主流品牌线色库',
    icon: SwatchIcon,
    gradient: 'from-pink-500 to-rose-500',
    image: '/images/features/color-matching.jpg',
    stats: [
      { label: '色彩库', value: '2000+' },
      { label: '品牌支持', value: '15+' },
      { label: '匹配精度', value: '95%+' }
    ]
  },
  {
    id: 'instant-preview',
    title: '实时预览',
    subtitle: '所见即所得',
    description: '提供高质量的实时预览功能，支持3D效果展示，让您在转换前就能看到最终效果',
    icon: BoltIcon,
    gradient: 'from-violet-500 to-purple-500',
    image: '/images/features/instant-preview.jpg',
    stats: [
      { label: '预览质量', value: '4K' },
      { label: '渲染速度', value: '实时' },
      { label: '3D效果', value: '支持' }
    ]
  }
];

export default function FeaturesShowcase() {
  const [activeFeature, setActiveFeature] = useState(0);

  return (
    <section className="relative py-24 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-100 to-white">
                强大功能
              </span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-amber-400">
                成就专业品质
              </span>
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              集成最新AI技术和专业刺绣工艺，为您提供一站式刺绣设计解决方案
            </p>
          </motion.div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {Features.map((feature, index) => (
              <motion.div
                key={feature.id}
                className="group relative"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                onMouseEnter={() => setActiveFeature(index)}
                whileHover={{ y: -8, scale: 1.02 }}
              >
                <div className="relative p-8 rounded-3xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 backdrop-blur-sm hover:border-slate-600/50 transition-all duration-500 h-full">
                  {/* Icon with Gradient */}
                  <div className={`inline-flex p-4 rounded-2xl mb-6 bg-gradient-to-r ${feature.gradient} bg-opacity-20 border border-opacity-30`}>
                    <feature.icon className={`w-8 h-8 text-transparent bg-clip-text bg-gradient-to-r ${feature.gradient}`} />
                  </div>

                  {/* Content */}
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {feature.title}
                    </h3>
                    <p className={`text-sm font-medium text-transparent bg-clip-text bg-gradient-to-r ${feature.gradient} mb-4`}>
                      {feature.subtitle}
                    </p>
                    <p className="text-gray-400 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4 mt-6">
                    {feature.stats.map((stat, statIndex) => (
                      <div key={statIndex} className="text-center">
                        <div className={`text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r ${feature.gradient}`}>
                          {stat.value}
                        </div>
                        <div className="text-xs text-gray-500">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Hover Overlay */}
                  <div className={`absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${feature.gradient} bg-opacity-5`} />
                  
                  {/* Active Indicator */}
                  {activeFeature === index && (
                    <motion.div
                      className={`absolute -inset-0.5 rounded-3xl bg-gradient-to-r ${feature.gradient} opacity-20 -z-10`}
                      layoutId="activeFeature"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bottom CTA */}
          <motion.div
            className="text-center mt-20"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-4 px-8 py-4 rounded-2xl bg-gradient-to-r from-slate-800/60 to-slate-700/60 border border-slate-600/50 backdrop-blur-sm">
              <SparklesIcon className="w-6 h-6 text-purple-400" />
              <span className="text-lg font-medium text-gray-300">
                体验完整功能，让创意自由绽放
              </span>
              <motion.div
                className="w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full"
                animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}