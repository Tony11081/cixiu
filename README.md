# 🎯 StitchFlow - AI智能刺绣数字化平台

基于AI技术的专业刺绣图像转换平台，将任何图像智能转换为高质量刺绣文件。

![StitchFlow Preview](preview.png)

## 🚀 核心功能

### 智能图像处理引擎
- **多格式支持**: PNG、JPG、GIF、BMP等常见格式
- **智能去背**: Alpha透明度、白背景去除、GrabCut算法
- **颜色量化**: K-means聚类、中位切分算法，支持2-12种颜色
- **轮廓提取**: OpenCV边缘检测、形态学处理、噪声过滤
- **尺寸优化**: 毫米级精确控制，DPI转换，宽高比保持

### AI智能代理系统
- **🧠 图像分析智能体**: Claude 3.5 Sonnet驱动的视觉理解
- **👨‍🎨 刺绣专家智能体**: 20年工艺经验知识库，智能参数优化
- **🎭 编排协调器**: 8阶段处理流程，并发处理，实时监控

### 专业针法生成系统
- **三种主要针法**:
  - 🧵 走针(Run): 细线条和轮廓
  - ✨ 缎面针(Satin): 光滑表面效果  
  - 🔲 填充针(Fill): 大面积区域填充
- **智能针法选择**: 基于区域大小、宽高比自动选择最优针法
- **底衬支持**: Edge-run、锯齿底衬，增强刺绣稳定性

### 多格式输出引擎
- **DST格式**: Tajima标准，专业刺绣机首选
- **PES格式**: Brother品牌，家用刺绣机支持
- **EXP格式**: Melco格式，工业级设备
- **JEF格式**: Janome专用格式

### 专业面料预设库
- **8种专业面料**: 纯棉、针织、卫衣、帆布、毛巾、人造革、牛仔、丝绸
- **详细参数配置**: 针头选择、线重建议、绷框压力、稳定剂类型
- **绷框规格**: 从100x100到360x200超宽绷框

## 🛠 技术架构

### 后端核心
- **Next.js 15** + TypeScript - 现代全栈框架
- **Drizzle ORM** + PostgreSQL - 数据持久化
- **AI SDK** - OpenAI、Claude等多模型支持
- **NextAuth.js** - 身份认证系统

### 前端技术
- **React 19** - 最新React特性
- **Tailwind CSS** - 原子化CSS
- **shadcn/ui** - 高质量组件库
- **next-intl** - 国际化支持

### AI集成
- **Claude 3.5 Sonnet** - 图像分析和专家咨询
- **多模态AI** - 图像理解+专业知识双重智能
- **参数优化** - 20+参数的智能调整

## 📁 项目结构

```
src/
├── app/                    # Next.js App Router
│   ├── api/embroidery/     # 刺绣相关API
│   └── [locale]/convert/   # 转换页面
├── components/embroidery/  # 刺绣组件
├── core/                   # 核心功能模块
│   ├── image-processor.ts  # 图像处理引擎
│   ├── stitch-generator.ts # 针法生成系统
│   └── format-converter.ts # 格式转换器
├── ai-agents/              # AI代理系统
│   ├── image-analyzer.ts   # 图像分析智能体
│   ├── embroidery-expert.ts # 刺绣专家智能体
│   └── orchestrator.ts     # 编排协调器
├── services/embroidery.ts  # 刺绣业务逻辑
├── models/embroidery.ts    # 数据模型
├── presets/               # 面料预设配置
└── types/embroidery.d.ts  # TypeScript类型定义
```

## 🚀 快速开始

1. 克隆项目

```bash
git clone https://github.com/sewgen/stitchflow.git
cd stitchflow
```

2. 安装依赖

```bash
pnpm install
```

3. 配置环境变量

```bash
cp .env.example .env.development
```

4. 启动开发服务器

```bash
pnpm dev
```

5. 访问应用

打开 [http://localhost:3000/convert](http://localhost:3000/convert) 开始使用

## ⚙ 环境配置

### 必需的环境变量

```env
# 数据库
DATABASE_URL="postgresql://user:password@localhost:5432/stitchflow"

# AI服务
OPENAI_API_KEY="sk-..."
ANTHROPIC_API_KEY="sk-ant-..."

# 文件存储
NEXT_PUBLIC_STORAGE_URL="https://your-storage.com"
STORAGE_ACCESS_KEY="your-access-key"
STORAGE_SECRET_KEY="your-secret-key"

# 认证
NEXTAUTH_SECRET="your-secret"
NEXTAUTH_URL="http://localhost:3000"

# Google登录 (可选)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

## Deploy

- Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsewgen%2Fsewgen-platform&project-name=sewgen-project&repository-name=sewgen-project&redirect-url=https%3A%2F%2Fsewgen.com&demo-title=SewGen&demo-description=AI%20Intelligent%20Embroidery%20Digitization%20Platform&demo-url=https%3A%2F%2Fsewgen.com&demo-image=https%3A%2F%2Fpbs.twimg.com%2Fmedia%2FGgGSW3La8AAGJgU%3Fformat%3Djpg%26name%3Dlarge)

- Deploy to Cloudflare

for new project, clone with branch "cloudflare"

```shell
git clone -b cloudflare https://github.com/sewgen/sewgen-platform.git
```

for exist project, checkout to branch "cloudflare"

```shell
git checkout cloudflare
```

1. Customize your environment variables

```bash
cp .env.example .env.production
cp wrangler.toml.example wrangler.toml
```

edit your environment variables in `.env.production`

and put all the environment variables under `[vars]` in `wrangler.toml`

2. Deploy

```bash
npm run cf:deploy
```

## Community

- [SewGen](https://sewgen.com)
- [Documentation](https://docs.sewgen.com)

## License

- [SewGen AI Embroidery Platform License Agreement](LICENSE)
