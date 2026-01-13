import { Hono } from 'hono';
import { Bindings } from '../types';
import { DatabaseService } from '../services/database';

const conversations = new Hono<{ Bindings: Bindings }>();

/**
 * GET /api/conversations
 * 获取对话历史记录
 */
conversations.get('/', async (c) => {
  try {
    const limit = parseInt(c.req.query('limit') || '20');
    const dbService = new DatabaseService(c.env.DB);
    
    const history = await dbService.getRecentConversations(limit);
    
    return c.json({
      conversations: history.map(record => ({
        ...record,
        analysis: record.analysis ? JSON.parse(record.analysis) : null
      }))
    });
  } catch (error) {
    console.error('获取对话历史失败:', error);
    return c.json({ error: '获取失败' }, 500);
  }
});

export default conversations;
