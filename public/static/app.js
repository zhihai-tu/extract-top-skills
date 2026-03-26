// API基础URL
const API_BASE = "/api";

// 计时器管理
const timers = {};

// 启动计时器
function startTimer(key, displayElementId) {
  let seconds = 0;
  timers[key] = setInterval(() => {
    seconds++;
    const el = document.getElementById(displayElementId);
    if (el) {
      el.textContent = `${seconds}s`;
    }
  }, 1000);
}

// 停止计时器
function stopTimer(key) {
  if (timers[key]) {
    clearInterval(timers[key]);
    delete timers[key];
  }
}

// 显示 loading 状态（带计时器）
function showLoading(
  elementId,
  message = "AI 分析中，请稍候...",
  timerId = null,
) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = `
      <div class="flex flex-col items-center justify-center py-10 space-y-4">
        <div class="relative">
          <i class="fas fa-spinner fa-spin text-4xl text-primary"></i>
        </div>
        <p class="text-gray-700 font-medium text-base">${message}</p>
        ${
          timerId
            ? `
        <div class="flex items-center space-x-2 text-sm text-gray-500">
          <i class="fas fa-clock"></i>
          <span>已等待 <span id="${timerId}" class="font-bold text-primary">0s</span></span>
        </div>
        <p class="text-xs text-gray-400 max-w-xs text-center">AI 大模型处理复杂对话通常需要 30～60 秒，请耐心等待</p>
        `
            : ""
        }
      </div>
    `;
  }
}

// 显示错误信息
function showError(elementId, message) {
  const element = document.getElementById(elementId);
  if (element) {
    element.innerHTML = `
      <div class="bg-red-50 border border-red-300 text-red-700 px-4 py-4 rounded-lg">
        <div class="flex items-start space-x-2">
          <i class="fas fa-exclamation-circle mt-0.5 flex-shrink-0"></i>
          <span class="text-sm">${message}</span>
        </div>
      </div>
    `;
  }
}

// 设置按钮禁用状态
function setButtonLoading(buttonId, loading, originalText) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;
  if (loading) {
    btn.disabled = true;
    btn.dataset.originalText = btn.innerHTML;
    btn.innerHTML = `<i class="fas fa-spinner fa-spin mr-2"></i>处理中...`;
    btn.classList.add("opacity-60", "cursor-not-allowed");
  } else {
    btn.disabled = false;
    btn.innerHTML = btn.dataset.originalText || originalText;
    btn.classList.remove("opacity-60", "cursor-not-allowed");
  }
}

// 分析对话
async function analyzeConversation() {
  const conversationText = document.getElementById("conversationText").value;
  const customerResponse = document.getElementById("customerResponse").value;

  if (!conversationText.trim()) {
    alert("请输入对话内容");
    return;
  }

  setButtonLoading("analyzeBtn", true);
  showLoading("analysisResult", "AI 正在分析对话...", "analyzeTimer");
  startTimer("analyze", "analyzeTimer");

  try {
    const response = await axios.post(`${API_BASE}/analyze`, {
      conversation_text: conversationText,
      customer_response: customerResponse || undefined,
    });

    stopTimer("analyze");
    setButtonLoading("analyzeBtn", false);

    const data = response.data;

    let html = '<div class="space-y-4">';

    // 客户意图
    if (data.detected_intent) {
      html += `
        <div class="bg-blue-50 p-3 rounded">
          <h4 class="font-bold text-blue-900 mb-1"><i class="fas fa-bullseye mr-2"></i>识别意图</h4>
          <p class="text-blue-800">${data.detected_intent.intent_name} (${data.detected_intent.intent_category})</p>
        </div>
      `;
    }

    // 客户标签
    if (data.detected_tags && data.detected_tags.length > 0) {
      html += `
        <div class="bg-green-50 p-3 rounded">
          <h4 class="font-bold text-green-900 mb-1"><i class="fas fa-tags mr-2"></i>客户标签</h4>
          <div class="flex flex-wrap gap-2">
            ${data.detected_tags.map((tag) => `<span class="bg-green-200 text-green-800 px-2 py-1 rounded text-sm">${tag.tag_name}</span>`).join("")}
          </div>
        </div>
      `;
    }

    // 情绪分析
    html += `
      <div class="bg-purple-50 p-3 rounded">
        <h4 class="font-bold text-purple-900 mb-1"><i class="fas fa-heart mr-2"></i>情绪分析</h4>
        <p class="text-purple-800">${data.analysis.sentiment}</p>
      </div>
    `;

    // 关键要点
    if (data.analysis.key_points && data.analysis.key_points.length > 0) {
      html += `
        <div class="bg-yellow-50 p-3 rounded">
          <h4 class="font-bold text-yellow-900 mb-1"><i class="fas fa-list mr-2"></i>关键要点</h4>
          <ul class="list-disc list-inside text-yellow-800 text-sm space-y-1">
            ${data.analysis.key_points.map((point) => `<li>${point}</li>`).join("")}
          </ul>
        </div>
      `;
    }

    // 推荐话术
    if (data.recommended_scripts && data.recommended_scripts.length > 0) {
      html += `
        <div class="bg-indigo-50 p-3 rounded">
          <h4 class="font-bold text-indigo-900 mb-2"><i class="fas fa-comment-dots mr-2"></i>推荐话术</h4>
          ${data.recommended_scripts
            .map(
              (item, index) => `
            <div class="bg-white p-3 rounded mb-2 border border-indigo-200">
              <div class="flex justify-between items-start mb-2">
                <h5 class="font-semibold text-indigo-900">${index + 1}. ${item.script.title}</h5>
                <span class="bg-indigo-200 text-indigo-800 text-xs px-2 py-1 rounded">匹配度: ${Math.round(item.match_score)}%</span>
              </div>
              <p class="text-gray-700 text-sm mb-2">${item.script.content}</p>
              <p class="text-xs text-gray-500"><i class="fas fa-lightbulb mr-1"></i>${item.reason}</p>
            </div>
          `,
            )
            .join("")}
        </div>
      `;
    }

    // 建议
    if (data.analysis.suggestions && data.analysis.suggestions.length > 0) {
      html += `
        <div class="bg-gray-100 p-3 rounded">
          <h4 class="font-bold text-gray-900 mb-1"><i class="fas fa-comment-medical mr-2"></i>催收建议</h4>
          <ul class="list-disc list-inside text-gray-800 text-sm space-y-1">
            ${data.analysis.suggestions.map((suggestion) => `<li>${suggestion}</li>`).join("")}
          </ul>
        </div>
      `;
    }

    html += "</div>";

    document.getElementById("analysisResult").innerHTML = html;
  } catch (error) {
    stopTimer("analyze");
    setButtonLoading("analyzeBtn", false);
    console.error("分析失败:", error);
    showError(
      "analysisResult",
      "分析失败：" + (error.response?.data?.error || error.message),
    );
  }
}

// 提取金牌话术
async function extractGoldScript() {
  const goldConversation = document.getElementById("goldConversation").value;

  if (!goldConversation.trim()) {
    alert("请输入金牌催收员对话案例");
    return;
  }

  setButtonLoading("extractBtn", true);
  showLoading("extractResult", "AI 正在提取金牌话术精华...", "extractTimer");
  startTimer("extract", "extractTimer");

  try {
    const response = await axios.post(`${API_BASE}/extract`, {
      source_conversation: goldConversation,
    });

    stopTimer("extract");
    setButtonLoading("extractBtn", false);

    const data = response.data;

    let html = '<div class="space-y-4">';

    // 沟通策略
    if (
      data.patterns.communication_strategy &&
      data.patterns.communication_strategy.length > 0
    ) {
      html += `
        <div class="bg-blue-50 p-3 rounded">
          <h4 class="font-bold text-blue-900 mb-2"><i class="fas fa-chess mr-2"></i>沟通策略</h4>
          <ul class="list-disc list-inside text-blue-800 text-sm space-y-1">
            ${data.patterns.communication_strategy.map((strategy) => `<li>${strategy}</li>`).join("")}
          </ul>
        </div>
      `;
    }

    // 关键技巧
    if (
      data.patterns.key_techniques &&
      data.patterns.key_techniques.length > 0
    ) {
      html += `
        <div class="bg-purple-50 p-3 rounded">
          <h4 class="font-bold text-purple-900 mb-2"><i class="fas fa-tools mr-2"></i>关键技巧</h4>
          <ul class="list-disc list-inside text-purple-800 text-sm space-y-1">
            ${data.patterns.key_techniques.map((technique) => `<li>${technique}</li>`).join("")}
          </ul>
        </div>
      `;
    }

    // 成功因素
    if (
      data.patterns.success_factors &&
      data.patterns.success_factors.length > 0
    ) {
      html += `
        <div class="bg-green-50 p-3 rounded">
          <h4 class="font-bold text-green-900 mb-2"><i class="fas fa-trophy mr-2"></i>成功因素</h4>
          <ul class="list-disc list-inside text-green-800 text-sm space-y-1">
            ${data.patterns.success_factors.map((factor) => `<li>${factor}</li>`).join("")}
          </ul>
        </div>
      `;
    }

    // 生成的标准话术
    if (data.suggested_scripts && data.suggested_scripts.length > 0) {
      html += `
        <div class="bg-yellow-50 p-3 rounded">
          <h4 class="font-bold text-yellow-900 mb-2"><i class="fas fa-star mr-2"></i>生成的标准话术</h4>
          ${data.suggested_scripts
            .map(
              (script, index) => `
            <div class="bg-white p-3 rounded mb-2 border border-yellow-200">
              <h5 class="font-semibold text-yellow-900 mb-1">${index + 1}. ${script.title}</h5>
              <p class="text-gray-700 text-sm mb-1">${script.content}</p>
              <p class="text-xs text-gray-500"><i class="fas fa-map-marker-alt mr-1"></i>适用场景: ${script.scenario}</p>
            </div>
          `,
            )
            .join("")}
        </div>
      `;
    }

    if (data.message) {
      html += `
        <div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
          <i class="fas fa-check-circle mr-2"></i>${data.message}
        </div>
      `;
    }

    html += "</div>";

    document.getElementById("extractResult").innerHTML = html;

    // 自动刷新话术库
    setTimeout(() => loadScripts(), 1000);
  } catch (error) {
    stopTimer("extract");
    setButtonLoading("extractBtn", false);
    console.error("提取失败:", error);
    showError(
      "extractResult",
      "提取失败：" + (error.response?.data?.error || error.message),
    );
  }
}

// 加载话术库
async function loadScripts() {
  showLoading("scriptsList", "加载话术库中...");

  try {
    const response = await axios.get(`${API_BASE}/scripts`);
    const scripts = response.data.scripts;

    if (scripts.length === 0) {
      document.getElementById("scriptsList").innerHTML =
        '<p class="text-gray-500 text-center py-8">暂无话术，请先提取金牌话术或手动添加</p>';
      return;
    }

    let html = '<div class="grid md:grid-cols-2 gap-4">';

    scripts.forEach((script) => {
      html += `
        <div class="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition">
          <div class="flex justify-between items-start mb-2">
            <h3 class="text-lg font-bold text-gray-800">${script.title}</h3>
            <div class="flex items-center space-x-2">
              <span class="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                <i class="fas fa-star mr-1"></i>${script.effectiveness_score.toFixed(1)}
              </span>
              <span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                <i class="fas fa-eye mr-1"></i>${script.usage_count}次
              </span>
            </div>
          </div>
          <p class="text-gray-700 text-sm mb-2">${script.content}</p>
          <div class="flex justify-between items-center text-xs text-gray-500">
            <span><i class="fas fa-map-marker-alt mr-1"></i>${script.scenario}</span>
            <span>${new Date(script.created_at).toLocaleDateString("zh-CN")}</span>
          </div>
        </div>
      `;
    });

    html += "</div>";

    document.getElementById("scriptsList").innerHTML = html;
  } catch (error) {
    console.error("加载话术库失败:", error);
    showError(
      "scriptsList",
      "加载失败：" + (error.response?.data?.error || error.message),
    );
  }
}

// 页面加载完成后自动加载话术库
document.addEventListener("DOMContentLoaded", () => {
  loadScripts();
});
