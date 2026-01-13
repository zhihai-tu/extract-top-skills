import { Hono } from 'hono';
import { Bindings } from '../types';
import { DatabaseService } from '../services/database';

const intents = new Hono<{ Bindings: Bindings }>();

/**
 * GET /api/intents
 * 获取所有客户意图
 */
intents.get('/', async (c) => {
  try {
    const dbService = new DatabaseService(c.env.DB);
    const allIntents = await dbService.getAllIntents();
    
    return c.json({ intents: allIntents });
  } catch (error) {
    console.error('获取意图列表失败:', error);
    return c.json({ error: '获取失败' }, 500);
  }
});

/**
 * POST /api/intents
 * 创建新意图
 */
intents.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { intent_name, intent_category, description, keywords } = body;

    if (!intent_name || !intent_category) {
      return c.json({ error: '缺少必填字段' }, 400);
    }

    const dbService = new DatabaseService(c.env.DB);
    const intentId = await dbService.createIntent(
      intent_name,
      intent_category,
      description,
      keywords
    );

    const intent = await dbService.getIntentById(intentId);
    return c.json({ intent, message: '意图创建成功' }, 201);
  } catch (error) {
    console.error('创建意图失败:', error);
    return c.json({ error: '创建失败' }, 500);
  }
});

export default intents;
