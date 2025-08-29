import ConvertToolPage from '@/components/convert/ConvertToolPage';

export default function PngToPesPage() {
  const handleConvert = async (file: File, params: any) => {
    console.log('Converting PNG to PES:', file.name, params);
    
    const formData = new FormData();
    formData.append('image', file);
    formData.append('targetFormat', 'PES');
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
      sourceFormat="PNG"
      targetFormat="PES"
      description="将PNG图片转换为PES刺绣文件，专为Brother、Babylock等家用刺绣机设计。智能优化颜色映射和针迹密度，适合个人DIY和小批量定制。"
      supportedMachines={[
        'Brother PE-800',
        'Brother SE-1900',
        'Brother XM2701',
        'Babylock Ellure Plus',
        'Babylock Meridian',
        'Brother Innov-is VE2200'
      ]}
      fabricTypes={[
        'cotton', 'linen', 'canvas', 'felt', 'fleece'
      ]}
      exampleImages={[
        {
          src: '/images/examples/home-logo.png',
          alt: 'Home Logo Example',
          title: '家庭标志'
        },
        {
          src: '/images/examples/kids-design.png',
          alt: 'Kids Design Example',
          title: '儿童图案'
        },
        {
          src: '/images/examples/flower-pattern.png',
          alt: 'Flower Pattern Example',
          title: '花卉图案'
        }
      ]}
      parameterTips={[
        {
          title: '家用机密度',
          description: '适合家用刺绣机的推荐密度',
          value: '4.0-5.0 针/mm'
        },
        {
          title: 'PES针数限制',
          description: 'PES格式的最大针迹限制',
          value: '100,000 针'
        },
        {
          title: '绣框尺寸',
          description: '常见家用机绣框大小',
          value: '100×100mm / 130×180mm'
        },
        {
          title: '颜色数量',
          description: 'PES支持的最大颜色数',
          value: '最多 64 色'
        }
      ]}
      onConvert={handleConvert}
    />
  );
}