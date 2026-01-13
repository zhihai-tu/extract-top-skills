/**
 * AI服务 - 用于调用大模型API
 * 注意：这里使用的是示例代码，实际需要配置OpenAI API Key
 */

export interface AIServiceConfig {
  apiKey?: string;
  model?: string;
  baseURL?: string;
}

export class AIService {
  private apiKey: string;
  private model: string;
  private baseURL: string;

  constructor(config: AIServiceConfig = {}) {
    // 从环境变量或配置中获取
    this.apiKey = config.apiKey || 'your-openai-api-key';
    this.model = config.model || 'gpt-4o-mini';
    this.baseURL = config.baseURL || 'https://api.openai.com/v1';
  }

  /**
   * 分析对话内容，识别客户意图和标签
   */
  async analyzeConversation(conversationText: string, customerResponse?: string): Promise<{
    intent: string;
    intent_category: string;
    tags: string[];
    sentiment: string;
    key_points: string[];
    suggestions: string[];
  }> {
    const prompt = `你是一个专业的催收对话分析专家。请分析以下对话内容：

对话内容：
${conversationText}

${customerResponse ? `客户回应：\n${customerResponse}` : ''}

请从以下维度进行分析：
1. 客户意图识别（还款承诺、协商延期、异议申诉、拒绝还款、情绪激动、询问详情、暂无能力）
2. 客户标签（高价值客户、新客户、老赖客户、协商意向客户、短期/中期/长期逾期）
3. 情绪分析（积极、中性、消极）
4. 关键要点提取
5. 催收建议

请以JSON格式返回，格式如下：
{
  "intent": "客户意图名称",
  "intent_category": "意图分类",
  "tags": ["标签1", "标签2"],
  "sentiment": "情绪",
  "key_points": ["要点1", "要点2"],
  "suggestions": ["建议1", "建议2"]
}`;

    try {
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: '你是一个专业的催收对话分析专家，擅长识别客户意图和提供催收建议。' },
            { role: 'user', content: prompt }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.3
        })
      });

      if (!response.ok) {
        throw new Error(`AI API Error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      return JSON.parse(content);
    } catch (error) {
      console.error('AI分析失败:', error);
      // 返回默认值
      return {
        intent: '询问详情',
        intent_category: '信息意图',
        tags: ['新客户'],
        sentiment: '中性',
        key_points: ['需要人工进一步分析'],
        suggestions: ['建议使用温和的沟通方式']
      };
    }
  }

  /**
   * 提取金牌话术的核心思路和技巧
   */
  async extractGoldScript(sourceConversation: string): Promise<{
    communication_strategy: string[];
    key_techniques: string[];
    success_factors: string[];
    suggested_scripts: Array<{
      title: string;
      content: string;
      scenario: string;
    }>;
  }> {
    const prompt = `你是一个专业的催收话术分析专家。请深度分析以下金牌催收员的对话案例：

${sourceConversation}

请从以下维度进行提取：
1. 沟通策略（如何建立信任、如何引导对话、如何处理异议）
2. 关键技巧（话术技巧、心理策略、时机把握）
3. 成功因素（为什么这个话术有效）
4. 推荐的标准化话术模板（至少3个，适用于不同场景）

请以JSON格式返回，格式如下：
{
  "communication_strategy": ["策略1", "策略2"],
  "key_techniques": ["技巧1", "技巧2"],
  "success_factors": ["因素1", "因素2"],
  "suggested_scripts": [
    {
      "title": "话术标题",
      "content": "具体话术内容",
      "scenario": "适用场景"
    }
  ]
}`;

    try {
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: '你是一个专业的催收话术分析专家，擅长提炼成功话术的核心要素。' },
            { role: 'user', content: prompt }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.4
        })
      });

      if (!response.ok) {
        throw new Error(`AI API Error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0].message.content;
      return JSON.parse(content);
    } catch (error) {
      console.error('金牌话术提取失败:', error);
      return {
        communication_strategy: ['需要配置AI API Key'],
        key_techniques: [],
        success_factors: [],
        suggested_scripts: []
      };
    }
  }

  /**
   * 智能推荐话术
   */
  async recommendScript(
    intent: string,
    tags: string[],
    availableScripts: Array<{ title: string; content: string; scenario: string }>
  ): Promise<Array<{ script_index: number; score: number; reason: string }>> {
    const prompt = `根据以下信息，为催收员推荐最合适的话术：

客户意图：${intent}
客户标签：${tags.join(', ')}

可用话术列表：
${availableScripts.map((s, i) => `${i}. ${s.title}\n场景：${s.scenario}\n内容：${s.content.substring(0, 100)}...`).join('\n\n')}

请分析每个话术的适用性，返回推荐结果（最多3个），按匹配度排序。

返回JSON格式：
{
  "recommendations": [
    {
      "script_index": 0,
      "score": 95,
      "reason": "推荐理由"
    }
  ]
}`;

    try {
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'user', content: prompt }
          ],
          response_format: { type: 'json_object' },
          temperature: 0.3
        })
      });

      if (!response.ok) {
        throw new Error(`AI API Error: ${response.status}`);
      }

      const data = await response.json();
      const content = JSON.parse(data.choices[0].message.content);
      return content.recommendations || [];
    } catch (error) {
      console.error('话术推荐失败:', error);
      return [];
    }
  }
}
