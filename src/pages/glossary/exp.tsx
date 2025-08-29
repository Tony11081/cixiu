import FormatPage from '@/components/glossary/FormatPage';

export default function EXPPage() {
  return (
    <FormatPage
      format="EXP"
      fullName="Melco EXP"
      description="EXP (Expanded) 是由Melco公司开发的工业级刺绣文件格式，专为高速、高精度的工业刺绣应用设计。该格式优化了数据结构以支持快速处理和大规模生产需求。"
      developer="Melco Embroidery Systems"
      yearIntroduced={1985}
      primaryUse="工业级高速刺绣"
      specifications={{
        maxStitches: 500000,
        maxJumps: 255,
        maxColors: 256,
        fileSize: '20KB - 1.5MB',
        resolution: '0.1mm',
        supports3D: false,
        supportsMetadata: false
      }}
      compatibleMachines={[
        {
          brand: 'Melco',
          models: ['Amaya XT', 'EMT16X', 'Bravo', 'Epoch'],
          notes: '原生支持，性能最优'
        },
        {
          brand: 'Bernina',
          models: ['E16', 'B500', 'B700E', 'B880Plus'],
          notes: '工业机型完全兼容'
        },
        {
          brand: 'Pfaff',
          models: ['商用系列', '工业系列'],
          notes: '通过软件转换支持'
        },
        {
          brand: 'Husqvarna Viking',
          models: ['商业系列'],
          notes: '部分机型支持'
        }
      ]}
      advantages={[
        '针对高速生产优化，处理效率高',
        '支持大型复杂设计（最多50万针）',
        '跳针处理优化，减少停机时间',
        '工业级稳定性和可靠性',
        '支持精确的颜色控制',
        '文件结构紧凑，读取速度快',
        '适合自动化生产线',
        '支持批量处理和队列管理'
      ]}
      limitations={[
        '主要限于Melco和Bernina系统',
        '不包含设计元数据',
        '缺少可视化预览信息',
        '格式相对封闭，第三方支持有限',
        '不支持字体编辑功能',
        '颜色信息需要外部管理',
        '学习曲线较陡峭'
      ]}
      fileExample={{
        url: '/examples/industrial-logo.exp',
        name: 'industrial-logo.exp',
        size: '42.8 KB'
      }}
      relatedFormats={['DST', 'EMD', 'CND', 'TAP']}
      technicalDetails={
        <div className="prose max-w-none">
          <h4 className="text-lg font-semibold mb-3">文件结构</h4>
          <p className="text-gray-700 mb-4">
            EXP文件采用简洁的二进制格式，直接存储针迹命令序列。没有复杂的头部信息，
            所有数据都专注于针迹执行，这使得文件读取和处理速度极快。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">坐标系统</h4>
          <p className="text-gray-700 mb-4">
            使用16位有符号整数存储坐标，精度为0.1mm。支持更大的设计尺寸，
            坐标范围可达±3276.7mm，满足工业级大幅面刺绣需求。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">命令优化</h4>
          <ul className="list-disc list-inside text-gray-700 space-y-1">
            <li><strong>高效编码</strong>：针迹命令采用变长编码，节省存储空间</li>
            <li><strong>跳针优化</strong>：智能跳针算法，减少不必要的移动</li>
            <li><strong>颜色切换</strong>：优化的颜色变换指令，提高换线效率</li>
            <li><strong>速度控制</strong>：支持不同区域的速度调节</li>
          </ul>
          
          <h4 className="text-lg font-semibold mb-3">工业应用特性</h4>
          <p className="text-gray-700 mb-4">
            EXP格式专为工业环境设计，支持24小时连续运行、批量队列处理和
            生产线集成。文件可以包含生产指令和质量控制参数。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">Melco生态系统</h4>
          <p className="text-gray-700 mb-4">
            与Melco的DesignShop软件、生产管理系统和质量控制工具深度集成，
            提供从设计到生产的完整解决方案。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">性能优化</h4>
          <p className="text-gray-700">
            针对高速刺绣机优化，支持每分钟1500针以上的速度，同时保持
            精确的定位和稳定的线张力控制。
          </p>
        </div>
      }
    />
  );
}