import ConvertToolPage from '@/components/convert/ConvertToolPage';

export default function SvgToDstPage() {
  const handleConvert = async (file: File, params: any) => {
    console.log('Converting SVG to DST:', file.name, params);
    
    const formData = new FormData();
    formData.append('image', file);
    formData.append('targetFormat', 'DST');
    formData.append('settings', JSON.stringify(params));
    
    try {
      const response = await fetch('/api/embroidery/upload', {
        method: 'POST',
        body: formData
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log('Conversion result:', result);
      }
    } catch (error) {
      console.error('Conversion failed:', error);
    }
  };

  return (
    <ConvertToolPage
      sourceFormat="SVG"
      targetFormat="DST"
      description="将SVG矢量图转换为DST刺绣文件，完美保持图形的清晰度和精度。适合标志、图标和几何图案的专业刺绣制作。"
      supportedMachines={[
        'Tajima TFMX-IIC',
        'SWF K-UHS1206',
        'Happy HCG-1501',
        'ZSK RACER',
        'Barudan BEAT-802',
        'Melco Amaya XT'
      ]}
      fabricTypes={[
        'cotton', 'denim', 'canvas', 'felt', 'polyester'
      ]}
      exampleImages={[
        {
          src: '/images/examples/company-logo.svg',
          alt: 'Company Logo SVG Example',
          title: '公司标志'
        },
        {
          src: '/images/examples/geometric-pattern.svg',
          alt: 'Geometric Pattern SVG Example',
          title: '几何图案'
        },
        {
          src: '/images/examples/vector-icon.svg',
          alt: 'Vector Icon SVG Example',
          title: '矢量图标'
        }
      ]}
      parameterTips={[
        {
          title: '矢量优势',
          description: 'SVG可无损缩放到任意尺寸',
          value: '完美适配各种绣框'
        },
        {
          title: '路径优化',
          description: '自动优化矢量路径为针法',
          value: '智能路径识别'
        },
        {
          title: '轮廓处理',
          description: '矢量轮廓的针法转换',
          value: '走针/缎子绣'
        },
        {
          title: '填充模式',
          description: 'SVG填充区域的刺绣处理',
          value: '平包针/满绣'
        }
      ]}
      onConvert={handleConvert}
    />
  );
}