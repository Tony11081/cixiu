import { NextApiRequest, NextApiResponse } from 'next';

// 图片资源配置
const imageCategories = [
  {
    category: 'format-examples',
    images: [
      { filename: 'dst-format-example.jpg', title: 'DST格式示例', caption: '商业刺绣标准DST格式文件示例' },
      { filename: 'pes-format-example.jpg', title: 'PES格式示例', caption: 'Brother家用刺绣机PES格式文件示例' },
      { filename: 'exp-format-example.jpg', title: 'EXP格式示例', caption: 'Melco工业刺绣机EXP格式文件示例' },
      { filename: 'jef-format-example.jpg', title: 'JEF格式示例', caption: 'Janome刺绣机JEF格式文件示例' }
    ]
  },
  {
    category: 'conversion-previews',
    images: [
      { filename: 'png-to-dst-preview.jpg', title: 'PNG转DST预览', caption: 'PNG图片转DST刺绣文件的转换预览效果' },
      { filename: 'jpg-to-pes-preview.jpg', title: 'JPG转PES预览', caption: 'JPG照片转PES刺绣文件的转换预览效果' },
      { filename: 'svg-to-exp-preview.jpg', title: 'SVG转EXP预览', caption: 'SVG矢量图转EXP刺绣文件的转换预览效果' },
      { filename: 'png-to-jef-preview.jpg', title: 'PNG转JEF预览', caption: 'PNG图片转JEF刺绣文件的转换预览效果' }
    ]
  },
  {
    category: 'machine-compatibility',
    images: [
      { filename: 'tajima-machine.jpg', title: 'Tajima刺绣机', caption: 'Tajima商业刺绣机，支持DST格式' },
      { filename: 'brother-machine.jpg', title: 'Brother刺绣机', caption: 'Brother家用刺绣机，支持PES格式' },
      { filename: 'melco-machine.jpg', title: 'Melco刺绣机', caption: 'Melco工业刺绣机，支持EXP格式' },
      { filename: 'janome-machine.jpg', title: 'Janome刺绣机', caption: 'Janome刺绣机，支持JEF格式' }
    ]
  },
  {
    category: 'tutorial-steps',
    images: [
      { filename: 'step1-upload.jpg', title: '步骤1：上传图片', caption: '将PNG、JPG或SVG图片上传到转换工具' },
      { filename: 'step2-settings.jpg', title: '步骤2：调整参数', caption: '根据面料和机型调整密度和针法参数' },
      { filename: 'step3-preview.jpg', title: '步骤3：预览效果', caption: '查看转换后的针迹预览效果' },
      { filename: 'step4-download.jpg', title: '步骤4：下载文件', caption: '下载生成的刺绣文件进行制作' }
    ]
  },
  {
    category: 'stitch-types',
    images: [
      { filename: 'satin-stitch.jpg', title: '缎子绣', caption: '缎子绣针法适合文字和细线条' },
      { filename: 'fill-stitch.jpg', title: '满绣', caption: '满绣针法适合大面积填充' },
      { filename: 'running-stitch.jpg', title: '走针', caption: '走针适合轮廓和细节描边' },
      { filename: 'cross-hatch.jpg', title: '十字绣', caption: '十字绣针法适合装饰性图案' }
    ]
  },
  {
    category: 'quality-examples',
    images: [
      { filename: 'high-quality-result.jpg', title: '高质量刺绣效果', caption: 'AI优化后的高质量刺绣成品效果' },
      { filename: 'color-optimization.jpg', title: '颜色优化对比', caption: '自动颜色优化前后效果对比' },
      { filename: 'density-adjustment.jpg', title: '密度调整示例', caption: '不同密度设置对刺绣效果的影响' },
      { filename: 'fabric-compatibility.jpg', title: '面料兼容性', caption: '不同面料上的刺绣效果展示' }
    ]
  }
];

function generateImageSitemap(baseUrl: string): string {
  const imageUrls: string[] = [];

  imageCategories.forEach(category => {
    category.images.forEach(image => {
      const imageLoc = `${baseUrl}/images/${category.category}/${image.filename}`;
      imageUrls.push(`
  <url>
    <loc>${baseUrl}/${category.category}</loc>
    <image:image>
      <image:loc>${imageLoc}</image:loc>
      <image:title>${image.title}</image:title>
      <image:caption>${image.caption}</image:caption>
    </image:image>
  </url>`);
    });
  });

  // 添加转换工具页面的图片
  const convertTools = ['png-to-dst', 'png-to-pes', 'jpg-to-dst', 'jpg-to-pes', 'svg-to-dst', 'svg-to-exp'];
  convertTools.forEach(tool => {
    imageUrls.push(`
  <url>
    <loc>${baseUrl}/convert/${tool}</loc>
    <image:image>
      <image:loc>${baseUrl}/images/tools/${tool}-preview.png</image:loc>
      <image:title>${tool.toUpperCase()}转换工具预览</image:title>
      <image:caption>使用StitchFlow进行${tool.replace('-', '转')}的在线转换工具界面</image:caption>
    </image:image>
    <image:image>
      <image:loc>${baseUrl}/images/tools/${tool}-result.png</image:loc>
      <image:title>${tool.toUpperCase()}转换结果示例</image:title>
      <image:caption>${tool.replace('-', '转')}的高质量转换结果展示</image:caption>
    </image:image>
  </url>`);
  });

  // 添加格式页面的图片
  const formats = ['dst', 'pes', 'exp', 'jef'];
  formats.forEach(format => {
    imageUrls.push(`
  <url>
    <loc>${baseUrl}/glossary/${format}</loc>
    <image:image>
      <image:loc>${baseUrl}/images/formats/${format}-format.png</image:loc>
      <image:title>${format.toUpperCase()}格式详解</image:title>
      <image:caption>${format.toUpperCase()}刺绣文件格式的技术规格和兼容性说明</image:caption>
    </image:image>
    <image:image>
      <image:loc>${baseUrl}/images/formats/${format}-machines.png</image:loc>
      <image:title>${format.toUpperCase()}兼容机型</image:title>
      <image:caption>支持${format.toUpperCase()}格式的刺绣机品牌和型号展示</image:caption>
    </image:image>
  </url>`);
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${imageUrls.join('')}
</urlset>`;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const baseUrl = process.env.NEXT_PUBLIC_WEB_URL || 'https://stitchflow.com';
  
  res.setHeader('Content-Type', 'text/xml');
  res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
  
  const sitemap = generateImageSitemap(baseUrl);
  res.write(sitemap);
  res.end();
}