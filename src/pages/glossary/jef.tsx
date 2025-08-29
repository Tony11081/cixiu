import FormatPage from '@/components/glossary/FormatPage';

export default function JEFPage() {
  return (
    <FormatPage
      format="JEF"
      fullName="Janome JEF"
      description="JEF (Janome Embroidery Format) 是由Janome公司开发的刺绣文件格式，专为Janome和Elna系列刺绣机设计。该格式在家用和半商业刺绣领域广受欢迎，以其稳定性和易用性著称。"
      developer="Janome Sewing Machine Co."
      yearIntroduced={1988}
      primaryUse="家用和半商业刺绣"
      specifications={{
        maxStitches: 200000,
        maxJumps: 127,
        maxColors: 79,
        fileSize: '8KB - 800KB',
        resolution: '0.1mm',
        supports3D: false,
        supportsMetadata: true
      }}
      compatibleMachines={[
        {
          brand: 'Janome',
          models: ['MC500E', 'MC550E', 'Horizon MC12000', 'Skyline S9'],
          notes: '原生支持，所有功能可用'
        },
        {
          brand: 'Elna',
          models: ['eXpressive 860', 'eXcellence 780+', 'eXperience 560'],
          notes: 'Janome技术，完全兼容'
        },
        {
          brand: 'Brother',
          models: ['部分高端机型'],
          notes: '通过软件转换支持'
        },
        {
          brand: 'Pfaff',
          models: ['Creative系列'],
          notes: '基本功能兼容'
        }
      ]}
      advantages={[
        '针对家用机优化，操作简便',
        '支持中等规模设计（最多20万针）',
        '包含完整的设计信息和预览',
        '颜色管理系统完善',
        '支持设计分类和组织',
        '文件稳定性高，很少出错',
        '与Janome软件生态深度集成',
        '支持自动密度调整'
      ]}
      limitations={[
        '主要限于Janome/Elna机型',
        '颜色数量限制在79种',
        '跳针距离有限制',
        '不适合大规模工业生产',
        '第三方软件支持相对有限',
        '格式相对封闭',
        '高级功能需要专用软件'
      ]}
      fileExample={{
        url: '/examples/janome-pattern.jef',
        name: 'janome-pattern.jef',
        size: '35.7 KB'
      }}
      relatedFormats={['SEW', 'JPX', 'JAN', 'PES']}
      technicalDetails={
        <div className="prose max-w-none">
          <h4 className="text-lg font-semibold mb-3">文件结构</h4>
          <p className="text-gray-700 mb-4">
            JEF文件包含详细的头部信息，存储设计尺寸、针数统计、颜色信息和预览数据。
            针迹数据使用高效的编码方式，平衡了文件大小和读取速度。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">设计信息</h4>
          <p className="text-gray-700 mb-4">
            支持丰富的设计元数据，包括设计名称、创建日期、修改历史、
            建议绣框大小和推荐线材等信息。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">Janome特色功能</h4>
          <ul className="list-disc list-inside text-gray-700 space-y-1">
            <li><strong>自动密度调整</strong>：根据图案复杂度自动优化针迹密度</li>
            <li><strong>智能颜色排序</strong>：减少换线次数的颜色序列优化</li>
            <li><strong>绣框检测</strong>：自动检测和推荐合适的绣框尺寸</li>
            <li><strong>线张力提示</strong>：不同线材的张力设置建议</li>
            <li><strong>进度显示</strong>：刺绣过程中的详细进度信息</li>
          </ul>
          
          <h4 className="text-lg font-semibold mb-3">质量控制</h4>
          <p className="text-gray-700 mb-4">
            JEF格式内置质量检查机制，包括针迹密度验证、跳针距离检查和
            颜色变换优化，确保最终刺绣效果的一致性。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">软件生态</h4>
          <p className="text-gray-700 mb-4">
            与Janome Digitizer、AcuEdit和免费的AcuMonitor软件完美配合，
            提供从设计创建到刺绣监控的完整工作流程。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">兼容性说明</h4>
          <p className="text-gray-700 mb-4">
            不同版本的JEF格式可能存在细微差异，新版本通常向下兼容，
            但建议使用与机型匹配的软件版本创建文件。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">最佳实践</h4>
          <p className="text-gray-700">
            为获得最佳效果，建议设计尺寸控制在180mm x 130mm以内，
            颜色数量不超过15种，针迹密度根据面料类型进行调整。
          </p>
        </div>
      }
    />
  );
}