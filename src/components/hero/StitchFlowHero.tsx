'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRightIcon, SparklesIcon, PaintBrushIcon, CpuChipIcon } from '@heroicons/react/24/outline';

const HeroStats = [
  { label: '转换成功率', value: '99.8%', suffix: '' },
  { label: '支持格式', value: '12', suffix: '+' },
  { label: '用户信赖', value: '50K', suffix: '+' },
  { label: '处理时间', value: '30', suffix: '秒' }
];

const FloatingElements = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* 浮动的针线元素 - 移动端隐藏部分元素 */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-2 h-32 bg-gradient-to-b from-amber-400 to-amber-600 rounded-full opacity-20 hidden sm:block"
        animate={{ y: [-20, 20, -20], rotate: [0, 5, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/3 right-1/3 w-1 h-24 bg-gradient-to-b from-emerald-400 to-emerald-600 rounded-full opacity-30 hidden md:block"
        animate={{ y: [20, -20, 20], rotate: [0, -3, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      
      {/* 针迹图案 - 响应式尺寸 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <motion.svg
          className="w-64 h-48 sm:w-80 sm:h-60 lg:w-96 lg:h-72 opacity-5 sm:opacity-10 text-slate-300"
          viewBox="0 0 400 300"
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
        >
          <defs>
            <pattern id="stitchPattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="1" fill="currentColor" />
              <path d="M5,10 L15,10 M10,5 L10,15" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
            </pattern>
          </defs>
          <circle cx="200" cy="150" r="120" fill="url(#stitchPattern)" />
        </motion.svg>
      </div>
    </div>
  );
};

const AnimatedText = ({ children, className = "", delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay, ease: [0.21, 1, 0.81, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const StitchLine = ({ delay = 0 }: { delay?: number }) => {
  return (
    <motion.div
      className="h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent"
      initial={{ scaleX: 0, opacity: 0 }}
      animate={{ scaleX: 1, opacity: 1 }}
      transition={{ duration: 1.5, delay, ease: "easeInOut" }}
    />
  );
};

export default function StitchFlowHero() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 150]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const features = [
    {
      icon: SparklesIcon,
      title: 'AI 智能转换',
      description: '深度学习算法，自动优化针法密度'
    },
    {
      icon: PaintBrushIcon,
      title: '专业品质',
      description: '工业级标准，适配主流刺绣机型'
    },
    {
      icon: CpuChipIcon,
      title: '云端处理',
      description: '强大算力支持，秒级完成转换'
    }
  ];

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
      {/* 动态背景网格 */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            radial-gradient(circle at ${mousePosition.x / window.innerWidth * 100}% ${mousePosition.y / window.innerHeight * 100}%, 
              rgba(168, 85, 247, 0.15) 0%, 
              transparent 50%),
            linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, 0.02) 25%, rgba(255, 255, 255, 0.02) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, 0.02) 75%, rgba(255, 255, 255, 0.02) 76%, transparent 77%, transparent),
            linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, 0.02) 25%, rgba(255, 255, 255, 0.02) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, 0.02) 75%, rgba(255, 255, 255, 0.02) 76%, transparent 77%, transparent)
          `,
          backgroundSize: '50px 50px'
        }}
      />

      {/* 浮动装饰元素 */}
      <FloatingElements />

      <motion.div 
        className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16"
        style={{ y, opacity }}
      >
        <div className="max-w-7xl mx-auto">
          {/* 主标题区域 */}
          <div className="text-center mb-16">
            <AnimatedText delay={0.2}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-900/50 to-pink-900/50 border border-purple-500/20 mb-8">
                <SparklesIcon className="w-4 h-4 text-purple-300" />
                <span className="text-sm font-medium text-purple-100">AI 驱动的专业刺绣平台</span>
              </div>
            </AnimatedText>

            <AnimatedText delay={0.4}>
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 sm:mb-8">
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-100 to-white leading-tight">
                  针法之间
                </span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-amber-300 mt-1 sm:mt-2 leading-tight">
                  创意无限
                </span>
              </h1>
            </AnimatedText>

            <AnimatedText delay={0.6}>
              <StitchLine delay={0.8} />
            </AnimatedText>

            <AnimatedText delay={1.0}>
              <p className="text-lg sm:text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto mt-6 sm:mt-8 leading-relaxed px-4 sm:px-0">
                将您的创意图片瞬间转化为专业刺绣文件。<br className="hidden sm:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 block sm:inline mt-2 sm:mt-0">
                  每一针每一线，都承载着匠心独运
                </span>
              </p>
            </AnimatedText>

            <AnimatedText delay={1.2}>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mt-8 sm:mt-12 px-4 sm:px-0">
                <Link
                  href="/convert"
                  className="group relative inline-flex items-center gap-3 px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-2xl hover:shadow-2xl hover:shadow-purple-500/25 transform hover:-translate-y-1 transition-all duration-300 justify-center sm:justify-start"
                >
                  <span>开始创作</span>
                  <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity -z-10" />
                </Link>
                
                <Link
                  href="/glossary"
                  className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto border-2 border-gray-600 text-gray-300 font-semibold rounded-2xl hover:border-purple-500 hover:text-purple-300 transition-all duration-300 justify-center sm:justify-start"
                >
                  <span>了解更多</span>
                </Link>
              </div>
            </AnimatedText>
          </div>

          {/* 特性展示 */}
          <AnimatedText delay={1.4}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16 sm:mb-20 px-4 sm:px-0">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  className="group relative p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 backdrop-blur-sm hover:border-purple-500/30 transition-all duration-500"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 1.6 + index * 0.2 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/20">
                      <feature.icon className="w-6 h-6 text-purple-300" />
                    </div>
                    <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
                  </div>
                  <p className="text-gray-400 leading-relaxed">{feature.description}</p>
                  <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-purple-600/5 to-pink-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </motion.div>
              ))}
            </div>
          </AnimatedText>

          {/* 统计数据 */}
          <AnimatedText delay={2.0}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center px-4 sm:px-0">
              {HeroStats.map((stat, index) => (
                <motion.div
                  key={index}
                  className="group"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 2.2 + index * 0.1 }}
                >
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-1 sm:mb-2">
                    {stat.value}{stat.suffix}
                  </div>
                  <div className="text-gray-400 font-medium tracking-wide text-sm sm:text-base">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatedText>

          {/* 底部装饰线条 */}
          <AnimatedText delay={2.4}>
            <div className="mt-20 space-y-4">
              <StitchLine delay={2.6} />
              <div className="text-center">
                <motion.div
                  className="inline-block w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full"
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </div>
              <StitchLine delay={2.8} />
            </div>
          </AnimatedText>
        </div>
      </motion.div>

      {/* 底部渐变 */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-900 to-transparent" />
    </div>
  );
}