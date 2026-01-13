import { Hono } from 'hono';
import { Bindings } from '../types';
import { DatabaseService } from '../services/database';

const mappings = new Hono<{ Bindings: Bindings }>();

/**
 * POST /api/mappings
 * 创建话术映射关系
 */
mappings.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { customer_tag_id, customer_intent_id, script_id, priority } = body;

    if (!customer_tag_id || !customer_intent_id || !script_id) {
      return c.json({ error: '缺少必填字段' }, 400);
    }

    const dbService = new DatabaseService(c.env.DB);
    const mappingId = await dbService.createMapping(
      customer_tag_id,
      customer_intent_id,
      script_id,
      priority || 1
    );

    return c.json({ 
      mapping_id: mappingId,
      message: '映射关系创建成功'
    }, 201);
  } catch (error) {
    console.error('创建映射关系失败:', error);
    return c.json({ error: '创建失败，可能已存在相同的映射关系' }, 500);
  }
});

/**
 * GET /api/mappings/match
 * 查找匹配的话术
 * Query参数: tag_ids (逗号分隔), intent_id
 */
mappings.get('/match', async (c) => {
  try {
    const tagIdsStr = c.req.query('tag_ids');
    const intentIdStr = c.req.query('intent_id');

    if (!tagIdsStr || !intentIdStr) {
      return c.json({ error: '缺少查询参数' }, 400);
    }

    const tagIds = tagIdsStr.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));
    const intentId = parseInt(intentIdStr);

    if (tagIds.length === 0 || isNaN(intentId)) {
      return c.json({ error: '无效的参数' }, 400);
    }

    const dbService = new DatabaseService(c.env.DB);
    const matchingScripts = await dbService.findMatchingScripts(tagIds, intentId);

    return c.json({ 
      scripts: matchingScripts,
      count: matchingScripts.length
    });
  } catch (error) {
    console.error('查找匹配话术失败:', error);
    return c.json({ error: '查询失败' }, 500);
  }
});

export default mappings;
