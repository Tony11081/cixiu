import { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import StructuredData, { createFAQData } from './StructuredData';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  isOpen?: boolean;
}

interface FAQProps {
  items: FAQItem[];
  title?: string;
  className?: string;
  defaultOpenFirst?: boolean;
}

export default function FAQ({ 
  items, 
  title = '常见问题', 
  className = '',
  defaultOpenFirst = true 
}: FAQProps) {
  const [openItems, setOpenItems] = useState<Set<string>>(
    new Set(defaultOpenFirst && items.length > 0 ? [items[0].id] : [])
  );

  const toggleItem = (id: string) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id);
    } else {
      newOpenItems.add(id);
    }
    setOpenItems(newOpenItems);
  };

  // Prepare structured data
  const structuredDataFAQs = items.map(item => ({
    question: item.question,
    answer: item.answer
  }));

  return (
    <div className={`bg-white ${className}`}>
      {/* Structured Data for FAQ */}
      <StructuredData data={createFAQData(structuredDataFAQs)} />
      
      <div className="mx-auto max-w-4xl">
        {title && (
          <h2 className="text-2xl font-bold leading-10 tracking-tight text-gray-900 mb-6">
            {title}
          </h2>
        )}
        
        <div className="divide-y divide-gray-200">
          {items.map((item) => {
            const isOpen = openItems.has(item.id);
            
            return (
              <div key={item.id} className="py-6">
                <button
                  type="button"
                  className="flex w-full items-start justify-between text-left"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                >
                  <span className="text-base font-semibold leading-7 text-gray-900 pr-4">
                    {item.question}
                  </span>
                  <span className="ml-6 flex h-7 items-center">
                    {isOpen ? (
                      <ChevronUpIcon className="h-5 w-5 text-gray-500" aria-hidden="true" />
                    ) : (
                      <ChevronDownIcon className="h-5 w-5 text-gray-500" aria-hidden="true" />
                    )}
                  </span>
                </button>
                
                {isOpen && (
                  <div 
                    id={`faq-answer-${item.id}`}
                    className="mt-4 pr-12"
                  >
                    <div 
                      className="text-base leading-7 text-gray-700"
                      dangerouslySetInnerHTML={{ __html: item.answer }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Pre-defined FAQ sets for different page types
export const getConvertToolFAQs = (sourceFormat: string, targetFormat: string): FAQItem[] => [
  {
    id: 'format-difference',
    question: `${sourceFormat} 和 ${targetFormat} 有什么区别？`,
    answer: `${sourceFormat} 是图像格式，而 ${targetFormat} 是专业刺绣机格式。${targetFormat} 包含针迹路径、颜色信息和机器指令，可以直接用于刺绣制作。`
  },
  {
    id: 'quality-guarantee',
    question: '转换质量如何保证？',
    answer: '我们使用 AI 算法进行图像分析和针法优化，根据面料类型自动调整密度、补偿和走针路径。支持实时预览，确保输出质量。'
  },
  {
    id: 'file-size-limit',
    question: '支持的文件大小和尺寸限制？',
    answer: '支持最大 10MB 的图像文件。输出尺寸根据刺绣机型而定，一般为 100×100mm 到 400×400mm 之间。'
  },
  {
    id: 'machine-compatibility',
    question: `生成的 ${targetFormat} 文件兼容哪些刺绣机？`,
    answer: getTargetFormatMachines(targetFormat)
  },
  {
    id: 'processing-time',
    question: '转换需要多长时间？',
    answer: '通常在 30 秒到 3 分钟之间，取决于图像复杂度。复杂图像需要更多时间进行颜色分析和针法优化。'
  }
];

export const getFormatGlossaryFAQs = (format: string): FAQItem[] => [
  {
    id: 'format-usage',
    question: `什么时候使用 ${format} 格式？`,
    answer: getFormatUsageInfo(format)
  },
  {
    id: 'format-limitations',
    question: `${format} 格式有什么限制？`,
    answer: getFormatLimitations(format)
  },
  {
    id: 'format-conversion',
    question: `如何将其他格式转换为 ${format}？`,
    answer: `使用我们的在线转换工具，支持从 JPG、PNG、SVG 等图像格式直接转换为 ${format}。转换过程会自动优化参数以确保最佳刺绣效果。`
  }
];

export const getMachineFAQs = (brand: string, model?: string): FAQItem[] => [
  {
    id: 'supported-formats',
    question: `${brand}${model ? ` ${model}` : ''} 支持哪些文件格式？`,
    answer: getMachineSupportedFormats(brand, model)
  },
  {
    id: 'optimal-settings',
    question: `${brand}${model ? ` ${model}` : ''} 的最佳参数设置？`,
    answer: getMachineOptimalSettings(brand, model)
  },
  {
    id: 'common-issues',
    question: '使用过程中常见问题？',
    answer: getMachineCommonIssues(brand, model)
  }
];

// Helper functions for FAQ content
function getTargetFormatMachines(format: string): string {
  const machines = {
    'DST': 'Tajima、SWF、Happy、ZSK 等商业刺绣机',
    'PES': 'Brother、Babylock 等家用刺绣机',
    'EXP': 'Melco、Bernina 等工业刺绣机',
    'JEF': 'Janome、Elna 等家用刺绣机'
  };
  return machines[format as keyof typeof machines] || '请查看具体机型兼容页面';
}

function getFormatUsageInfo(format: string): string {
  const usageInfo = {
    'DST': '商业和工业刺绣，支持大型设计和复杂针法',
    'PES': '家用刺绣机，适合小型设计和个人用途',
    'EXP': '工业级刺绣，支持高速生产和精密控制',
    'JEF': '家用刺绣，特别适合 Janome 系列机型'
  };
  return usageInfo[format as keyof typeof usageInfo] || '通用刺绣格式';
}

function getFormatLimitations(format: string): string {
  const limitations = {
    'DST': '最大 100 万针，颜色变换有限制',
    'PES': '最大 10 万针，颜色数量限制在 64 种以内',
    'EXP': '最大 50 万针，跳针距离有限制',
    'JEF': '最大 20 万针，设计尺寸受机型限制'
  };
  return limitations[format as keyof typeof limitations] || '请查看格式详细说明';
}

function getMachineSupportedFormats(brand: string, model?: string): string {
  const formats = {
    'Brother': 'PES、PHC、PHX',
    'Janome': 'JEF、SEW、JPX',
    'Bernina': 'EXP、ART、ARX',
    'Tajima': 'DST、TAP',
    'Barudan': 'DST、FDR'
  };
  return formats[brand as keyof typeof formats] || '请查看机型说明书';
}

function getMachineOptimalSettings(brand: string, model?: string): string {
  return '建议使用我们的自动参数设置，已根据该机型优化密度、针距和补偿参数。具体参数可在转换页面查看。';
}

function getMachineCommonIssues(brand: string, model?: string): string {
  return '常见问题包括断线、鸟窝、偏位等。建议检查线张力、针号选择和面料固定。详细解决方案请查看故障排查页面。';
}