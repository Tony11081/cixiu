import HowToPage from '@/components/how-to/HowToPage';

export default function PngToEmbroideryTutorial() {
  return (
    <HowToPage
      title="如何将PNG图片转换为刺绣文件"
      description="详细介绍如何使用StitchFlow将PNG图片转换为专业刺绣文件，包含参数设置、质量优化和常见问题解决方案。"
      category="基础教程"
      difficulty="beginner"
      estimatedTime="15分钟"
      lastUpdated="2025年1月15日"
      author="StitchFlow团队"
      tags={["PNG转换", "刺绣设计", "新手教程", "图片处理"]}
      prerequisites={[
        "准备好高质量的PNG图片（推荐300DPI以上）",
        "了解基本的刺绣概念",
        "确定目标刺绣机类型"
      ]}
      materials={[
        "PNG格式图片文件",
        "电脑或移动设备",
        "稳定的网络连接",
        "目标刺绣机型号信息"
      ]}
      steps={[
        {
          title: "准备PNG图片",
          content: `
            <p>选择合适的PNG图片是成功转换的关键。理想的图片应该具有以下特征：</p>
            <ul class="list-disc list-inside mt-2 space-y-1">
              <li>分辨率至少300DPI，确保细节清晰</li>
              <li>主体明确，背景简洁或透明</li>
              <li>颜色不超过12种，避免过于复杂的渐变</li>
              <li>图片尺寸适合目标绣框（如10cm x 10cm）</li>
            </ul>
          `,
          image: {
            src: "/images/tutorials/step1-prepare-png.jpg",
            alt: "准备PNG图片的示例，显示清晰的logo设计"
          },
          tips: [
            "透明背景的PNG文件转换效果更好",
            "避免使用过小或模糊的图片",
            "简单的几何图形和文字效果最佳"
          ],
          warnings: [
            "版权图片需要获得使用授权",
            "过于复杂的照片可能需要简化处理"
          ]
        },
        {
          title: "访问转换工具",
          content: `
            <p>打开StitchFlow的PNG转换页面：</p>
            <ol class="list-decimal list-inside mt-2 space-y-1">
              <li>访问 <a href="/convert" class="text-blue-600 hover:underline">转换工具页面</a></li>
              <li>选择"PNG转换"分类</li>
              <li>根据目标机型选择输出格式（DST/PES/EXP/JEF）</li>
            </ol>
            <p class="mt-3">不确定选择哪种格式？参考我们的<a href="/glossary" class="text-blue-600 hover:underline">格式对比指南</a>。</p>
          `,
          image: {
            src: "/images/tutorials/step2-select-tool.jpg",
            alt: "StitchFlow转换工具选择界面"
          },
          tips: [
            "DST格式通用性最强，适合大多数商业机型",
            "PES格式适合Brother家用机",
            "不确定时可以同时生成多种格式"
          ]
        },
        {
          title: "上传PNG文件",
          content: `
            <p>将准备好的PNG文件上传到转换器：</p>
            <ol class="list-decimal list-inside mt-2 space-y-1">
              <li>点击上传区域或拖拽文件到指定位置</li>
              <li>等待文件上传完成（通常几秒钟）</li>
              <li>确认预览图片显示正确</li>
            </ol>
            <p class="mt-3">系统支持最大10MB的PNG文件，推荐文件大小在1-5MB之间以获得最佳处理速度。</p>
          `,
          image: {
            src: "/images/tutorials/step3-upload-file.jpg",
            alt: "文件上传界面，显示拖拽上传区域"
          },
          tips: [
            "支持拖拽上传，操作更便捷",
            "可以使用示例图片快速体验功能",
            "上传后可以查看图片基本信息"
          ],
          warnings: [
            "确保文件格式正确（.png后缀）",
            "网络不稳定时可能需要重试上传"
          ]
        },
        {
          title: "调整转换参数",
          content: `
            <p>根据实际需求调整转换参数以获得最佳效果：</p>
            <ul class="list-disc list-inside mt-2 space-y-2">
              <li><strong>面料类型</strong>：选择目标面料（棉质、牛仔、丝绸等）</li>
              <li><strong>针迹密度</strong>：控制刺绣的细致程度（2-6针/mm）</li>
              <li><strong>颜色数量</strong>：设置最大使用颜色数（建议6-12种）</li>
              <li><strong>背景处理</strong>：选择是否自动移除背景</li>
            </ul>
          `,
          image: {
            src: "/images/tutorials/step4-adjust-parameters.jpg",
            alt: "参数调整面板，显示各种设置选项"
          },
          tips: [
            "棉质面料使用4.0针/mm密度效果好",
            "颜色过多会增加换线次数和制作成本",
            "透明背景的PNG无需开启背景移除"
          ]
        },
        {
          title: "预览转换效果",
          content: `
            <p>在正式转换前预览效果：</p>
            <ol class="list-decimal list-inside mt-2 space-y-1">
              <li>查看AI生成的针迹预览图</li>
              <li>检查颜色映射是否准确</li>
              <li>确认设计尺寸符合要求</li>
              <li>如有问题，返回调整参数</li>
            </ol>
            <p class="mt-3">预览功能帮助您在下载前发现潜在问题，节省时间和材料成本。</p>
          `,
          image: {
            src: "/images/tutorials/step5-preview-result.jpg",
            alt: "转换预览界面，对比原图和针迹效果"
          },
          tips: [
            "仔细检查细节区域的针迹分布",
            "确认颜色变换次数合理",
            "注意设计边界是否完整"
          ]
        },
        {
          title: "下载刺绣文件",
          content: `
            <p>确认效果满意后下载刺绣文件：</p>
            <ol class="list-decimal list-inside mt-2 space-y-1">
              <li>点击"生成刺绣文件"按钮</li>
              <li>等待AI处理完成（1-3分钟）</li>
              <li>下载生成的刺绣文件</li>
              <li>保存参数信息备用</li>
            </ol>
            <p class="mt-3">建议同时下载参数说明文件，包含针距、密度等重要信息。</p>
          `,
          image: {
            src: "/images/tutorials/step6-download-file.jpg",
            alt: "文件下载界面，显示生成的刺绣文件"
          },
          tips: [
            "下载的文件包含完整的刺绣指令",
            "参数文件有助于后续调整和复制",
            "建议测试小样本后再进行批量制作"
          ]
        }
      ]}
      troubleshooting={[
        {
          problem: "上传的PNG图片显示模糊或失真",
          solution: "检查原图分辨率，建议使用300DPI以上的高清图片，或尝试放大图片尺寸后重新上传。"
        },
        {
          problem: "转换后颜色与原图差异很大",
          solution: "调整颜色数量设置，增加允许的颜色种类，或手动调整颜色映射参数。"
        },
        {
          problem: "生成的刺绣文件针迹过密或过稀",
          solution: "重新调整针迹密度参数，棉质面料建议3.5-4.5针/mm，其他面料参考参数建议。"
        },
        {
          problem: "下载的文件无法在刺绣机上识别",
          solution: "确认选择了正确的输出格式，检查刺绣机型号对应的文件格式，必要时重新转换。"
        }
      ]}
      relatedTutorials={[
        {
          title: "JPG照片转刺绣教程",
          description: "学习如何将JPG照片转换为精美的刺绣作品",
          href: "/how-to/jpg-photo-embroidery",
          difficulty: "intermediate",
          estimatedTime: "25分钟"
        },
        {
          title: "SVG矢量图转刺绣",
          description: "掌握矢量图转刺绣的高级技巧",
          href: "/how-to/svg-logo-embroidery",
          difficulty: "intermediate",
          estimatedTime: "20分钟"
        },
        {
          title: "刺绣格式选择指南",
          description: "了解如何为不同机型选择合适的刺绣格式",
          href: "/how-to/choose-embroidery-format",
          difficulty: "beginner",
          estimatedTime: "10分钟"
        }
      ]}
      downloadableResources={[
        {
          title: "PNG转换参数对照表",
          description: "不同面料和机型的推荐参数设置",
          url: "/downloads/png-conversion-parameters.pdf",
          type: "PDF"
        },
        {
          title: "示例PNG文件包",
          description: "包含多种类型的测试PNG文件",
          url: "/downloads/sample-png-files.zip",
          type: "ZIP"
        },
        {
          title: "颜色映射模板",
          description: "常用线材颜色对照表",
          url: "/downloads/color-mapping-template.xlsx",
          type: "Excel"
        }
      ]}
      videoUrl="https://www.youtube.com/embed/example-video-id"
    />
  );
}