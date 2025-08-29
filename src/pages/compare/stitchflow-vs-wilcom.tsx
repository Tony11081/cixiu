import ComparePage from '@/components/compare/ComparePage';

export default function StitchFlowVsWilcomPage() {
  const items = [
    {
      name: 'StitchFlow',
      logo: '/images/logos/stitchflow-logo.png',
      website: 'https://stitchflow.com',
      category: '在线AI刺绣平台',
      pricing: {
        free: true,
        starting_price: '免费使用',
        license_type: '云端SaaS服务'
      },
      features: {
        ai_powered: true,
        cloud_based: true,
        multi_format: true,
        real_time_preview: true,
        collaboration: true,
        mobile_friendly: true,
        auto_digitizing: true,
        fabric_optimization: true
      },
      pros: [
        '完全免费使用，无需购买许可证',
        'AI驱动的自动数字化，质量优秀',
        '云端处理，无需安装软件',
        '支持多种输出格式(DST/PES/EXP/JEF)',
        '实时预览和参数调整',
        '移动端友好，随时随地使用',
        '自动面料优化和参数建议',
        '简单易用，学习成本低'
      ],
      cons: [
        '依赖网络连接',
        '高级编辑功能相对有限',
        '批量处理能力有限',
        '无法处理超大型设计'
      ],
      best_for: [
        '个人用户和小企业',
        '快速原型设计',
        '初学者和业余爱好者',
        '移动办公场景',
        '成本敏感用户'
      ],
      rating: 4.5
    },
    {
      name: 'Wilcom EmbroideryStudio',
      logo: '/images/logos/wilcom-logo.png',
      website: 'https://wilcom.com',
      category: '专业刺绣设计软件',
      pricing: {
        free: false,
        starting_price: '$1,500+ USD',
        license_type: '桌面软件永久许可'
      },
      features: {
        ai_powered: false,
        cloud_based: false,
        multi_format: true,
        real_time_preview: true,
        collaboration: false,
        mobile_friendly: false,
        auto_digitizing: true,
        fabric_optimization: true
      },
      pros: [
        '业界标准，功能最完整',
        '高级编辑和精细控制能力',
        '支持所有主流刺绣格式',
        '强大的自动数字化功能',
        '专业字体和符号库',
        '高级特效和3D预览',
        '批量处理和自动化',
        '24/7专业技术支持'
      ],
      cons: [
        '价格昂贵，许可证成本高',
        '学习曲线陡峭，需要专业培训',
        '仅支持Windows系统',
        '需要高配置硬件',
        '不支持移动端使用',
        '更新和维护成本高'
      ],
      best_for: [
        '专业刺绣服务商',
        '大型制造企业',
        '刺绣培训机构',
        '复杂设计项目',
        '批量生产需求'
      ],
      rating: 4.8
    }
  ];

  const comparisonTable = [
    {
      feature: '使用成本',
      category: '经济性',
      importance: 'high' as const,
      values: {
        'StitchFlow': '免费',
        'Wilcom EmbroideryStudio': '$1,500+'
      }
    },
    {
      feature: 'AI自动转换',
      category: '核心功能',
      importance: 'high' as const,
      values: {
        'StitchFlow': true,
        'Wilcom EmbroideryStudio': true
      }
    },
    {
      feature: '云端访问',
      category: '便利性',
      importance: 'medium' as const,
      values: {
        'StitchFlow': true,
        'Wilcom EmbroideryStudio': false
      }
    },
    {
      feature: '移动端支持',
      category: '便利性',
      importance: 'medium' as const,
      values: {
        'StitchFlow': true,
        'Wilcom EmbroideryStudio': false
      }
    },
    {
      feature: '支持格式',
      category: '兼容性',
      importance: 'high' as const,
      values: {
        'StitchFlow': 'DST/PES/EXP/JEF',
        'Wilcom EmbroideryStudio': '50+格式'
      }
    },
    {
      feature: '学习难度',
      category: '易用性',
      importance: 'medium' as const,
      values: {
        'StitchFlow': '简单',
        'Wilcom EmbroideryStudio': '困难'
      }
    },
    {
      feature: '高级编辑',
      category: '专业性',
      importance: 'high' as const,
      values: {
        'StitchFlow': '基础',
        'Wilcom EmbroideryStudio': '专业'
      }
    },
    {
      feature: '批量处理',
      category: '效率',
      importance: 'medium' as const,
      values: {
        'StitchFlow': '有限',
        'Wilcom EmbroideryStudio': '强大'
      }
    },
    {
      feature: '3D预览',
      category: '可视化',
      importance: 'low' as const,
      values: {
        'StitchFlow': false,
        'Wilcom EmbroideryStudio': true
      }
    },
    {
      feature: '团队协作',
      category: '协作性',
      importance: 'medium' as const,
      values: {
        'StitchFlow': true,
        'Wilcom EmbroideryStudio': false
      }
    },
    {
      feature: '技术支持',
      category: '服务',
      importance: 'medium' as const,
      values: {
        'StitchFlow': '在线文档',
        'Wilcom EmbroideryStudio': '24/7专业支持'
      }
    },
    {
      feature: '字体库',
      category: '资源',
      importance: 'low' as const,
      values: {
        'StitchFlow': '基础',
        'Wilcom EmbroideryStudio': '丰富'
      }
    }
  ];

  const buyingGuide = [
    {
      title: '选择StitchFlow的情况',
      content: `
        <ul class="list-disc list-inside space-y-2">
          <li><strong>预算有限</strong>：如果您是个人用户、小企业或初创公司，StitchFlow的免费模式非常适合</li>
          <li><strong>简单需求</strong>：主要处理标志、文字或简单图案转换，不需要复杂的手工编辑</li>
          <li><strong>移动办公</strong>：需要在不同设备上访问，或者团队成员分布在不同地点</li>
          <li><strong>快速上手</strong>：希望立即开始使用，不想花时间学习复杂软件</li>
          <li><strong>偶尔使用</strong>：不是每天都需要刺绣设计，只是偶尔制作一些个人作品</li>
        </ul>
      `
    },
    {
      title: '选择Wilcom的情况',
      content: `
        <ul class="list-disc list-inside space-y-2">
          <li><strong>专业需求</strong>：从事专业刺绣服务，需要处理复杂设计和大型项目</li>
          <li><strong>精细控制</strong>：需要对每个细节进行手工调整和优化</li>
          <li><strong>批量生产</strong>：需要处理大量设计文件，自动化流程重要</li>
          <li><strong>全格式支持</strong>：客户使用各种不同品牌的刺绣机，需要支持所有格式</li>
          <li><strong>培训机构</strong>：教授专业刺绣设计，需要完整的功能集</li>
        </ul>
      `
    },
    {
      title: '混合使用策略',
      content: `
        <p>许多专业用户采用混合策略：</p>
        <ul class="list-disc list-inside space-y-2 mt-2">
          <li>使用StitchFlow进行快速原型设计和概念验证</li>
          <li>对于需要精细调整的复杂项目，使用Wilcom进行最终制作</li>
          <li>移动端查看和简单调整使用StitchFlow</li>
          <li>批量处理和生产使用Wilcom</li>
        </ul>
      `
    }
  ];

  const conclusion = (
    <div>
      <p className="mb-4">
        <strong>StitchFlow</strong> 和 <strong>Wilcom EmbroideryStudio</strong> 各有优势，适合不同的用户群体：
      </p>
      <ul className="list-disc list-inside space-y-2 mb-4">
        <li><strong>选择StitchFlow</strong>：如果您是个人用户、小企业或初学者，注重成本效益和使用简便性</li>
        <li><strong>选择Wilcom</strong>：如果您是专业刺绣服务商，需要完整的功能集和精细控制能力</li>
      </ul>
      <p>
        对于大多数用户来说，<strong>StitchFlow</strong>已能满足日常需求，其AI驱动的自动转换技术和免费使用模式
        让刺绣设计变得更加普及和易用。只有当您需要专业级的高级功能时，才需要考虑投资Wilcom这样的专业软件。
      </p>
    </div>
  );

  const faqs = [
    {
      question: 'StitchFlow能完全替代Wilcom吗？',
      answer: `
        对于大多数用户的日常需求，StitchFlow已经足够。但Wilcom在以下方面仍有优势：
        <ul class="list-disc list-inside mt-2 space-y-1">
          <li>复杂设计的精细手工编辑</li>
          <li>大批量自动化处理</li>
          <li>特殊效果和高级功能</li>
          <li>专业培训和认证体系</li>
        </ul>
      `
    },
    {
      question: 'Wilcom的高价格是否值得？',
      answer: `
        这取决于您的具体需求和使用频率：
        <ul class="list-disc list-inside mt-2 space-y-1">
          <li><strong>值得购买</strong>：专业刺绣服务商、大型企业、培训机构</li>
          <li><strong>不划算</strong>：个人用户、偶尔使用、简单需求</li>
          <li><strong>ROI考量</strong>：如果能通过专业服务回收成本，则值得投资</li>
        </ul>
      `
    },
    {
      question: '可以同时使用两个工具吗？',
      answer: `
        完全可以！许多专业用户采用这种策略：
        <ul class="list-disc list-inside mt-2 space-y-1">
          <li>StitchFlow用于快速概念验证和移动端访问</li>
          <li>Wilcom用于最终生产和复杂项目</li>
          <li>根据项目复杂度选择合适的工具</li>
          <li>充分利用两者的优势</li>
        </ul>
      `
    },
    {
      question: 'StitchFlow的AI技术比Wilcom更先进吗？',
      answer: `
        两者的AI技术各有特点：
        <ul class="list-disc list-inside mt-2 space-y-1">
          <li><strong>StitchFlow</strong>：云端AI，持续更新，专注自动化</li>
          <li><strong>Wilcom</strong>：传统算法+AI，更多手工控制选项</li>
          <li><strong>实际效果</strong>：对于简单到中等复杂度设计，效果相近</li>
          <li><strong>复杂设计</strong>：Wilcom的手工调整能力更强</li>
        </ul>
      `
    }
  ];

  return (
    <ComparePage
      title="StitchFlow vs Wilcom EmbroideryStudio"
      description="详细对比StitchFlow在线AI刺绣平台与Wilcom EmbroideryStudio专业刺绣软件的功能、价格、适用场景，帮助您选择最适合的刺绣设计解决方案。"
      items={items}
      comparisonTable={comparisonTable}
      conclusion={conclusion}
      buyingGuide={buyingGuide}
      lastUpdated="2025年1月15日"
      faqs={faqs}
    />
  );
}