import { Hono } from "hono";
import {
  Bindings,
  ExtractGoldScriptRequest,
  ExtractGoldScriptResponse,
} from "../types";
import { DatabaseService } from "../services/database";
import { AIService } from "../services/ai";

const extract = new Hono<{ Bindings: Bindings }>();

/**
 * POST /api/extract
 * 提取金牌话术的核心思路和技巧
 */
extract.post("/", async (c) => {
  try {
    const body: ExtractGoldScriptRequest = await c.req.json();
    const { source_conversation } = body;

    if (!source_conversation) {
      return c.json({ error: "缺少对话内容" }, 400);
    }

    const dbService = new DatabaseService(c.env.DB);
    const aiService = new AIService({
      apiKey: c.env.OPENAI_API_KEY,
      baseURL: c.env.OPENAI_BASE_URL,
      model: c.env.OPENAI_MODEL,
    });

    // 1. 使用AI提取金牌话术
    const extraction = await aiService.extractGoldScript(source_conversation);

    // 2. 保存提取记录
    await dbService.createGoldExtraction(
      source_conversation,
      JSON.stringify({
        communication_strategy: extraction.communication_strategy,
        key_techniques: extraction.key_techniques,
        success_factors: extraction.success_factors,
      }),
      JSON.stringify(extraction),
    );

    // 3. 可选：自动创建推荐的话术到话术库
    const createdScripts = [];
    for (const script of extraction.suggested_scripts) {
      const scriptId = await dbService.createScript(
        script.title,
        script.content,
        script.scenario,
        8.0, // 默认有效性评分
      );
      createdScripts.push({ id: scriptId, ...script });
    }

    const response: ExtractGoldScriptResponse = {
      patterns: {
        communication_strategy: extraction.communication_strategy,
        key_techniques: extraction.key_techniques,
        success_factors: extraction.success_factors,
      },
      suggested_scripts: extraction.suggested_scripts,
      ai_analysis: JSON.stringify(extraction),
    };

    return c.json({
      ...response,
      created_scripts: createdScripts,
      message: `成功提取金牌话术，并创建了${createdScripts.length}个新话术模板`,
    });
  } catch (error) {
    console.error("金牌话术提取失败:", error);
    return c.json(
      {
        error: error instanceof Error ? error.message : "提取失败，请稍后重试",
      },
      500,
    );
  }
});

/**
 * GET /api/extract/history
 * 获取金牌话术提取历史记录
 */
extract.get("/history", async (c) => {
  try {
    const limit = parseInt(c.req.query("limit") || "10");
    const dbService = new DatabaseService(c.env.DB);

    const history = await dbService.getRecentGoldExtractions(limit);

    return c.json({
      history: history.map((record) => ({
        ...record,
        extracted_patterns: JSON.parse(record.extracted_patterns),
        ai_analysis: JSON.parse(record.ai_analysis),
      })),
    });
  } catch (error) {
    console.error("获取提取历史失败:", error);
    return c.json({ error: "获取失败" }, 500);
  }
});

export default extract;
