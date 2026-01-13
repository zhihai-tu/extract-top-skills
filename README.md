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

### 2. 金牌话术提取
- ✅ 从成功对话案例中提取沟通策略
- ✅ 识别关键技巧和成功因素
- ✅ 自动生成标准化话术模板
- ✅ 话术自动添加到话术库

### 3. 话术库管理
- ✅ 话术的增删改查
- ✅ 有效性评分跟踪
- ✅ 使用次数统计
- ✅ 按评分排序展示

### 4. 三维映射系统
- ✅ 客户标签 × 意图 × 话术的映射关系
- ✅ 优先级管理
- ✅ 智能匹配算法

### 5. 对话历史记录
- ✅ 完整的对话分析历史
- ✅ AI分析结果存档
- ✅ 推荐话术追踪

## 技术架构

### 后端技术栈
- **Hono Framework** - 轻量级Web框架
- **Cloudflare D1** - SQLite数据库（本地开发使用--local模式）
- **AI服务集成** - 支持OpenAI等大模型API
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

- **开发环境**: https://3000-i3eq2opfnl6tlqltrvjj8-cbeee0f9.sandbox.novita.ai
- **健康检查**: https://3000-i3eq2opfnl6tlqltrvjj8-cbeee0f9.sandbox.novita.ai/api/health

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
cd /home/user/webapp
npm install
```

### 初始化数据库
```bash
npm run db:migrate:local  # 应用迁移
npm run db:seed           # 加载种子数据
```

### 启动开发服务器
```bash
npm run build             # 构建项目
pm2 start ecosystem.config.cjs  # 使用PM2启动
```

### 数据库管理命令
```bash
npm run db:reset          # 重置数据库
npm run db:console:local  # 打开数据库控制台
```

## 待实现功能

### 高优先级
1. **AI API密钥配置**
   - ⏳ 需要配置OpenAI API Key
   - ⏳ 支持多种AI模型选择（GPT-4、Claude等）
   - ⏳ API密钥安全管理（使用Cloudflare Secrets）

2. **话术效果追踪**
   - ⏳ 话术使用后的结果反馈
   - ⏳ A/B测试功能
   - ⏳ 效果数据可视化

3. **批量导入导出**
   - ⏳ 批量导入对话记录
   - ⏳ 话术库导出为Excel
   - ⏳ 模板话术批量导入

### 中优先级
4. **用户权限管理**
   - ⏳ 多用户支持
   - ⏳ 角色权限控制
   - ⏳ 操作日志记录

5. **高级分析功能**
   - ⏳ 话术效果对比分析
   - ⏳ 客户意图趋势分析
   - ⏳ 催收员表现评估

6. **机器人接口集成**
   - ⏳ REST API接口供机器人调用
   - ⏳ 实时话术推荐
   - ⏳ Webhook回调支持

### 低优先级
7. **界面优化**
   - ⏳ 话术编辑器增强
   - ⏳ 拖拽排序功能
   - ⏳ 深色模式支持

8. **移动端适配**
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

### 配置AI API密钥
```bash
# 设置OpenAI API密钥（生产环境）
npx wrangler pages secret put OPENAI_API_KEY --project-name webapp
```

## 使用说明

### 1. 智能对话分析
1. 在"智能对话分析"区域输入催收对话内容
2. 可选输入客户回应
3. 点击"分析对话"按钮
4. 查看AI识别的意图、标签、情绪分析和推荐话术

### 2. 金牌话术提取
1. 在"金牌话术提取"区域输入成功的催收对话案例
2. 点击"提取话术精华"按钮
3. 查看提取的沟通策略、关键技巧和成功因素
4. 系统会自动将生成的话术添加到话术库

### 3. 话术库管理
1. 点击"刷新"按钮查看所有话术
2. 每个话术卡片显示标题、内容、评分和使用次数
3. 话术按有效性评分降序排列

## 项目结构

```
webapp/
├── src/
│   ├── index.tsx           # 主应用入口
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
│       ├── ai.ts           # AI服务（大模型调用）
│       └── database.ts     # 数据库服务
├── public/
│   └── static/
│       └── app.js          # 前端JavaScript
├── migrations/
│   └── 0001_initial_schema.sql  # 数据库迁移
├── seed.sql                # 种子数据
├── ecosystem.config.cjs    # PM2配置
├── wrangler.jsonc          # Cloudflare配置
├── package.json            # 项目依赖
└── README.md               # 本文档
```

## 注意事项

⚠️ **重要提醒**：

1. **AI API配置**：当前代码中AI服务使用的是占位符API Key，需要配置真实的OpenAI API Key才能使用AI分析功能
2. **本地开发**：使用`--local`模式的D1数据库，数据存储在`.wrangler/state/v3/d1`目录
3. **生产部署**：需要创建真实的Cloudflare D1数据库并更新database_id
4. **数据安全**：生产环境务必使用Cloudflare Secrets管理API密钥

## 技术支持

- **框架文档**: [Hono](https://hono.dev/)
- **数据库文档**: [Cloudflare D1](https://developers.cloudflare.com/d1/)
- **部署平台**: [Cloudflare Pages](https://pages.cloudflare.com/)

## 许可证

MIT License

---

**开发时间**: 2026-01-13  
**版本**: 1.0.0  
**状态**: ✅ 核心功能完成，等待AI API配置
