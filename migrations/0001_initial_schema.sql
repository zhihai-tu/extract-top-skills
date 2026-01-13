-- 客户标签表 (Customer Tags)
CREATE TABLE IF NOT EXISTS customer_tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tag_name TEXT UNIQUE NOT NULL,
  tag_category TEXT NOT NULL, -- 年龄段、收入水平、逾期天数等
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 客户意图分类表 (Customer Intents)
CREATE TABLE IF NOT EXISTS customer_intents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  intent_name TEXT UNIQUE NOT NULL,
  intent_category TEXT NOT NULL, -- 异议申诉、还款承诺、拒绝还款、协商延期等
  description TEXT,
  keywords TEXT, -- JSON格式的关键词列表
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 话术库表 (Script Library)
CREATE TABLE IF NOT EXISTS scripts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  scenario TEXT NOT NULL, -- 使用场景
  effectiveness_score REAL DEFAULT 0, -- 有效性评分
  usage_count INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 三维映射表 (客户类型+意图+话术)
CREATE TABLE IF NOT EXISTS script_mappings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_tag_id INTEGER NOT NULL,
  customer_intent_id INTEGER NOT NULL,
  script_id INTEGER NOT NULL,
  priority INTEGER DEFAULT 1, -- 优先级，数字越大优先级越高
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_tag_id) REFERENCES customer_tags(id),
  FOREIGN KEY (customer_intent_id) REFERENCES customer_intents(id),
  FOREIGN KEY (script_id) REFERENCES scripts(id),
  UNIQUE(customer_tag_id, customer_intent_id, script_id)
);

-- 对话记录表 (Conversation Records)
CREATE TABLE IF NOT EXISTS conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_text TEXT NOT NULL,
  customer_response TEXT,
  detected_intent_id INTEGER,
  detected_tag_id INTEGER,
  recommended_script_id INTEGER,
  result TEXT, -- 成功、失败、待跟进
  analysis TEXT, -- 大模型分析结果（JSON格式）
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (detected_intent_id) REFERENCES customer_intents(id),
  FOREIGN KEY (detected_tag_id) REFERENCES customer_tags(id),
  FOREIGN KEY (recommended_script_id) REFERENCES scripts(id)
);

-- 金牌话术提取记录表 (Gold Script Extractions)
CREATE TABLE IF NOT EXISTS gold_extractions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_conversation TEXT NOT NULL,
  extracted_patterns TEXT NOT NULL, -- JSON格式：思路、技巧、关键点
  ai_analysis TEXT NOT NULL, -- 大模型分析结果
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引以提升查询性能
CREATE INDEX IF NOT EXISTS idx_script_mappings_tag ON script_mappings(customer_tag_id);
CREATE INDEX IF NOT EXISTS idx_script_mappings_intent ON script_mappings(customer_intent_id);
CREATE INDEX IF NOT EXISTS idx_conversations_intent ON conversations(detected_intent_id);
CREATE INDEX IF NOT EXISTS idx_conversations_tag ON conversations(detected_tag_id);
CREATE INDEX IF NOT EXISTS idx_scripts_effectiveness ON scripts(effectiveness_score DESC);
