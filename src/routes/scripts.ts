import { Hono } from 'hono';
import { Bindings } from '../types';
import { DatabaseService } from '../services/database';

const scripts = new Hono<{ Bindings: Bindings }>();

/**
 * GET /api/scripts
 * 获取所有话术
 */
scripts.get('/', async (c) => {
  try {
    const dbService = new DatabaseService(c.env.DB);
    const allScripts = await dbService.getAllScripts();
    
    return c.json({ scripts: allScripts });
  } catch (error) {
    console.error('获取话术列表失败:', error);
    return c.json({ error: '获取失败' }, 500);
  }
});

/**
 * GET /api/scripts/:id
 * 获取单个话术详情
 */
scripts.get('/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    const dbService = new DatabaseService(c.env.DB);
    const script = await dbService.getScriptById(id);
    
    if (!script) {
      return c.json({ error: '话术不存在' }, 404);
    }
    
    return c.json({ script });
  } catch (error) {
    console.error('获取话术详情失败:', error);
    return c.json({ error: '获取失败' }, 500);
  }
});

/**
 * POST /api/scripts
 * 创建新话术
 */
scripts.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { title, content, scenario, effectiveness_score } = body;

    if (!title || !content || !scenario) {
      return c.json({ error: '缺少必填字段' }, 400);
    }

    const dbService = new DatabaseService(c.env.DB);
    const scriptId = await dbService.createScript(
      title,
      content,
      scenario,
      effectiveness_score || 0
    );

    const script = await dbService.getScriptById(scriptId);
    return c.json({ script, message: '话术创建成功' }, 201);
  } catch (error) {
    console.error('创建话术失败:', error);
    return c.json({ error: '创建失败' }, 500);
  }
});

/**
 * PUT /api/scripts/:id/effectiveness
 * 更新话术有效性评分
 */
scripts.put('/:id/effectiveness', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    const body = await c.req.json();
    const { score } = body;

    if (typeof score !== 'number' || score < 0 || score > 10) {
      return c.json({ error: '评分必须在0-10之间' }, 400);
    }

    const dbService = new DatabaseService(c.env.DB);
    await dbService.updateScriptEffectiveness(id, score);

    return c.json({ message: '评分更新成功' });
  } catch (error) {
    console.error('更新评分失败:', error);
    return c.json({ error: '更新失败' }, 500);
  }
});

export default scripts;
