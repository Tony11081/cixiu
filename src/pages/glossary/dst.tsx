import FormatPage from '@/components/glossary/FormatPage';

export default function DSTPage() {
  return (
    <FormatPage
      format="DST"
      fullName="Tajima DST"
      description="DST (Data Stitch Tajima) 是最广泛使用的商业和工业刺绣文件格式，由Tajima公司开发。作为行业标准，DST格式几乎被所有主流刺绣机品牌支持，是专业刺绣行业的首选格式。"
      developer="Tajima"
      yearIntroduced={1980}
      primaryUse="商业和工业刺绣"
      specifications={{
        maxStitches: 1000000,
        maxJumps: 32767,
        maxColors: 999,
        fileSize: '10KB - 2MB',
        resolution: '0.1mm',
        supports3D: false,
        supportsMetadata: true
      }}
      compatibleMachines={[
        {
          brand: 'Tajima',
          models: ['TFMX-IIC', 'TMAR-K', 'TCMX', 'TMEX-C'],
          notes: '原生支持，最佳兼容性'
        },
        {
          brand: 'SWF',
          models: ['K-UHS系列', 'K-UN系列', 'K-UH系列'],
          notes: '完全兼容，工业级应用'
        },
        {
          brand: 'Happy',
          models: ['HCG-1501', 'HCH-701', 'HCG-1506'],
          notes: '支持所有DST功能'
        },
        {
          brand: 'ZSK',
          models: ['RACER', 'JCZ0209', 'JCZ0218'],
          notes: '高速生产优化'
        },
        {
          brand: 'Barudan',
          models: ['BEAT-901', 'BEAT-802', 'BENS-340MC'],
          notes: '多头机型专业支持'
        },
        {
          brand: 'Melco',
          models: ['Amaya XT', 'EMT16X', 'Bravo'],
          notes: '需要格式转换，兼容性良好'
        }
      ]}
      advantages={[
        '通用性强，几乎所有刺绣机都支持',
        '文件结构简单，处理速度快',
        '支持大型复杂设计（最多100万针）',
        '颜色变换数量几乎无限制',
        '工业标准，质量可靠',
        '文件体积小，传输方便',
        '支持高精度坐标定位',
        '适合批量生产和自动化'
      ]}
      limitations={[
        '不包含原始设计信息，无法编辑',
        '不支持字体信息和文本编辑',
        '颜色信息需要单独管理',
        '缺少面料和针法类型信息',
        '不支持3D立体效果',
        '跳针距离有限制（最大127个单位）',
        '不包含设计版权和作者信息'
      ]}
      fileExample={{
        url: '/examples/sample-logo.dst',
        name: 'sample-logo.dst',
        size: '15.2 KB'
      }}
      relatedFormats={['PES', 'EXP', 'JEF', 'VP3']}
      technicalDetails={
        <div className="prose max-w-none">
          <h4 className="text-lg font-semibold mb-3">文件结构</h4>
          <p className="text-gray-700 mb-4">
            DST文件采用二进制格式，由文件头（512字节）和针迹数据组成。文件头包含设计信息、
            针数统计、颜色变换次数和设计边界等元数据。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">坐标系统</h4>
          <p className="text-gray-700 mb-4">
            使用笛卡尔坐标系，以0.1mm为单位。坐标范围为-2048到+2047个单位，
            对应实际尺寸约为-204.8mm到+204.7mm。
          </p>
          
          <h4 className="text-lg font-semibold mb-3">命令类型</h4>
          <ul className="list-disc list-inside text-gray-700 space-y-1">
            <li><strong>普通针迹</strong>：包含X、Y坐标的移动和下针命令</li>
            <li><strong>跳针</strong>：不下针的移动，用于跨越空白区域</li>
            <li><strong>颜色变换</strong>：指示换线的位置</li>
            <li><strong>修剪</strong>：自动剪线命令</li>
            <li><strong>结束</strong>：设计完成标记</li>
          </ul>
          
          <h4 className="text-lg font-semibold mb-3">优化建议</h4>
          <p className="text-gray-700">
            为获得最佳效果，建议针距控制在0.3-12mm之间，避免过短或过长的针迹。
            跳针距离应控制在合理范围内，减少不必要的线头修剪。
          </p>
        </div>
      }
    />
  );
}