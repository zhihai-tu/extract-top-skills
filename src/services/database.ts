import { Context } from 'hono';
import { Bindings, CustomerTag, CustomerIntent, Script, ScriptMapping } from '../types';

/**
 * 数据库服务类
 */
export class DatabaseService {
  private db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  // ============ 客户标签管理 ============
  async getAllTags(): Promise<CustomerTag[]> {
    const result = await this.db.prepare('SELECT * FROM customer_tags ORDER BY tag_category, tag_name').all();
    return result.results as CustomerTag[];
  }

  async getTagById(id: number): Promise<CustomerTag | null> {
    const result = await this.db.prepare('SELECT * FROM customer_tags WHERE id = ?').bind(id).first();
    return result as CustomerTag | null;
  }

  async getTagByName(name: string): Promise<CustomerTag | null> {
    const result = await this.db.prepare('SELECT * FROM customer_tags WHERE tag_name = ?').bind(name).first();
    return result as CustomerTag | null;
  }

  async createTag(tagName: string, tagCategory: string, description?: string): Promise<number> {
    const result = await this.db.prepare(
      'INSERT INTO customer_tags (tag_name, tag_category, description) VALUES (?, ?, ?)'
    ).bind(tagName, tagCategory, description || null).run();
    return result.meta.last_row_id as number;
  }

  // ============ 客户意图管理 ============
  async getAllIntents(): Promise<CustomerIntent[]> {
    const result = await this.db.prepare('SELECT * FROM customer_intents ORDER BY intent_category, intent_name').all();
    return result.results as CustomerIntent[];
  }

  async getIntentById(id: number): Promise<CustomerIntent | null> {
    const result = await this.db.prepare('SELECT * FROM customer_intents WHERE id = ?').bind(id).first();
    return result as CustomerIntent | null;
  }

  async getIntentByName(name: string): Promise<CustomerIntent | null> {
    const result = await this.db.prepare('SELECT * FROM customer_intents WHERE intent_name = ?').bind(name).first();
    return result as CustomerIntent | null;
  }

  async createIntent(intentName: string, intentCategory: string, description?: string, keywords?: string[]): Promise<number> {
    const result = await this.db.prepare(
      'INSERT INTO customer_intents (intent_name, intent_category, description, keywords) VALUES (?, ?, ?, ?)'
    ).bind(intentName, intentCategory, description || null, JSON.stringify(keywords || [])).run();
    return result.meta.last_row_id as number;
  }

  // ============ 话术管理 ============
  async getAllScripts(): Promise<Script[]> {
    const result = await this.db.prepare('SELECT * FROM scripts ORDER BY effectiveness_score DESC').all();
    return result.results as Script[];
  }

  async getScriptById(id: number): Promise<Script | null> {
    const result = await this.db.prepare('SELECT * FROM scripts WHERE id = ?').bind(id).first();
    return result as Script | null;
  }

  async createScript(title: string, content: string, scenario: string, effectivenessScore: number = 0): Promise<number> {
    const result = await this.db.prepare(
      'INSERT INTO scripts (title, content, scenario, effectiveness_score) VALUES (?, ?, ?, ?)'
    ).bind(title, content, scenario, effectivenessScore).run();
    return result.meta.last_row_id as number;
  }

  async updateScriptEffectiveness(id: number, score: number): Promise<void> {
    await this.db.prepare(
      'UPDATE scripts SET effectiveness_score = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).bind(score, id).run();
  }

  async incrementScriptUsage(id: number): Promise<void> {
    await this.db.prepare(
      'UPDATE scripts SET usage_count = usage_count + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).bind(id).run();
  }

  // ============ 话术映射管理 ============
  async createMapping(customerTagId: number, customerIntentId: number, scriptId: number, priority: number = 1): Promise<number> {
    const result = await this.db.prepare(
      'INSERT INTO script_mappings (customer_tag_id, customer_intent_id, script_id, priority) VALUES (?, ?, ?, ?)'
    ).bind(customerTagId, customerIntentId, scriptId, priority).run();
    return result.meta.last_row_id as number;
  }

  async findMatchingScripts(tagIds: number[], intentId: number): Promise<Array<Script & { priority: number }>> {
    if (tagIds.length === 0) {
      return [];
    }

    const placeholders = tagIds.map(() => '?').join(',');
    const query = `
      SELECT s.*, sm.priority
      FROM scripts s
      JOIN script_mappings sm ON s.id = sm.script_id
      WHERE sm.customer_tag_id IN (${placeholders})
        AND sm.customer_intent_id = ?
      ORDER BY sm.priority DESC, s.effectiveness_score DESC
      LIMIT 5
    `;

    const result = await this.db.prepare(query).bind(...tagIds, intentId).all();
    return result.results as Array<Script & { priority: number }>;
  }

  // ============ 对话记录管理 ============
  async createConversation(
    conversationText: string,
    customerResponse?: string,
    detectedIntentId?: number,
    detectedTagId?: number,
    recommendedScriptId?: number,
    result?: string,
    analysis?: string
  ): Promise<number> {
    const dbResult = await this.db.prepare(`
      INSERT INTO conversations 
      (conversation_text, customer_response, detected_intent_id, detected_tag_id, recommended_script_id, result, analysis)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      conversationText,
      customerResponse || null,
      detectedIntentId || null,
      detectedTagId || null,
      recommendedScriptId || null,
      result || null,
      analysis || null
    ).run();
    return dbResult.meta.last_row_id as number;
  }

  async getRecentConversations(limit: number = 10): Promise<any[]> {
    const result = await this.db.prepare(`
      SELECT c.*, 
        ci.intent_name,
        ct.tag_name,
        s.title as script_title
      FROM conversations c
      LEFT JOIN customer_intents ci ON c.detected_intent_id = ci.id
      LEFT JOIN customer_tags ct ON c.detected_tag_id = ct.id
      LEFT JOIN scripts s ON c.recommended_script_id = s.id
      ORDER BY c.created_at DESC
      LIMIT ?
    `).bind(limit).all();
    return result.results;
  }

  // ============ 金牌话术提取记录 ============
  async createGoldExtraction(sourceConversation: string, extractedPatterns: string, aiAnalysis: string): Promise<number> {
    const result = await this.db.prepare(`
      INSERT INTO gold_extractions (source_conversation, extracted_patterns, ai_analysis)
      VALUES (?, ?, ?)
    `).bind(sourceConversation, extractedPatterns, aiAnalysis).run();
    return result.meta.last_row_id as number;
  }

  async getRecentGoldExtractions(limit: number = 10): Promise<any[]> {
    const result = await this.db.prepare(`
      SELECT * FROM gold_extractions
      ORDER BY created_at DESC
      LIMIT ?
    `).bind(limit).all();
    return result.results;
  }
}
