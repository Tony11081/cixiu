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
    title: 'AI 智能转换',
    description: '先进的深度学习算法，自动识别图像特征并生成高质量刺绣针法',
    color: 'from-purple-500 to-pink-500',
    stats: '准确率 99.8%'
  },
  {
    icon: ClockIcon,
    title: '极速处理',
    description: '云端强大算力支持，复杂图案也能在30秒内完成转换',
    color: 'from-blue-500 to-cyan-500',
    stats: '平均 30 秒'
  },
  {
    icon: CpuChipIcon,
    title: '智能优化',
    description: '根据面料类型和刺绣机型自动调整参数，确保最佳效果',
    color: 'from-green-500 to-emerald-500',
    stats: '12+ 机型适配'
  },
  {
    icon: DevicePhoneMobileIcon,
    title: '随时随地',
    description: '支持所有设备访问，手机、平板、电脑都能使用',
    color: 'from-orange-500 to-amber-500',
    stats: '全平台支持'
  }
];

const formats = [
  { name: 'DST', description: 'Tajima 格式', usage: '95%' },
  { name: 'PES', description: 'Brother 格式', usage: '90%' },
  { name: 'EXP', description: 'Melco 格式', usage: '85%' },
  { name: 'JEF', description: 'Janome 格式', usage: '88%' },
  { name: 'VP3', description: 'Husqvarna 格式', usage: '82%' },
  { name: 'XXX', description: 'Singer 格式', usage: '80%' }
];

const ProcessSteps = () => {
  const steps = [
    { title: '上传图片', description: '支持 JPG/PNG/SVG 等格式', icon: '📷' },
    { title: 'AI 分析', description: '智能识别图案和色彩', icon: '🧠' },
    { title: '针法优化', description: '自动生成最优针法路径', icon: '✨' },
    { title: '格式输出', description: '选择目标刺绣机格式', icon: '💾' }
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
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-2xl flex items-center justify-center text-2xl border border-purple-500/20">
              {step.icon}
            </div>
            {index < steps.length - 1 && (
              <div className="hidden md:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-purple-300/30 to-transparent -translate-x-8" />
            )}
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
          <p className="text-gray-400 text-sm">{step.description}</p>
        </motion.div>
      ))}
    </div>
  );
};

export default function ProductShowcase() {
  return (
    <section className="relative py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-slate-900 to-slate-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* 处理流程 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-6">
              四步创造完美刺绣
            </h2>
            <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto">
              从图片到刺绣文件，AI 让整个过程变得简单而专业
            </p>
            <ProcessSteps />
          </motion.div>

          {/* 核心特性 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="mb-20"
          >
            <div className="text-center mb-16">
              <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
                为什么选择 StitchFlow
              </h2>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                集成最新 AI 技术，提供专业级刺绣设计体验
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  className="group relative p-8 rounded-3xl bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-slate-700/50 backdrop-blur-sm hover:border-purple-500/30 transition-all duration-500"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -8, scale: 1.02 }}
                >
                  <div className="flex items-start gap-6">
                    <div className={`p-4 rounded-2xl bg-gradient-to-br ${feature.color}/20 border border-purple-500/20 flex-shrink-0`}>
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-2xl font-semibold text-white">{feature.title}</h3>
                        <span className="text-sm font-medium text-purple-300 bg-purple-900/30 px-3 py-1 rounded-full">
                          {feature.stats}
                        </span>
                      </div>
                      <p className="text-gray-300 leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                  <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${feature.color}/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* 支持格式 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="mb-20"
          >
            <div className="text-center mb-12">
              <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
                兼容所有主流格式
              </h2>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                支持市面上 95% 的刺绣机型，无缝对接您的生产流程
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {formats.map((format, index) => (
                <motion.div
                  key={index}
                  className="group relative p-6 rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 border border-slate-700/30 text-center hover:border-purple-500/30 transition-all duration-300"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -4 }}
                >
                  <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-2">
                    {format.name}
                  </div>
                  <div className="text-sm text-gray-400 mb-3">{format.description}</div>
                  <div className="text-xs text-purple-300 font-medium">
                    兼容率 {format.usage}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* CTA 区域 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <div className="relative p-12 rounded-3xl bg-gradient-to-br from-purple-900/30 to-pink-900/30 border border-purple-500/20 overflow-hidden">
              {/* 背景装饰 */}
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10" />
              <div className="absolute top-0 left-1/4 w-2 h-full bg-gradient-to-b from-purple-400/20 to-transparent" />
              <div className="absolute top-0 right-1/3 w-1 h-full bg-gradient-to-b from-pink-400/20 to-transparent" />
              
              <div className="relative z-10">
                <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
                  准备开始创作了吗？
                </h2>
                <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                  上传您的第一张图片，体验 AI 刺绣转换的神奇魅力
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link
                    href="/convert"
                    className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-2xl hover:shadow-2xl hover:shadow-purple-500/25 transform hover:-translate-y-1 transition-all duration-300"
                  >
                    <SparklesIcon className="w-5 h-5" />
                    <span>立即开始</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity -z-10" />
                  </Link>
                  
                  <Link
                    href="/glossary"
                    className="inline-flex items-center gap-2 px-8 py-4 border-2 border-gray-600 text-gray-300 font-semibold rounded-2xl hover:border-purple-500 hover:text-purple-300 transition-all duration-300"
                  >
                    <CogIcon className="w-5 h-5" />
                    <span>了解更多</span>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 底部渐变 */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-800 to-transparent" />
    </section>
  );
}