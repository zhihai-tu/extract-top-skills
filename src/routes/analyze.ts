import { Hono } from "hono";
import {
  Bindings,
  AnalyzeConversationRequest,
  AnalyzeConversationResponse,
  ScriptWithMatch,
} from "../types";
import { DatabaseService } from "../services/database";
import { AIService } from "../services/ai";

const analyze = new Hono<{ Bindings: Bindings }>();

/**
 * POST /api/analyze
 * 分析对话内容，识别客户意图并推荐话术
 */
analyze.post("/", async (c) => {
  try {
    const body: AnalyzeConversationRequest = await c.req.json();
    const { conversation_text, customer_response } = body;

    if (!conversation_text) {
      return c.json({ error: "缺少对话内容" }, 400);
    }

    const dbService = new DatabaseService(c.env.DB);
    const aiService = new AIService({
      apiKey: c.env.OPENAI_API_KEY,
      baseURL: c.env.OPENAI_BASE_URL,
      model: c.env.OPENAI_MODEL,
    });

    // 1. 使用AI分析对话
    const aiAnalysis = await aiService.analyzeConversation(
      conversation_text,
      customer_response,
    );

    // 2. 查找或创建意图
    let intent = await dbService.getIntentByName(aiAnalysis.intent);
    if (!intent) {
      // 如果是新意图，创建它
      const intentId = await dbService.createIntent(
        aiAnalysis.intent,
        aiAnalysis.intent_category,
        `AI自动识别的意图`,
      );
      intent = await dbService.getIntentById(intentId);
    }

    // 3. 查找或创建标签
    const detectedTags = [];
    const tagIds = [];
    for (const tagName of aiAnalysis.tags) {
      let tag = await dbService.getTagByName(tagName);
      if (!tag) {
        const tagId = await dbService.createTag(
          tagName,
          "AI识别",
          "AI自动识别的标签",
        );
        tag = await dbService.getTagById(tagId);
      }
      if (tag) {
        detectedTags.push(tag);
        tagIds.push(tag.id);
      }
    }

    // 4. 查找匹配的话术
    let matchingScripts: ScriptWithMatch[] = [];
    if (intent && tagIds.length > 0) {
      const scripts = await dbService.findMatchingScripts(tagIds, intent.id);

      if (scripts.length > 0) {
        // 如果有匹配的话术，直接使用
        matchingScripts = scripts.map((s) => ({
          script: s,
          match_score: s.priority * 10 + s.effectiveness_score,
          reason: `基于客户标签"${detectedTags[0]?.tag_name}"和意图"${intent!.intent_name}"的匹配`,
        }));
      } else {
        // 如果没有匹配的话术，使用AI推荐
        const allScripts = await dbService.getAllScripts();
        if (allScripts.length > 0) {
          const recommendations = await aiService.recommendScript(
            aiAnalysis.intent,
            aiAnalysis.tags,
            allScripts.map((s) => ({
              title: s.title,
              content: s.content,
              scenario: s.scenario,
            })),
          );

          matchingScripts = recommendations.map((rec) => ({
            script: allScripts[rec.script_index],
            match_score: rec.score,
            reason: rec.reason,
          }));
        }
      }
    }

    // 5. 保存对话记录
    const recommendedScriptId =
      matchingScripts.length > 0 ? matchingScripts[0].script.id : undefined;
    await dbService.createConversation(
      conversation_text,
      customer_response,
      intent?.id,
      detectedTags.length > 0 ? detectedTags[0].id : undefined,
      recommendedScriptId,
      undefined,
      JSON.stringify(aiAnalysis),
    );

    // 6. 增加话术使用次数
    if (recommendedScriptId) {
      await dbService.incrementScriptUsage(recommendedScriptId);
    }

    const response: AnalyzeConversationResponse = {
      detected_intent: intent || null,
      detected_tags: detectedTags,
      recommended_scripts: matchingScripts,
      analysis: {
        sentiment: aiAnalysis.sentiment,
        key_points: aiAnalysis.key_points,
        suggestions: aiAnalysis.suggestions,
      },
    };

    return c.json(response);
  } catch (error) {
    console.error("对话分析失败:", error);
    return c.json({ error: "分析失败，请稍后重试" }, 500);
  }
});

export default analyze;
