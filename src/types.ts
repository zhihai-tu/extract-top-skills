// 数据库类型定义
export type Bindings = {
  DB: D1Database;
  OPENAI_API_KEY: string;
  OPENAI_BASE_URL?: string;
  OPENAI_MODEL?: string;
};

export interface CustomerTag {
  id: number;
  tag_name: string;
  tag_category: string;
  description?: string;
  created_at: string;
}

export interface CustomerIntent {
  id: number;
  intent_name: string;
  intent_category: string;
  description?: string;
  keywords?: string; // JSON string
  created_at: string;
}

export interface Script {
  id: number;
  title: string;
  content: string;
  scenario: string;
  effectiveness_score: number;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

export interface ScriptMapping {
  id: number;
  customer_tag_id: number;
  customer_intent_id: number;
  script_id: number;
  priority: number;
  created_at: string;
}

export interface Conversation {
  id: number;
  conversation_text: string;
  customer_response?: string;
  detected_intent_id?: number;
  detected_tag_id?: number;
  recommended_script_id?: number;
  result?: string;
  analysis?: string; // JSON string
  created_at: string;
}

export interface GoldExtraction {
  id: number;
  source_conversation: string;
  extracted_patterns: string; // JSON string
  ai_analysis: string;
  created_at: string;
}

// API 请求/响应类型
export interface AnalyzeConversationRequest {
  conversation_text: string;
  customer_response?: string;
}

export interface AnalyzeConversationResponse {
  detected_intent: CustomerIntent | null;
  detected_tags: CustomerTag[];
  recommended_scripts: ScriptWithMatch[];
  analysis: {
    sentiment: string;
    key_points: string[];
    suggestions: string[];
  };
}

export interface ScriptWithMatch {
  script: Script;
  match_score: number;
  reason: string;
}

export interface ExtractGoldScriptRequest {
  source_conversation: string;
}

export interface ExtractGoldScriptResponse {
  patterns: {
    communication_strategy: string[];
    key_techniques: string[];
    success_factors: string[];
  };
  suggested_scripts: {
    title: string;
    content: string;
    scenario: string;
  }[];
  ai_analysis: string;
}
