import FormatPage from '@/components/glossary/FormatPage';

export default function PESPage() {
  return (
    <FormatPage
      format="PES"
      fullName="Brother PES"
      description="PES 是由Brother公司开发的家用刺绣机文件格式，专为个人用户和小批量制作设计。该格式不仅包含针迹信息，还支持丰富的元数据，如颜色信息、设计预览和打印布局等功能。"
      developer="Brother Industries"
      yearIntroduced={1990}
      primaryUse="家用刺绣和个人DIY"
      specifications={{
        maxStitches: 100000,
        maxJumps: 127,
        maxColors: 64,
        fileSize: '5KB - 500KB',
        resolution: '0.1mm',
        supports3D: false,
        supportsMetadata: true
      }}
      compatibleMachines={[
        {
          brand: 'Brother',
          models: ['PE-800', 'SE-1900', 'XM2701', 'Innov-is VE2200'],
          notes: '原生支持，功能完整'
        },
        {
          brand: 'Babylock',
          models: ['Ellure Plus', 'Meridian', 'Unity', 'Alliance'],
          notes: 'Brother技术授权，完全兼容'
        },
        {
          brand: 'Janome',
          models: ['MC500E', 'MC550E', 'Horizon MC12000'],
          notes: '通过转换支持，部分功能受限'
        },
        {
          brand: 'Singer',
          models: ['Futura XL-580', 'XL-420', 'SE340'],
          notes: '基本针迹兼容'
        }
      ]}
      advantages={[
        '支持丰富的元数据和预览信息',
        '颜色信息完整，包含线号对照',
        '文件结构清晰，易于软件识别',
        '支持设计缩略图和打印预览',
        '家用机优化，操作简单',
        '支持Brother独有的填充算法',
        '文件体积适中，传输便捷',
        '向下兼容性好'
      ]}
      limitations={[
        '针数限制较低，不适合大型设计',
        '跳针距离限制严格',
        '主要支持Brother系列机型',
        '颜色数量限制在64种以内',
        '不支持工业级高速生产',
        '复杂图案可能出现简化',
        '格式专有性较强'
      ]}
      fileExample={{
        url: '/examples/home-design.pes',
        name: 'home-design.pes',
        size: '28.5 KB'
      }}
      relatedFormats={['PHC', 'PHX', 'DST', 'JEF']}
      technicalDetails={
        <div className="prose max-w-none">
          <h4 className="text-lg font-semibold mb-3">文件结构</h4>
          <p className="text-gray-700 mb-4">
            PES文件包含两个主要部分：PES头部信息和PEC针迹数据。头部存储设计元数据、
            颜色表和缩略图，PEC部分包含实际的针迹指令。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">颜色管理</h4>
          <p className="text-gray-700 mb-4">
            支持完整的颜色信息，包括RGB值、线号对照和Brother标准色卡。
            每种颜色都有对应的线材编号，方便用户准备绣线。
          </p>
          
          <h4 className="text-lg font-semibent mb-3">特有功能</h4>
          <ul className="list-disc list-inside text-gray-700 space-y-1">
            <li><strong>PhotoStitch</strong>：照片转刺绣的专用算法</li>
            <li><strong>Fabric Selector</strong>：面料类型选择和参数优化</li>
            <li><strong>Color Sort</strong>：智能颜色排序减少换线次数</li>
            <li><strong>Preview</strong>：设计预览和打印布局</li>
            <li><strong>Hoop Selection</strong>：自动绣框选择提醒</li>
          </ul>
          
          <h4 className="text-lg font-semibold mb-3">使用建议</h4>
          <p className="text-gray-700">
            PES格式最适合10cm x 10cm以内的小型设计，如徽标、装饰图案和个人定制。
            对于复杂的照片级设计，建议使用Brother PE-Design软件的PhotoStitch功能。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">Brother生态系统</h4>
          <p className="text-gray-700">
            PES格式深度整合Brother的软硬件生态，包括PE-Design软件、ScanNCut切割机
            和iBroidery.com在线服务，为用户提供完整的创作体验。
          </p>
        </div>
      }
    />
  );
}