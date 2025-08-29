'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRightIcon, DocumentArrowDownIcon, PlayIcon } from '@heroicons/react/24/outline';

const ActionCards = [
  {
    title: '立即开始转换',
    description: '上传您的图片，AI自动转换为刺绣文件',
    href: '/convert',
    icon: ArrowRightIcon,
    primary: true,
    color: 'from-purple-600 to-pink-600',
    hoverColor: 'group-hover:shadow-purple-500/25'
  },
  {
    title: '查看示例作品',
    description: '浏览AI转换的优质刺绣设计案例',
    href: '/showcase',
    icon: PlayIcon,
    primary: false,
    color: 'from-emerald-600 to-teal-600',
    hoverColor: 'group-hover:shadow-emerald-500/25'
  },
  {
    title: '下载免费素材',
    description: '获取免费刺绣图案和教程资源',
    href: '/resources',
    icon: DocumentArrowDownIcon,
    primary: false,
    color: 'from-amber-600 to-orange-600',
    hoverColor: 'group-hover:shadow-amber-500/25'
  }
];

export default function ActionSection() {
  return (
    <section className="relative py-20 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.1)_1px,transparent_0)] bg-[length:50px_50px] opacity-30" />
      
      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-100 to-white mb-6">
              开启刺绣创作之旅
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              从概念到成品，让AI为您的创意插上翅膀
            </p>
            
            {/* Decorative Line */}
            <motion.div
              className="w-24 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto mt-8 rounded-full"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
              viewport={{ once: true }}
            />
          </motion.div>

          {/* Action Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {ActionCards.map((card, index) => (
              <motion.div
                key={index}
                className="group relative"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                viewport={{ once: true }}
                whileHover={{ y: -8, scale: 1.02 }}
              >
                <Link href={card.href}>
                  <div className={`
                    relative p-8 rounded-3xl backdrop-blur-sm border transition-all duration-500
                    ${card.primary 
                      ? 'bg-gradient-to-br from-slate-800/80 to-slate-900/80 border-purple-500/30 hover:border-purple-400/50' 
                      : 'bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700/50 hover:border-slate-600/50'
                    }
                    hover:shadow-2xl ${card.hoverColor}
                  `}>
                    {/* Icon */}
                    <div className={`
                      inline-flex p-4 rounded-2xl mb-6 
                      bg-gradient-to-br ${card.color} bg-opacity-20 border
                      ${card.primary ? 'border-purple-500/30' : 'border-slate-600/30'}
                    `}>
                      <card.icon className={`
                        w-8 h-8 
                        ${card.primary ? 'text-purple-300' : 'text-gray-300'}
                      `} />
                    </div>

                    {/* Content */}
                    <h3 className="text-2xl font-bold text-white mb-4">
                      {card.title}
                    </h3>
                    <p className="text-gray-400 leading-relaxed mb-6">
                      {card.description}
                    </p>

                    {/* Action Button */}
                    <div className={`
                      inline-flex items-center gap-2 font-semibold transition-all duration-300
                      ${card.primary 
                        ? 'text-purple-300 group-hover:text-purple-200' 
                        : 'text-gray-300 group-hover:text-white'
                      }
                    `}>
                      <span>了解更多</span>
                      <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>

                    {/* Hover Effect Overlay */}
                    <div className={`
                      absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500
                      bg-gradient-to-br ${card.color} bg-opacity-5
                    `} />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Bottom CTA */}
          <motion.div
            className="text-center mt-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            viewport={{ once: true }}
          >
            <p className="text-gray-400 mb-6">
              还有疑问？我们的专业团队随时为您提供帮助
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-slate-700 to-slate-800 text-gray-300 font-medium rounded-xl border border-slate-600 hover:border-slate-500 hover:text-white transition-all duration-300"
            >
              <span>联系我们</span>
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}