import ConvertToolPage from '@/components/convert/ConvertToolPage';

export default function JpgToDstPage() {
  const handleConvert = async (file: File, params: any) => {
    console.log('Converting JPG to DST:', file.name, params);
    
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
      sourceFormat="JPG"
      targetFormat="DST"
      description="将JPG照片转换为DST刺绣文件，适用于商业和工业刺绣机。智能处理照片细节，优化颜色过渡，生成高质量刺绣针法。"
      supportedMachines={[
        'Tajima TFMX-IIC',
        'SWF K-UHS系列',
        'Happy HCG-1506',
        'ZSK RACER系列',
        'Barudan BEAT-901',
        'Ricoma MT-1501TC'
      ]}
      fabricTypes={[
        'cotton', 'denim', 'canvas', 'twill', 'polyester', 'leather'
      ]}
      exampleImages={[
        {
          src: '/images/examples/portrait-photo.jpg',
          alt: 'Portrait Photo Example',
          title: '人物肖像'
        },
        {
          src: '/images/examples/landscape-photo.jpg',
          alt: 'Landscape Photo Example', 
          title: '风景照片'
        },
        {
          src: '/images/examples/product-photo.jpg',
          alt: 'Product Photo Example',
          title: '产品照片'
        }
      ]}
      parameterTips={[
        {
          title: '照片预处理',
          description: '建议先调整对比度和饱和度',
          value: '对比度 +20%, 饱和度 +10%'
        },
        {
          title: '颜色简化',
          description: '照片转刺绣的颜色建议',
          value: '6-12 种主要颜色'
        },
        {
          title: '细节保留',
          description: '针对照片优化的密度设置',
          value: '4.5-5.5 针/mm'
        },
        {
          title: '渐变处理',
          description: '照片渐变的针法处理',
          value: '混合填充 + 方向变化'
        }
      ]}
      onConvert={handleConvert}
    />
  );
}