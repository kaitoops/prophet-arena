/**
 * 信息源数据结构和类型定义
 * 基于Prophet Arena设计理念，用于管理AI搜索的信息来源
 */

// 信息源接口
export interface InformationSource {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  searchQuery: string;
  url?: string;
  credibilityScore?: number;
  lastUpdated: Date;
  category: SourceCategory;
  isActive: boolean;
  searchCount: number;
}

// 信息源分类
export enum SourceCategory {
  NEWS = 'news',
  FINANCE = 'finance',
  TECHNOLOGY = 'technology',
  POLITICS = 'politics',
  SPORTS = 'sports',
  ENTERTAINMENT = 'entertainment',
  SCIENCE = 'science',
  HEALTH = 'health',
  BUSINESS = 'business',
  OTHER = 'other'
}

// 搜索结果接口
export interface SearchResult {
  id: string;
  title: string;
  summary: string;
  url?: string;
  relevanceScore: number;
  source: string;
  publishDate?: Date;
  content: string;
}

// 信息源搜索请求
export interface SourceSearchRequest {
  query: string;
  category?: SourceCategory;
  maxResults?: number;
  language?: 'zh' | 'en';
}

// 信息源搜索响应
export interface SourceSearchResponse {
  results: SearchResult[];
  totalCount: number;
  searchTime: number;
  suggestedSources: InformationSource[];
}

// 信息源管理配置
export interface SourceManagementConfig {
  maxDefaultSources: number;  // 默认展示数量
  maxStoredSources: number;   // 最大存储数量
  autoRefreshInterval: number; // 自动刷新间隔（毫秒）
  credibilityThreshold: number; // 可信度阈值
}

// 默认配置
export const DEFAULT_SOURCE_CONFIG: SourceManagementConfig = {
  maxDefaultSources: 10, // 增加到10条
  maxStoredSources: 100,
  autoRefreshInterval: 300000, // 5分钟
  credibilityThreshold: 0.7
};

// 信息源状态
export interface SourceManagementState {
  sources: InformationSource[];
  defaultSources: InformationSource[];
  searchResults: SearchResult[];
  isSearching: boolean;
  searchError: string | null;
  lastSearchQuery: string;
  config: SourceManagementConfig;
  showManagementDialog: boolean;
  showAddSourceDialog: boolean;
}

// 信息源操作类型
export interface SourceManagementActions {
  // 基础操作
  addSource: (source: Omit<InformationSource, 'id' | 'lastUpdated' | 'searchCount'>) => void;
  removeSource: (sourceId: string) => void;
  updateSource: (sourceId: string, updates: Partial<InformationSource>) => void;
  toggleSourceActive: (sourceId: string) => void;
  
  // 搜索操作
  searchSources: (request: SourceSearchRequest) => Promise<void>; // 免费搜索
  searchWithAI: (request: SourceSearchRequest) => Promise<void>; // AI搜索
  clearSearchResults: () => void;
  
  // 默认源管理
  addToDefault: (sourceId: string) => void;
  removeFromDefault: (sourceId: string) => void;
  reorderDefaultSources: (sourceIds: string[]) => void;
  
  // 配置管理
  updateConfig: (config: Partial<SourceManagementConfig>) => void;
  
  // UI状态管理
  setShowManagementDialog: (show: boolean) => void;
  setShowAddSourceDialog: (show: boolean) => void;
  
  // 数据持久化
  loadSources: () => void;
  saveSources: () => void;
  exportSources: () => string;
  importSources: (data: string) => void;
  
  // 重置
  reset: () => void;
  
  // 初始化默认源
  initializeDefaultSources: () => void;
}

// 预定义的信息源类别标签
export const CATEGORY_LABELS: Record<SourceCategory, string> = {
  [SourceCategory.NEWS]: '新闻资讯',
  [SourceCategory.FINANCE]: '金融财经',
  [SourceCategory.TECHNOLOGY]: '科技创新',
  [SourceCategory.POLITICS]: '政治时事',
  [SourceCategory.SPORTS]: '体育运动',
  [SourceCategory.ENTERTAINMENT]: '娱乐休闲',
  [SourceCategory.SCIENCE]: '科学研究',
  [SourceCategory.HEALTH]: '健康医疗',
  [SourceCategory.BUSINESS]: '商业资讯',
  [SourceCategory.OTHER]: '其他'
};

// 预定义的高质量信息源模板
export const DEFAULT_SOURCES_TEMPLATE: Omit<InformationSource, 'id' | 'lastUpdated' | 'searchCount'>[] = [
  {
    name: '新华社',
    description: '中国官方通讯社，提供权威新闻资讯',
    keywords: ['新闻', '时事', '政治', '经济'],
    searchQuery: '新华社 最新新闻',
    category: SourceCategory.NEWS,
    isActive: true,
    credibilityScore: 0.95
  },
  {
    name: '人民日报',
    description: '中国共产党中央机关报',
    keywords: ['政治', '社会', '经济', '文化'],
    searchQuery: '人民日报 重要新闻',
    category: SourceCategory.POLITICS,
    isActive: true,
    credibilityScore: 0.95
  },
  {
    name: '财新网',
    description: '专业财经媒体，提供深度财经报道',
    keywords: ['财经', '金融', '投资', '经济'],
    searchQuery: '财新网 财经新闻',
    category: SourceCategory.FINANCE,
    isActive: true,
    credibilityScore: 0.90
  },
  {
    name: '36氪',
    description: '专注创投的科技媒体',
    keywords: ['科技', '创投', '互联网', '创业'],
    searchQuery: '36氪 科技创投',
    category: SourceCategory.TECHNOLOGY,
    isActive: true,
    credibilityScore: 0.85
  },
  {
    name: 'BBC中文',
    description: '英国广播公司中文服务',
    keywords: ['国际新闻', '深度报道', '分析'],
    searchQuery: 'BBC中文 国际新闻',
    category: SourceCategory.NEWS,
    isActive: true,
    credibilityScore: 0.90
  }
];

// 社会时事分析相关类型定义

// 概念接口 - 表示文本中识别出的实体、抽象概念、事件、组织或人物
export interface Concept {
  id: string;
  name: string;
  type: 'entity' | 'abstract' | 'event' | 'organization' | 'person';
  confidence: number; // 置信度 0-1
  atomicUnits?: string[]; // 抽象概念的原子单位
  description?: string; // 概念描述
  sourceText?: string; // 原文中的文本
}

// 关系接口 - 表示两个概念之间的关系
export interface Relation {
  id: string;
  sourceId: string; // 源概念ID
  targetId: string; // 目标概念ID
  type: 'causal' | 'temporal' | 'contrast' | 'associated' | 'contradiction' | 'support' | 'other';
  evidence: string; // 支持关系的证据文本
  confidence: number; // 置信度 0-1
  direction: 'unidirectional' | 'bidirectional'; // 方向性
}

// 图节点接口 - 概念的可视化表示
export interface GraphNode {
  id: string;
  label: string;
  type: 'entity' | 'abstract' | 'event' | 'organization' | 'person';
  atomicUnits?: string[]; // 抽象概念的原子单位
  x: number; // X坐标
  y: number; // Y坐标
  width?: number; // 宽度
  height?: number; // 高度
}

// 图边接口 - 关系的可视化表示
export interface GraphEdge {
  id: string;
  source: string; // 源节点ID
  target: string; // 目标节点ID
  label: string;
  type: 'causal' | 'temporal' | 'contrast' | 'associated' | 'contradiction' | 'support' | 'other';
  weight: number; // 权重 0-1
}

// 社会时事分析结果接口
export interface SocialNewsAnalysisResult {
  concepts: Concept[];
  relations: Relation[];
  graphNodes: GraphNode[];
  graphEdges: GraphEdge[];
  keyInsights: string[];
  processingTime: number; // 处理时间（毫秒）
  textLength: number; // 原文长度
}
