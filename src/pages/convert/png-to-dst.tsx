import ConvertToolPage from '@/components/convert/ConvertToolPage';

export default function PngToDstPage() {
  const handleConvert = async (file: File, params: any) => {
    // This will integrate with the existing embroidery API
    console.log('Converting PNG to DST:', file.name, params);
    
    // For now, simulate the API call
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
        // Handle successful conversion
      }
    } catch (error) {
      console.error('Conversion failed:', error);
    }
  };

  return (
    <ConvertToolPage
      sourceFormat="PNG"
      targetFormat="DST"
      description="将PNG图片转换为DST刺绣文件，适用于Tajima、SWF、Happy等商业刺绣机。支持自动颜色优化、密度调整和针法生成，确保最佳刺绣效果。"
      supportedMachines={[
        'Tajima TFMX-IIC',
        'SWF K-Series', 
        'Happy HCH-701',
        'ZSK RACER',
        'Barudan BEAT',
        'Melco Amaya XT'
      ]}
      fabricTypes={[
        'cotton', 'denim', 'canvas', 'twill', 'polyester'
      ]}
      exampleImages={[
        {
          src: '/images/examples/logo-simple.png',
          alt: 'Simple Logo Example',
          title: '简单标志'
        },
        {
          src: '/images/examples/text-design.png', 
          alt: 'Text Design Example',
          title: '文字设计'
        },
        {
          src: '/images/examples/cartoon-character.png',
          alt: 'Cartoon Character Example', 
          title: '卡通角色'
        }
      ]}
      parameterTips={[
        {
          title: '商业刺绣密度',
          description: '适合大规模生产的标准密度设置',
          value: '3.5-4.5 针/mm'
        },
        {
          title: '最大针数限制', 
          description: 'DST格式支持的最大针迹数量',
          value: '1,000,000 针'
        },
        {
          title: '推荐针距',
          description: '避免断线的最佳针距设置',
          value: '2.5-12mm'
        },
        {
          title: '颜色变换',
          description: 'DST支持的颜色变换数量',
          value: '最多 999 色'
        }
      ]}
      onConvert={handleConvert}
    />
  );
}