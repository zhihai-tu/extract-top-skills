import { Hono } from 'hono';
import { Bindings } from '../types';
import { DatabaseService } from '../services/database';

const tags = new Hono<{ Bindings: Bindings }>();

/**
 * GET /api/tags
 * 获取所有客户标签
 */
tags.get('/', async (c) => {
  try {
    const dbService = new DatabaseService(c.env.DB);
    const allTags = await dbService.getAllTags();
    
    return c.json({ tags: allTags });
  } catch (error) {
    console.error('获取标签列表失败:', error);
    return c.json({ error: '获取失败' }, 500);
  }
});

/**
 * POST /api/tags
 * 创建新标签
 */
tags.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { tag_name, tag_category, description } = body;

    if (!tag_name || !tag_category) {
      return c.json({ error: '缺少必填字段' }, 400);
    }

    const dbService = new DatabaseService(c.env.DB);
    const tagId = await dbService.createTag(tag_name, tag_category, description);

    const tag = await dbService.getTagById(tagId);
    return c.json({ tag, message: '标签创建成功' }, 201);
  } catch (error) {
    console.error('创建标签失败:', error);
    return c.json({ error: '创建失败' }, 500);
  }
});

export default tags;
