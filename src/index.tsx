import { Hono } from "hono";
import { cors } from "hono/cors";
import { serveStatic } from "hono/cloudflare-workers";
import { Bindings } from "./types";

// 导入路由
import analyze from "./routes/analyze";
import extract from "./routes/extract";
import scripts from "./routes/scripts";
import tags from "./routes/tags";
import intents from "./routes/intents";
import mappings from "./routes/mappings";
import conversations from "./routes/conversations";

const app = new Hono<{ Bindings: Bindings }>();

// 启用CORS
app.use("/api/*", cors());

// 静态文件服务
app.use("/static/*", serveStatic({ root: "./public" }));

// API路由
app.route("/api/analyze", analyze);
app.route("/api/extract", extract);
app.route("/api/scripts", scripts);
app.route("/api/tags", tags);
app.route("/api/intents", intents);
app.route("/api/mappings", mappings);
app.route("/api/conversations", conversations);

// 健康检查
app.get("/api/health", (c) => {
  return c.json({
    status: "ok",
    service: "金牌话术萃取系统",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// 主页
app.get("/", (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>金牌话术萃取系统</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script>
          tailwind.config = {
            theme: {
              extend: {
                colors: {
                  primary: '#3b82f6',
                  secondary: '#8b5cf6',
                }
              }
            }
          }
        </script>
    </head>
    <body class="bg-gradient-to-br from-blue-50 to-purple-50 min-h-screen">
        <!-- 导航栏 -->
        <nav class="bg-white shadow-lg">
            <div class="max-w-7xl mx-auto px-4 py-4">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-3">
                        <i class="fas fa-medal text-yellow-500 text-3xl"></i>
                        <h1 class="text-2xl font-bold text-gray-800">金牌话术萃取系统</h1>
                    </div>
                    <div class="flex space-x-4">
                        <a href="#analyze" class="text-gray-600 hover:text-primary transition">
                            <i class="fas fa-brain mr-1"></i>智能分析
                        </a>
                        <a href="#extract" class="text-gray-600 hover:text-primary transition">
                            <i class="fas fa-gem mr-1"></i>金牌提取
                        </a>
                        <a href="#scripts" class="text-gray-600 hover:text-primary transition">
                            <i class="fas fa-book mr-1"></i>话术库
                        </a>
                    </div>
                </div>
            </div>
        </nav>

        <!-- 主内容区 -->
        <div class="max-w-7xl mx-auto px-4 py-8">
            <!-- 功能介绍卡片 -->
            <div class="grid md:grid-cols-3 gap-6 mb-8">
                <div class="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition">
                    <div class="text-primary text-4xl mb-4">
                        <i class="fas fa-layer-group"></i>
                    </div>
                    <h3 class="text-xl font-bold text-gray-800 mb-2">差异化话术体系</h3>
                    <p class="text-gray-600">通过大模型解析金牌催收员的沟通逻辑，结合客户意图和特征聚类，输出适配不同场景的话术框架。</p>
                </div>

                <div class="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition">
                    <div class="text-secondary text-4xl mb-4">
                        <i class="fas fa-route"></i>
                    </div>
                    <h3 class="text-xl font-bold text-gray-800 mb-2">意图驱动响应</h3>
                    <p class="text-gray-600">建立"客户意图-最优回答"映射库，针对客户实时反馈生成针对性应答策略。</p>
                </div>

                <div class="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition">
                    <div class="text-green-500 text-4xl mb-4">
                        <i class="fas fa-robot"></i>
                    </div>
                    <h3 class="text-xl font-bold text-gray-800 mb-2">智能机器人升级</h3>
                    <p class="text-gray-600">构建三维响应模板，支持机器人从固定脚本向动态交互升级。</p>
                </div>
            </div>

            <!-- 智能分析模块 -->
            <div id="analyze" class="bg-white rounded-lg shadow-lg p-6 mb-8">
                <h2 class="text-2xl font-bold text-gray-800 mb-4">
                    <i class="fas fa-brain text-primary mr-2"></i>智能对话分析
                </h2>
                <div class="grid md:grid-cols-2 gap-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">对话内容</label>
                        <textarea
                            id="conversationText"
                            class="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            placeholder="输入催收对话内容..."
                        ></textarea>

                        <label class="block text-sm font-medium text-gray-700 mb-2 mt-4">客户回应</label>
                        <textarea
                            id="customerResponse"
                            class="w-full h-24 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            placeholder="客户的回应（可选）..."
                        ></textarea>

                        <button
                            id="analyzeBtn"
                            onclick="analyzeConversation()"
                            class="w-full mt-4 bg-primary text-white py-3 px-6 rounded-lg hover:bg-blue-600 transition font-medium"
                        >
                            <i class="fas fa-search mr-2"></i>分析对话
                        </button>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">分析结果</label>
                        <div id="analysisResult" class="h-full border border-gray-300 rounded-lg p-4 bg-gray-50 overflow-y-auto">
                            <p class="text-gray-500 text-center">分析结果将显示在这里...</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 金牌话术提取模块 -->
            <div id="extract" class="bg-white rounded-lg shadow-lg p-6 mb-8">
                <h2 class="text-2xl font-bold text-gray-800 mb-4">
                    <i class="fas fa-gem text-yellow-500 mr-2"></i>金牌话术提取
                </h2>
                <div class="grid md:grid-cols-2 gap-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">金牌催收员对话案例</label>
                        <textarea
                            id="goldConversation"
                            class="w-full h-48 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                            placeholder="输入金牌催收员的成功对话案例..."
                        ></textarea>

                        <button
                            id="extractBtn"
                            onclick="extractGoldScript()"
                            class="w-full mt-4 bg-yellow-500 text-white py-3 px-6 rounded-lg hover:bg-yellow-600 transition font-medium"
                        >
                            <i class="fas fa-magic mr-2"></i>提取话术精华
                        </button>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">提取结果</label>
                        <div id="extractResult" class="h-full border border-gray-300 rounded-lg p-4 bg-gray-50 overflow-y-auto">
                            <p class="text-gray-500 text-center">提取结果将显示在这里...</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 话术库展示 -->
            <div id="scripts" class="bg-white rounded-lg shadow-lg p-6">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-2xl font-bold text-gray-800">
                        <i class="fas fa-book text-green-500 mr-2"></i>话术库管理
                    </h2>
                    <button
                        onclick="loadScripts()"
                        class="bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition"
                    >
                        <i class="fas fa-sync-alt mr-2"></i>刷新
                    </button>
                </div>
                <div id="scriptsList" class="space-y-4">
                    <p class="text-gray-500 text-center py-8">点击刷新按钮加载话术库...</p>
                </div>
            </div>
        </div>

        <!-- 页脚 -->
        <footer class="bg-white mt-16 py-6 border-t">
            <div class="max-w-7xl mx-auto px-4 text-center text-gray-600">
                <p>金牌话术萃取系统 - 基于AI的智能催收话术管理平台</p>
                <p class="text-sm mt-2">Powered by Cloudflare Workers + Hono + D1 Database</p>
            </div>
        </footer>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `);
});

export default app;
