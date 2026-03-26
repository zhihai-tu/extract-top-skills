# 金牌话术萃取系统

## 项目概述

**金牌话术萃取系统**是一个基于AI大模型的智能催收话术管理平台，通过分析金牌催收员的对话案例，自动提取沟通策略、识别客户意图，并智能推荐最优话术，帮助提升催收效率和成功率。

### 核心功能

1. **差异化话术体系构建**
   - 通过大模型解析金牌催收员的沟通逻辑与话术特征
   - 结合客户意图标签（异议申诉、还款承诺等）与客群特征聚类
   - 输出适配不同场景的话术框架

2. **意图驱动的动态响应**
   - 建立"客户意图-最优回答"映射库
   - 针对客户实时反馈（拒绝还款、协商延期等）生成针对性应答策略
   - 提升沟通转化率

3. **机器人催收能力扩展**
   - 构建"客户类型+意图+话术"三维响应模板
   - 形成可迭代标准化话术池
   - 支持机器人从固定脚本向动态交互升级

## 已完成功能

### 1. 智能对话分析
- ✅ 自动识别客户意图（7种预定义意图）
- ✅ 客户标签自动分类（客户价值、逾期时长等）
- ✅ 情绪分析和关键要点提取
- ✅ 基于AI的话术智能推荐
- ✅ 分析中显示实时计时器与 Loading 状态，防止重复提交

### 2. 金牌话术提取
- ✅ 从成功对话案例中提取沟通策略
- ✅ 识别关键技巧和成功因素
- ✅ 自动生成标准化话术模板
- ✅ 话术自动添加到话术库
- ✅ 提取中显示实时计时器（AI处理约30～60秒），按钮禁用防止重复提交

### 3. 话术库管理
- ✅ 话术的增删改查
- ✅ 有效性评分跟踪
- ✅ 使用次数统计
- ✅ 按评分排序展示

### 4. 三维映射系统
- ✅ 客户标签 × 意图 × 话术的映射关系
- ✅ 优先级管理
- ✅ 智能匹配算法（优先数据库匹配，无匹配时回退AI推荐）

### 5. 对话历史记录
- ✅ 完整的对话分析历史
- ✅ AI分析结果存档
- ✅ 推荐话术追踪

### 6. 错误处理与可观测性
- ✅ AI调用失败时透传真实错误信息至前端，不再静默返回误导性提示
- ✅ 详细记录实际请求 URL、Model、HTTP 状态码，方便排查配置问题

## 技术架构

### 后端技术栈
- **Hono Framework** - 轻量级Web框架
- **Cloudflare D1** - SQLite数据库（本地开发使用 --local 模式）
- **AI服务集成** - 支持 OpenAI 及兼容接口（通过 `OPENAI_BASE_URL` 配置代理或第三方服务）
- **TypeScript** - 类型安全的开发体验

### 前端技术栈
- **TailwindCSS** - 响应式UI设计
- **Axios** - HTTP请求库
- **Font Awesome** - 图标库
- **原生JavaScript** - 轻量级前端交互

### 数据库设计
- **customer_tags** - 客户标签表
- **customer_intents** - 客户意图表
- **scripts** - 话术库表
- **script_mappings** - 三维映射表
- **conversations** - 对话记录表
- **gold_extractions** - 金牌话术提取记录表

## 访问地址

- **开发环境**: http://localhost:3000
- **健康检查**: http://localhost:3000/api/health

## API接口文档

### 对话分析
- `POST /api/analyze` - 分析对话并推荐话术
  ```json
  {
    "conversation_text": "对话内容",
    "customer_response": "客户回应（可选）"
  }
  ```

### 金牌话术提取
- `POST /api/extract` - 提取金牌话术
- `GET /api/extract/history` - 获取提取历史

### 话术管理
- `GET /api/scripts` - 获取所有话术
- `GET /api/scripts/:id` - 获取单个话术
- `POST /api/scripts` - 创建新话术
- `PUT /api/scripts/:id/effectiveness` - 更新有效性评分

### 客户标签管理
- `GET /api/tags` - 获取所有标签
- `POST /api/tags` - 创建新标签

### 意图管理
- `GET /api/intents` - 获取所有意图
- `POST /api/intents` - 创建新意图

### 映射关系
- `POST /api/mappings` - 创建映射关系
- `GET /api/mappings/match?tag_ids=1,2&intent_id=3` - 查找匹配话术

### 对话历史
- `GET /api/conversations?limit=20` - 获取对话历史

## 本地开发

### 环境要求
- Node.js 18+
- npm

### 安装依赖
```bash
npm install
```

### 配置环境变量

在项目根目录创建 `.dev.vars` 文件，填写以下内容：

```bash
OPENAI_API_KEY=your-api-key
OPENAI_BASE_URL=https://your-openai-compatible-endpoint/v1
OPENAI_MODEL=gpt-4o-mini
```

> `OPENAI_BASE_URL` 支持任何 OpenAI 兼容接口（官方或第三方代理均可）。代码会在此地址后自动拼接 `/chat/completions`，请确保填写的是 base URL，例如 `https://api.openai.com/v1`。

### 初始化数据库
```bash
npm run db:migrate:local  # 应用迁移
npm run db:seed           # 加载种子数据
```

### 启动开发服务器
```bash
npm run build                    # 构建项目
npx pm2 start ecosystem.config.cjs  # 使用PM2启动
```

### 重启服务（修改 .dev.vars 后必须重启）

> ⚠️ `.dev.vars` 中的环境变量仅在 wrangler 进程启动时读取，修改后必须重启才能生效。

```bash
# 如遇端口占用，先清理再重启
lsof -ti :3000 | xargs kill -9
npx pm2 start ecosystem.config.cjs
```

### 数据库管理命令
```bash
npm run db:reset          # 重置数据库（清空+重新迁移+重新加载种子）
npm run db:console:local  # 打开数据库控制台
```

## 待实现功能

### 高优先级
1. **话术效果追踪**
   - ⏳ 话术使用后的结果反馈
   - ⏳ A/B测试功能
   - ⏳ 效果数据可视化

2. **批量导入导出**
   - ⏳ 批量导入对话记录
   - ⏳ 话术库导出为Excel
   - ⏳ 模板话术批量导入

### 中优先级
3. **用户权限管理**
   - ⏳ 多用户支持
   - ⏳ 角色权限控制
   - ⏳ 操作日志记录

4. **高级分析功能**
   - ⏳ 话术效果对比分析
   - ⏳ 客户意图趋势分析
   - ⏳ 催收员表现评估

5. **机器人接口集成**
   - ⏳ REST API接口供机器人调用
   - ⏳ 实时话术推荐
   - ⏳ Webhook回调支持

### 低优先级
6. **界面优化**
   - ⏳ 话术编辑器增强
   - ⏳ 拖拽排序功能
   - ⏳ 深色模式支持

7. **移动端适配**
   - ⏳ 响应式设计优化
   - ⏳ PWA支持

## 部署到Cloudflare Pages

### 前置条件
1. 配置Cloudflare API Token
2. 创建生产环境D1数据库

### 部署步骤

```bash
# 1. 创建生产数据库
npx wrangler d1 create script-extraction-production

# 2. 更新wrangler.jsonc中的database_id

# 3. 应用迁移到生产数据库
npm run db:migrate:prod

# 4. 构建并部署
npm run deploy
```

### 配置AI API密钥（生产环境）
```bash
npx wrangler pages secret put OPENAI_API_KEY --project-name webapp
npx wrangler pages secret put OPENAI_BASE_URL --project-name webapp
npx wrangler pages secret put OPENAI_MODEL --project-name webapp
```

## 使用说明

### 1. 智能对话分析
1. 在"智能对话分析"区域输入催收对话内容
2. 可选输入客户回应
3. 点击"分析对话"按钮（按钮禁用期间请勿重复点击）
4. 等待AI分析完成（通常数秒内），查看识别的意图、标签、情绪分析和推荐话术

### 2. 金牌话术提取
1. 在"金牌话术提取"区域输入成功的催收对话案例
2. 点击"提取话术精华"按钮
3. 页面会显示实时计时器，**AI处理通常需要 30～60 秒，请耐心等待**
4. 提取完成后查看沟通策略、关键技巧和成功因素
5. 系统会自动将生成的话术添加到话术库

### 3. 话术库管理
1. 页面加载时自动展示话术库，也可点击"刷新"按钮手动更新
2. 每个话术卡片显示标题、内容、评分和使用次数
3. 话术按有效性评分降序排列

## 项目结构

```
extract-top-skills/
├── src/
│   ├── index.tsx           # 主应用入口（含内联HTML页面）
│   ├── types.ts            # TypeScript类型定义
│   ├── routes/             # API路由
│   │   ├── analyze.ts      # 对话分析API
│   │   ├── extract.ts      # 金牌话术提取API
│   │   ├── scripts.ts      # 话术管理API
│   │   ├── tags.ts         # 标签管理API
│   │   ├── intents.ts      # 意图管理API
│   │   ├── mappings.ts     # 映射关系API
│   │   └── conversations.ts # 对话历史API
│   └── services/           # 业务逻辑层
│       ├── ai.ts           # AI服务（大模型调用，错误信息透传）
│       └── database.ts     # 数据库服务
├── public/
│   └── static/
│       └── app.js          # 前端JavaScript（含Loading计时器）
├── migrations/
│   └── 0001_initial_schema.sql  # 数据库迁移
├── seed.sql                # 种子数据
├── .dev.vars               # 本地环境变量（不提交到Git）
├── ecosystem.config.cjs    # PM2配置
├── wrangler.jsonc          # Cloudflare配置
├── package.json            # 项目依赖
└── README.md               # 本文档
```

## 注意事项

⚠️ **重要提醒**：

1. **AI API配置**：在 `.dev.vars` 中配置 `OPENAI_API_KEY`、`OPENAI_BASE_URL`、`OPENAI_MODEL` 三个变量。支持 OpenAI 官方及任意兼容接口。**修改 `.dev.vars` 后必须重启服务才能生效。**
2. **AI响应时间**：金牌话术提取功能调用大模型处理复杂文本，通常需要 30～60 秒，请勿在 loading 期间关闭页面或重复点击。
3. **本地开发**：使用 `--local` 模式的D1数据库，数据存储在 `.wrangler/state/v3/d1` 目录。
4. **生产部署**：需要创建真实的Cloudflare D1数据库并更新 `wrangler.jsonc` 中的 `database_id`。
5. **数据安全**：生产环境务必使用 Cloudflare Secrets 管理 API 密钥，切勿将密钥提交到代码仓库。

## 技术支持

- **框架文档**: [Hono](https://hono.dev/)
- **数据库文档**: [Cloudflare D1](https://developers.cloudflare.com/d1/)
- **部署平台**: [Cloudflare Pages](https://pages.cloudflare.com/)

## 许可证

MIT License

---

**开发时间**: 2026-01-13  
**版本**: 1.1.0  
**状态**: ✅ 核心功能完成并正常运行