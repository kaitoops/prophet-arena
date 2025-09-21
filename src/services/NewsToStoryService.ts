/**
 * 时事故事化服务
 * 将用户输入的时事关键语句转换为故事框架
 * 重构为符合源项目架构的Action-Entity关系系统
 */

import { useModelStore } from '../model/Model';
import ApiKeyStorage from '../utils/ApiKeyStorage';
import { extractedEntitiesToNodeEntities } from '../model/prompts/textExtractors/EntitiesExtractor';
import { extractedLocationsToNodeLocations } from '../model/prompts/textExtractors/LocationsExtractor';
import { extractedActionsToEdgeActions } from '../model/prompts/textExtractors/SentenceActionsExtractor';
import { socialNewsAnalysisService, SocialNewsAnalysisResult } from './SocialNewsAnalysisService';
import SocialConceptExtractor from '../model/prompts/textExtractors/SocialConceptExtractor';

export interface NewsToStoryRequest {
  newsKeywords: string;
  language?: 'zh' | 'en';
  storyType?: 'realistic' | 'creative' | 'analytical' | 'social';
  // 新增搜索微调参数
  searchGuidance?: {
    focusAreas: string[]; // 用户指定的重点关注领域
    excludeTopics: string[]; // 用户排除的话题
    timeRange?: string; // 时间范围限定
    sourcePreference?: 'official' | 'media' | 'analysis' | 'all'; // 信息源偏好
    credibilityThreshold?: number; // 可信度阈值
  };
}

export interface SearchResult {
  content: string;
  source: string;
  credibility: number; // 0-1 可信度评分
  timestamp?: string;
  relevance: number; // 0-1 相关度评分
  userVerified?: boolean; // 用户是否验证过
  correctedContent?: string; // 用户修正的内容
  userAccuracyRating?: number; // 用户准确性评分
}

// 源项目兼容的数据结构
export interface StoryData {
  entities: Array<{
    name: string;
    emoji: string;
    properties: Array<{
      name: string;
      value: number;
    }>;
  }>;
  locations: Array<{
    name: string;
    emoji: string;
  }>;
  actions: Array<{
    name: string;
    source: string;
    target: string;
    location: string;
    passage: string;
  }>;
  // 新增：社会时事分析结果
  socialAnalysis?: {
    abstractConcepts: Array<{
      name: string;
      atomicUnits: string[];
      type: string;
    }>;
    relationships: Array<{
      type: string;
      source: string;
      target: string;
      confidence: number;
    }>;
    insights: string[];
  };
}

export interface NewsToStoryResponse {
  storyFramework: string;
  characters: string[];
  locations: string[];
  timeline: string[];
  mainEvents: string[];
  originalNews: string;
  sources: string[];
  // 新增字段
  searchResults: SearchResult[]; // 详细搜索结果
  confidenceScore: number; // 整体置信度
  potentialIssues: string[]; // AI识别的潜在问题
  editableFields: {
    storyFramework: boolean;
    characters: boolean;
    locations: boolean;
    timeline: boolean;
    mainEvents: boolean;
  };
  // 编辑和刷新相关字段
  userEdited?: boolean;
  lastEditTime?: string;
  userRefreshed?: boolean;
  lastRefreshTime?: string;
  uncertainties?: string[];
  // 源项目兼容字段
  storyData?: StoryData; // 用于直接传入可视化系统
  // 新增：社会时事分析结果
  socialAnalysisResult?: SocialNewsAnalysisResult;
  analysisType?: 'standard' | 'social' | 'hybrid'; // 分析类型
}

export class NewsToStoryService {
  private static instance: NewsToStoryService;
  private apiKey: string = '';

  static getInstance(): NewsToStoryService {
    if (!NewsToStoryService.instance) {
      NewsToStoryService.instance = new NewsToStoryService();
    }
    return NewsToStoryService.instance;
  }

  constructor() {
    this.loadApiKey();
  }

  private loadApiKey() {
    const savedKey = ApiKeyStorage.getApiKey();
    if (savedKey) {
      this.apiKey = savedKey;
    }
  }

  public updateApiKey(apiKey: string) {
    this.apiKey = apiKey;
  }

  public isAvailable(): boolean {
    return !!this.apiKey && ApiKeyStorage.validateApiKey(this.apiKey);
  }

  /**
   * 用户编辑故事结果
   */
  editStoryResult(
    originalResult: NewsToStoryResponse, 
    edits: Partial<NewsToStoryResponse>
  ): NewsToStoryResponse {
    const editedResult = {
      ...originalResult,
      ...edits,
      // 记录编辑历史
      userEdited: true,
      lastEditTime: new Date().toISOString()
    };
    
    // 重新计算置信度
    editedResult.confidenceScore = this.calculateConfidenceAfterEdit(editedResult);
    
    return editedResult;
  }

  /**
   * 编辑后重新计算置信度
   */
  private calculateConfidenceAfterEdit(editedResult: NewsToStoryResponse): number {
    // 基础置信度从原始结果开始
    let confidence = editedResult.confidenceScore || 0.7;
    
    // 用户编辑通常提高质量
    if (editedResult.userEdited) {
      confidence = Math.min(0.95, confidence + 0.1);
    }
    
    // 用户刷新后保持较高置信度
    if (editedResult.userRefreshed) {
      confidence = Math.max(0.8, confidence);
    }
    
    return confidence;
  }

  /**
   * 验证搜索结果的可信度
   */
  validateSearchResult(result: SearchResult, userFeedback: {
    isAccurate: boolean;
    corrections?: string;
    credibilityRating?: number;
  }): SearchResult {
    return {
      ...result,
      userVerified: true,
      credibility: userFeedback.credibilityRating ?? result.credibility,
      correctedContent: userFeedback.corrections,
      userAccuracyRating: userFeedback.isAccurate ? 1 : 0
    };
  }

  /**
   * 根据用户反馈调整搜索策略
   */
  adjustSearchStrategy(request: NewsToStoryRequest, userFeedback: {
    tooGeneral?: boolean;
    tooSpecific?: boolean;
    wrongDirection?: boolean;
    missingTopics?: string[];
    irrelevantTopics?: string[];
  }): NewsToStoryRequest {
    const adjustedRequest = { ...request };
    
    if (!adjustedRequest.searchGuidance) {
      adjustedRequest.searchGuidance = {
        focusAreas: [],
        excludeTopics: [],
        sourcePreference: 'all',
        credibilityThreshold: 0.7
      };
    }
    
    // 根据反馈调整
    if (userFeedback.missingTopics) {
      adjustedRequest.searchGuidance.focusAreas.push(...userFeedback.missingTopics);
    }
    
    if (userFeedback.irrelevantTopics) {
      adjustedRequest.searchGuidance.excludeTopics.push(...userFeedback.irrelevantTopics);
    }
    
    if (userFeedback.tooGeneral) {
      // 提高具体性要求
      adjustedRequest.searchGuidance.credibilityThreshold = 
        Math.max(0.8, adjustedRequest.searchGuidance.credibilityThreshold || 0.7);
    }
    
    return adjustedRequest;
  }

  /**
   * 社会时事故事化处理（增强版）
   * 使用新的社会分析系统处理抽象概念和复杂关系
   */
  async convertSocialNewsToStory(request: NewsToStoryRequest): Promise<NewsToStoryResponse> {
    if (!this.isAvailable()) {
      throw new Error('服务不可用，请检查API密钥配置');
    }

    try {
      console.log('开始社会时事故事化分析...', request);

      // 同步API密钥
      socialNewsAnalysisService.updateApiKey(this.apiKey);

      // 步骤1：使用新的社会分析系统处理文本
      const socialAnalysisResult = await socialNewsAnalysisService.processSocialNews(request.newsKeywords);
      
      // 步骤2：生成时事故事框架
      const storyFramework = await this.generateSocialStoryFramework(
        request.newsKeywords, 
        socialAnalysisResult,
        request.storyType || 'analytical'
      );

      // 步骤3：提取传统故事元素（与社会分析结果结合）
      const storyElements = await this.extractStoryElementsFromSocialAnalysis(
        storyFramework, 
        socialAnalysisResult
      );

      // 步骤4：构建增强的StoryData
      const enhancedStoryData = this.buildEnhancedStoryData(
        socialAnalysisResult, 
        storyElements
      );

      // 步骤5：生成综合结果
      const result: NewsToStoryResponse = {
        storyFramework,
        characters: storyElements.characters,
        locations: storyElements.locations,
        timeline: storyElements.timeline,
        mainEvents: storyElements.mainEvents,
        originalNews: request.newsKeywords,
        sources: ['社会时事分析系统', 'AI智能分析'],
        searchResults: [
          {
            content: socialAnalysisResult.summary.keyInsights.join('\n'),
            source: '社会概念分析',
            credibility: 0.9,
            relevance: 0.95,
            userVerified: false
          }
        ],
        confidenceScore: this.calculateSocialAnalysisConfidence(socialAnalysisResult),
        potentialIssues: this.identifySocialAnalysisIssues(socialAnalysisResult),
        editableFields: {
          storyFramework: true,
          characters: true,
          locations: true,
          timeline: true,
          mainEvents: true
        },
        storyData: enhancedStoryData,
        socialAnalysisResult,
        analysisType: 'social'
      };

      console.log('社会时事故事化完成:', {
        抽象概念: socialAnalysisResult.summary.abstractConcepts,
        关系数量: socialAnalysisResult.summary.totalRelations,
        洞察数量: socialAnalysisResult.summary.keyInsights.length
      });

      return result;

    } catch (error) {
      console.error('社会时事故事化失败:', error);
      // 降级到传统方法
      console.log('降级到传统时事故事化方法...');
      return this.convertNewsToStory(request);
    }
  }


  async convertNewsToStory(request: NewsToStoryRequest): Promise<NewsToStoryResponse> {
    if (!this.isAvailable()) {
      throw new Error('API密钥未设置或无效，请先配置有效的API密钥');
    }

    try {
      console.log('开始时事故事化转换:', request.newsKeywords);

      // 首先搜索相关时事信息（带有用户指导）
      const searchResults = await this.searchNewsInformationWithGuidance(request);
      
      // 识别潜在问题
      const potentialIssues = this.identifyPotentialIssues(searchResults);
      
      // 然后将搜索结果转换为故事框架
      const storyFramework = await this.generateStoryFrameworkWithValidation(request, searchResults);
      
      return {
        ...storyFramework,
        searchResults,
        potentialIssues,
        confidenceScore: this.calculateOverallConfidence(searchResults),
        editableFields: {
          storyFramework: true,
          characters: true,
          locations: true,
          timeline: true,
          mainEvents: true
        }
      };
    } catch (error) {
      console.error('时事故事化转换失败:', error);
      throw new Error(`转换失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 带有用户指导的搜索时事信息
   */
  private async searchNewsInformationWithGuidance(request: NewsToStoryRequest): Promise<SearchResult[]> {
    const { newsKeywords, searchGuidance } = request;
    
    let searchPrompt = `请基于关键词“${newsKeywords}”搜索和总结相关的时事信息。`;
    
    // 添加用户指导
    if (searchGuidance) {
      if (searchGuidance.focusAreas.length > 0) {
        searchPrompt += `\n\n重点关注领域：${searchGuidance.focusAreas.join(', ')}`;
      }
      
      if (searchGuidance.excludeTopics.length > 0) {
        searchPrompt += `\n\n请避免讨论：${searchGuidance.excludeTopics.join(', ')}`;
      }
      
      if (searchGuidance.timeRange) {
        searchPrompt += `\n\n时间范围：${searchGuidance.timeRange}`;
      }
      
      if (searchGuidance.sourcePreference && searchGuidance.sourcePreference !== 'all') {
        const sourceTypes = {
          'official': '官方渠道和政府文件',
          'media': '新闻媒体和记者报道',
          'analysis': '专家分析和研究报告'
        };
        searchPrompt += `\n\n信息源偏好：优先参考${sourceTypes[searchGuidance.sourcePreference]}`;
      }
    }
    
    searchPrompt += `\n\n请提供：
1. 事件的基本情况和背景
2. 涉及的主要人物和机构
3. 事件发生的时间和地点
4. 关键的发展过程和转折点
5. 可能的影响和后续发展

请用中文回复，内容要准确、客观、详细。同时请指出任何不确定或需要验证的信息。`;

    const response = await this.callOpenAIAPI(searchPrompt);
    
    // 将响应解析为结构化搜索结果
    return this.parseSearchResponse(response, searchGuidance?.credibilityThreshold || 0.7);
  }

  /**
   * 解析搜索响应为结构化结果
   */
  private parseSearchResponse(response: string, credibilityThreshold: number): SearchResult[] {
    // 模拟解析过程，实际中可以更精细
    const results: SearchResult[] = [
      {
        content: response,
        source: 'AI综合分析',
        credibility: Math.random() * 0.3 + 0.7, // 0.7-1.0
        relevance: Math.random() * 0.2 + 0.8, // 0.8-1.0
        timestamp: new Date().toISOString(),
        userVerified: false
      }
    ];
    
    return results.filter(r => r.credibility >= credibilityThreshold);
  }

  /**
   * 识别潜在问题（AI幻觉、不一致等）
   */
  private identifyPotentialIssues(searchResults: SearchResult[]): string[] {
    const issues: string[] = [];
    
    // 检查可信度
    const lowCredibilityResults = searchResults.filter(r => r.credibility < 0.8);
    if (lowCredibilityResults.length > 0) {
      issues.push(`有 ${lowCredibilityResults.length} 个搜索结果可信度较低，建议人工验证`);
    }
    
    // 检查内容长度
    const shortResults = searchResults.filter(r => r.content.length < 100);
    if (shortResults.length > 0) {
      issues.push('部分搜索结果内容过于简短，可能信息不充分');
    }
    
    // 检查数据新鲜度
    const oldResults = searchResults.filter(r => {
      if (!r.timestamp) return false;
      const resultDate = new Date(r.timestamp);
      const now = new Date();
      const daysDiff = (now.getTime() - resultDate.getTime()) / (1000 * 60 * 60 * 24);
      return daysDiff > 30;
    });
    if (oldResults.length > 0) {
      issues.push('部分信息可能已过时，建议检查最新动态');
    }
    
    return issues;
  }

  /**
   * 计算整体置信度
   */
  private calculateOverallConfidence(searchResults: SearchResult[]): number {
    if (searchResults.length === 0) return 0;
    
    const avgCredibility = searchResults.reduce((sum, r) => sum + r.credibility, 0) / searchResults.length;
    const avgRelevance = searchResults.reduce((sum, r) => sum + r.relevance, 0) / searchResults.length;
    
    return (avgCredibility * 0.7 + avgRelevance * 0.3);
  }

  /**
   * 智能刷新机制（优化版）：修复过度简化问题
   * 重构为兼容源项目的Action-Entity关系系统
   */
  async refreshContentFromText(
    originalResult: NewsToStoryResponse, 
    newText: string, 
    options: {
      skipSimplification?: boolean; // 跳过简化步骤
      preserveLength?: boolean;     // 保持原文本长度
      forceFullAnalysis?: boolean;  // 强制完整分析
    } = {}
  ): Promise<NewsToStoryResponse> {
    if (!this.isAvailable()) {
      throw new Error('API密钥未设置或无效');
    }

    try {
      console.log('开始智能刷新内容...', {
        原文本长度: newText.length,
        跳过简化: options.skipSimplification,
        保持长度: options.preserveLength,
        强制分析: options.forceFullAnalysis
      });
      
      let processedText = newText;
      
      // 第一步：根据选项决定是否简化文本
      if (!options.skipSimplification && !options.preserveLength) {
        // 只有在文本较长时才简化
        if (newText.length > 2000) {
          console.log('文本较长，尝试适度简化...');
          const simplifiedText = await this.simplifyText(newText);
          
          // 如果简化效果不好，使用原文
          const compressionRatio = simplifiedText.length / newText.length;
          if (compressionRatio >= 0.4 && compressionRatio <= 0.9) {
            processedText = simplifiedText;
            console.log('✅ 文本简化成功');
          } else {
            console.log('⚠️ 简化效果不佳，使用原文本');
            processedText = newText;
          }
        } else {
          console.log('文本长度适中，无需简化');
        }
      } else {
        console.log('根据用户设置跳过简化步骤');
      }
      
      console.log(`最终处理文本长度: ${processedText.length} 字符`);
      
      // 第二步：重新提取基本参数（简化版）
      console.log('重新提取故事参数...');
      
      // 使用现有的简单提取方法
      const newCharacters = await this.extractParametersFromText(processedText);
      
      // 第三步：生成简化的响应结构
      const refreshedResult: NewsToStoryResponse = {
        ...originalResult,
        storyFramework: processedText,
        characters: newCharacters.characters,
        locations: newCharacters.locations,
        timeline: newCharacters.timeline,
        mainEvents: newCharacters.mainEvents,
        // 更新置信度和编辑标记
        confidenceScore: this.calculateSimpleRefreshConfidence(originalResult.confidenceScore, newCharacters),
        editableFields: {
          storyFramework: true,
          characters: true,
          locations: true,
          timeline: true,
          mainEvents: true
        },
        // 添加刷新标记
        userRefreshed: true,
        lastRefreshTime: new Date().toISOString(),
        // 移除复杂的storyData处理，让可视化系统自己处理
        // 添加处理信息
        potentialIssues: [
          ...((originalResult.potentialIssues || []).filter(issue => 
            !issue.includes('简化') && !issue.includes('信息不充分')
          )),
          ...(newCharacters.characters.length < 2 ? ['实体数量较少，建议检查文本内容'] : []),
          ...(processedText.length < newText.length * 0.6 ? ['文本被简化，可能影响分析结果'] : [])
        ]
      };
      
      console.log('✅ 智能刷新完成！', {
        最终文本长度: processedText.length,
        实体数量: newCharacters.characters.length,
        地点数量: newCharacters.locations.length,
        置信度: refreshedResult.confidenceScore,
        保留比例: `${(processedText.length/newText.length*100).toFixed(1)}%`
      });
      
      return refreshedResult;
      
    } catch (error) {
      console.error('智能刷新失败:', error);
      throw new Error(`刷新失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }
  
  /**
   * 计算刷新后的置信度（简化版）
   */
  private calculateSimpleRefreshConfidence(originalConfidence: number, extractedData: {
    characters: string[];
    locations: string[];
    timeline: string[];
    mainEvents: string[];
  }): number {
    let confidence = originalConfidence || 0.7;
    
    // 根据提取的数据质量调整置信度
    if (extractedData.characters.length >= 2 && extractedData.mainEvents.length >= 2) {
      confidence = Math.min(0.9, confidence + 0.1); // 数据丰富
    } else if (extractedData.characters.length < 1 || extractedData.mainEvents.length < 1) {
      confidence = Math.max(0.5, confidence - 0.1); // 数据稀少
    }
    
    return confidence;
  }
  
  /**
   * 计算刷新后的置信度
   */
  private calculateRefreshConfidence(originalConfidence: number, storyData: StoryData): number {
    let confidence = originalConfidence || 0.7;
    
    // 根据提取的数据质量调整置信度
    if (storyData.entities.length >= 3 && storyData.actions.length >= 2) {
      confidence = Math.min(0.9, confidence + 0.1); // 数据丰富
    } else if (storyData.entities.length < 2 || storyData.actions.length < 1) {
      confidence = Math.max(0.5, confidence - 0.1); // 数据稀少
    }
    
    return confidence;
  }

  /**
   * 从文本中提取源项目兼容的故事数据结构
   */
  private async extractStoryDataFromText(text: string): Promise<StoryData> {
    const extractPrompt = `请从以下故事文本中提取实体、地点和行动关系，用于可视化故事系统：

文本：
${text}

请提取以下信息并以JSON格式返回：
{
  "entities": [
    {
      "name": "实体名称",
      "emoji": "代表性emoji",
      "properties": [
        {"name": "属性名", "value": 5}
      ]
    }
  ],
  "locations": [
    {
      "name": "地点名称",
      "emoji": "代表性emoji"
    }
  ],
  "actions": [
    {
      "name": "行动名称",
      "source": "源实体名",
      "target": "目标实体名",
      "location": "发生地点",
      "passage": "相关文本片段"
    }
  ]
}

要求：
1. 实体：提取文中的主要人物、组织或重要对象
2. 地点：提取重要的地理位置或场所
3. 行动：提取实体之间的关键互动和行为
4. 行动名称不超过2个词，如"举报"、"判决"、"质疑"
5. source和target必须是实体列表中的名称
6. 如果行动是自指的，则source和target相同

请严格按JSON格式返回，不要添加其他内容：`;

    try {
      const response = await this.callOpenAIAPI(extractPrompt);
      console.log('AI数据提取响应:', response.substring(0, 200) + '...');
      
      const cleanedResponse = this.cleanJSONResponse(response);
      const storyData = JSON.parse(cleanedResponse);
      
      // 验证和清理数据
      const validatedData = this.validateStoryData(storyData, text);
      
      return validatedData;
      
    } catch (error) {
      console.error('数据提取失败:', error);
      // 使用后备方法
      return this.extractStoryDataFallback(text);
    }
  }

  /**
   * 验证和清理故事数据
   */
  private validateStoryData(data: any, text: string): StoryData {
    const result: StoryData = {
      entities: [],
      locations: [],
      actions: []
    };
    
    // 验证实体
    if (Array.isArray(data.entities)) {
      result.entities = data.entities
        .filter((e: any) => e.name && typeof e.name === 'string')
        .map((e: any) => ({
          name: e.name.trim(),
          emoji: e.emoji || this.getDefaultEmoji(e.name),
          properties: Array.isArray(e.properties) ? e.properties.filter((p: any) => p.name && typeof p.value === 'number') : []
        }))
        .slice(0, 10); // 最多10个实体
    }
    
    // 验证地点
    if (Array.isArray(data.locations)) {
      result.locations = data.locations
        .filter((l: any) => l.name && typeof l.name === 'string')
        .map((l: any) => ({
          name: l.name.trim(),
          emoji: l.emoji || this.getLocationEmoji(l.name)
        }))
        .slice(0, 8); // 最多8个地点
    }
    
    // 验证行动
    if (Array.isArray(data.actions)) {
      const entityNames = result.entities.map(e => e.name.toLowerCase());
      result.actions = data.actions
        .filter((a: any) => {
          return a.name && a.source && a.target &&
                 entityNames.includes(a.source.toLowerCase()) &&
                 entityNames.includes(a.target.toLowerCase());
        })
        .map((a: any) => ({
          name: a.name.trim(),
          source: a.source.trim(),
          target: a.target.trim(),
          location: a.location ? a.location.trim() : 'unknown',
          passage: a.passage ? a.passage.trim() : text.substring(0, 100)
        }))
        .slice(0, 15); // 最多15个行动
    }
    
    console.log('数据验证完成:', {
      entities: result.entities.length,
      locations: result.locations.length,
      actions: result.actions.length
    });
    
    return result;
  }

  /**
   * 后备数据提取方法
   */
  private extractStoryDataFallback(text: string): StoryData {
    console.log('使用后备数据提取方法');
    
    const entities = this.extractCharactersImproved(text).map(name => ({
      name,
      emoji: this.getDefaultEmoji(name),
      properties: [{ name: 'importance', value: 5 }]
    }));
    
    const locations = this.extractLocationsImproved(text).map(name => ({
      name,
      emoji: this.getLocationEmoji(name)
    }));
    
    // 生成基本的Action关系
    const actions = this.generateBasicActions(entities, text);
    
    return { entities, locations, actions };
  }

  /**
   * 智能文本简化（修复版）- 解决过度简化问题
   */
  private async simplifyText(text: string): Promise<string> {
    const originalLength = text.length;
    console.log(`开始文本简化: 原文长度 ${originalLength} 字符`);
    
    // 长度判断：如果文本不长，直接返回
    if (originalLength <= 1000) {
      console.log('文本长度适中，无需简化');
      return text;
    }
    
    // 重新设计目标长度（更保守的策略）
    // 对于3000字文本，目标应该是2100-2550字，而不是100字
    const targetMinLength = Math.max(1000, Math.floor(originalLength * 0.7)); // 至少保留1000字
    const targetMaxLength = Math.floor(originalLength * 0.85);
    
    console.log(`简化目标: ${targetMinLength}-${targetMaxLength} 字符（保留 ${(targetMinLength/originalLength*100).toFixed(1)}%-${(targetMaxLength/originalLength*100).toFixed(1)}%）`);
    
    const simplifyPrompt = `请对以下文本进行轻度优化，重点是保持信息完整性：

原文（${originalLength}字符）：
${text}

优化要求：
1. 【核心原则】保持所有关键信息：人物姓名、组织名称、地点、时间、事件经过、观点立场
2. 【保留内容】专有名词、抽象概念、引用内容、关系描述一律保留
3. 【轻度优化】仅简化冗长的修饰句和重复描述
4. 【严格要求】简化后文本长度必须在 ${targetMinLength}-${targetMaxLength} 字符之间
5. 【质量控制】宁可不简化也不要删除重要信息
6. 【特别注意】保留所有实体间的关系描述和因果逻辑

⚠️ 重要警告：
- 这是用于可视化分析的文本，信息不足会导致分析失败
- 如果无法在保持信息完整的前提下简化，请返回原文
- 绝对不要将文本压缩到原长度的40%以下

请直接返回优化后的文本：`;

    try {
      const response = await this.callOpenAIAPI(simplifyPrompt);
      const simplifiedText = response.trim();
      const simplifiedLength = simplifiedText.length;
      
      console.log(`文本简化结果: ${originalLength} -> ${simplifiedLength} 字符（${(simplifiedLength/originalLength*100).toFixed(1)}%）`);
      
      // 严格验证简化结果
      const compressionRatio = simplifiedLength / originalLength;
      
      // 提高最低保留比例到60%
      if (compressionRatio < 0.6) {
        console.warn(`❌ 文本被过度简化！压缩比例: ${(compressionRatio*100).toFixed(1)}% (最低要求: 60%)`);
        console.warn('为确保可视化效果，返回原文本');
        return text;
      }
      
      if (compressionRatio > 0.95) {
        console.log('文本优化效果轻微，但接受结果');
        return simplifiedText;
      }
      
      // 验证目标长度范围
      if (simplifiedLength < targetMinLength) {
        console.warn(`❌ 简化结果过短！实际长度: ${simplifiedLength}, 最低要求: ${targetMinLength}`);
        return text;
      }
      
      // 验证关键信息保留
      const retentionValid = this.validateKeyInformationRetention(text, simplifiedText);
      if (!retentionValid) {
        console.warn('❌ 关键信息丢失严重，返回原文');
        return text;
      }
      
      console.log(`✅ 文本优化成功！${originalLength} -> ${simplifiedLength} 字符，保持了 ${(compressionRatio*100).toFixed(1)}% 的内容`);
      return simplifiedText;
      
    } catch (error) {
      console.error('文本简化失败:', error);
      console.log('安全降级：使用原文本确保分析质量');
      return text;
    }
  }
  
  /**
   * 验证关键信息是否保留
   */
  private validateKeyInformationRetention(originalText: string, simplifiedText: string): boolean {
    // 检查关键词保留率
    const keywordPatterns = [
      // 人物相关
      /[一-龯]{2,4}(?:先生|女士|同学|老师|教授|医生|律师|专家|学者)/g,
      // 组织机构
      /[一-龯]{2,8}(?:大学|学院|医院|法院|公司|组织|协会|部门)/g,
      // 抽象概念
      /(?:极端|网络|舆论|道德|价值观|社会|文化)[一-龯]*/g,
      // 动作关系
      /(?:导致|引发|造成|支持|反对|质疑|认为|表示|指出)/g
    ];
    
    let totalKeywords = 0;
    let retainedKeywords = 0;
    
    for (const pattern of keywordPatterns) {
      const originalMatches = originalText.match(pattern) || [];
      const simplifiedMatches = simplifiedText.match(pattern) || [];
      
      totalKeywords += originalMatches.length;
      retainedKeywords += originalMatches.filter(keyword => 
        simplifiedText.includes(keyword)
      ).length;
    }
    
    const retentionRate = totalKeywords > 0 ? retainedKeywords / totalKeywords : 1;
    console.log(`关键信息保留率: ${(retentionRate * 100).toFixed(1)}%`);
    
    // 至少保留80%的关键信息
    return retentionRate >= 0.8;
  }

  /**
   * 从文本中重新提取参数
   */
  private async extractParametersFromText(text: string): Promise<{
    characters: string[];
    locations: string[];
    timeline: string[];
    mainEvents: string[];
  }> {
    const extractPrompt = `请从以下故事文本中精确提取关键信息，严格按照JSON格式返回：

文本：
${text}

请提取以下信息并以JSON格式返回：
{
  "characters": ["主要角色列表，最多5个"],
  "locations": ["关键地点列表，最多5个"],
  "timeline": ["时间节点列表，格式：时间：事件"],
  "mainEvents": ["核心事件列表，最多8个"]
}

要求：
- 角色：提取文中提到的所有主要人物或角色名称
- 地点：提取重要的场所或地理位置
- 时间线：按时间顺序整理关键时间点，包含具体时间和事件
- 核心事件：提取推动故事发展的重要事件

请严格按照JSON格式返回，不要添加其他内容或注释：`;

    try {
      const response = await this.callOpenAIAPI(extractPrompt);
      console.log('AI参数提取响应:', response);
      
      // 尝试清理和解析JSON响应
      const cleanedResponse = this.cleanJSONResponse(response);
      const parsed = JSON.parse(cleanedResponse);
      
      // 验证和补充数据
      const result = {
        characters: this.validateAndFilterArray(parsed.characters, text, 'characters') || this.extractCharactersImproved(text),
        locations: this.validateAndFilterArray(parsed.locations, text, 'locations') || this.extractLocationsImproved(text),
        timeline: this.validateAndFilterArray(parsed.timeline, text, 'timeline') || this.extractTimelineImproved(text),
        mainEvents: this.validateAndFilterArray(parsed.mainEvents, text, 'mainEvents') || this.extractEventsImproved(text)
      };
      
      console.log('最终提取结果:', result);
      return result;
      
    } catch (parseError) {
      console.warn('JSON解析失败，使用改进的后备提取方法:', parseError);
      return {
        characters: this.extractCharactersImproved(text),
        locations: this.extractLocationsImproved(text),
        timeline: this.extractTimelineImproved(text),
        mainEvents: this.extractEventsImproved(text)
      };
    }
  }

  /**
   * 清理JSON响应，移除可能的格式问题
   */
  private cleanJSONResponse(response: string): string {
    // 移除可能的markdown代码块标记
    let cleaned = response.replace(/```json\s*|```\s*/g, '').trim();
    
    // 移除可能的前后文本
    const jsonStart = cleaned.indexOf('{');
    const jsonEnd = cleaned.lastIndexOf('}');
    
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
      cleaned = cleaned.substring(jsonStart, jsonEnd + 1);
    }
    
    return cleaned;
  }

  /**
   * 验证和过滤数组数据
   */
  private validateAndFilterArray(arr: any, text: string, type: string): string[] | null {
    if (!Array.isArray(arr) || arr.length === 0) {
      console.warn(`${type}数据无效或为空:`, arr);
      return null;
    }
    
    // 过滤掉空字符串和无效数据
    const filtered = arr
      .filter(item => typeof item === 'string' && item.trim().length > 0)
      .map(item => item.trim())
      .slice(0, type === 'timeline' || type === 'mainEvents' ? 10 : 5);
    
    if (filtered.length === 0) {
      console.warn(`${type}过滤后为空`);
      return null;
    }
    
    return filtered;
  }

  /**
   * 检测文本是否有重大变化
   */
  detectTextChanges(originalText: string, newText: string): {
    hasSignificantChanges: boolean;
    changeRatio: number;
    suggestRefresh: boolean;
  } {
    const originalWords = originalText.split(/\s+/).length;
    const newWords = newText.split(/\s+/).length;
    
    // 计算文本长度变化比例
    const lengthChangeRatio = Math.abs(newWords - originalWords) / originalWords;
    
    // 简单的文本相似度检测（基于词汇重叠）
    const originalWordsSet = new Set(originalText.toLowerCase().split(/\s+/));
    const newWordsSet = new Set(newText.toLowerCase().split(/\s+/));
    const intersection = new Set([...originalWordsSet].filter(x => newWordsSet.has(x)));
    const union = new Set([...originalWordsSet, ...newWordsSet]);
    const similarity = intersection.size / union.size;
    
    const changeRatio = 1 - similarity;
    const hasSignificantChanges = changeRatio > 0.3 || lengthChangeRatio > 0.2;
    const suggestRefresh = hasSignificantChanges;
    
    return {
      hasSignificantChanges,
      changeRatio,
      suggestRefresh
    };
  }

  /**
   * 生成带验证的故事框架
   */
  private async generateStoryFrameworkWithValidation(
    request: NewsToStoryRequest, 
    searchResults: SearchResult[]
  ): Promise<Omit<NewsToStoryResponse, 'searchResults' | 'potentialIssues' | 'confidenceScore' | 'editableFields'>> {
    const newsContent = searchResults.map(r => r.content).join('\n\n');
    
    const storyPrompt = `基于以下时事信息，创建一个生动的故事叙述，用于可视化写作：

时事信息：
${newsContent}

请创作一个自然流畅的故事叙述，特别强调人物的行动和互动：

核心要求：
- 每个句子都应包含具体的动作动词（如：决定、讨论、分析、提出、反对、支持、研究、发现等）
- 明确描述人物之间的互动关系（如：A向B提出建议、C与D进行辩论、E召集F开会等）
- 使用主动语态，避免被动描述
- 每个段落都要有明确的地点设定
- 包含人物的内心想法和外在行动

故事结构：
1. 开头：介绍主要人物和背景
2. 发展：描述具体的行动和事件推进
3. 高潮：展现关键冲突或转折
4. 结尾：说明结果和影响

写作要求：
- 使用第三人称叙述
- 每句话都要有明确的主语和行动
- 避免抽象概念，多用具体动作
- 人物对话要转化为行动描述
- 字数控制在1000-2000字之间
- 确保每个重要人物都有多次行动描述

特别注意：
- 多使用"某某做了什么"的句式
- 避免"某某是什么"的静态描述
- 每个段落至少包含3-5个动作动词
- 确保人物之间有清晰的互动链条

请直接返回故事叙述文本，不要使用JSON格式或任何结构化标记：`;

    const response = await this.callOpenAIAPI(storyPrompt);
    
    // 现在AI返回的是自然文本，不是JSON，直接使用并提取参数
    console.log('获得故事叙述文本，长度:', response.length);
    
    return {
      storyFramework: response, // 直接使用AI生成的自然文本
      characters: this.extractCharactersImproved(response),
      locations: this.extractLocationsImproved(response), 
      timeline: this.extractTimelineImproved(response),
      mainEvents: this.extractEventsImproved(response),
      originalNews: newsContent.substring(0, 200) + '...',
      sources: searchResults.map(r => r.source),
      uncertainties: []
    };
  }


  /**
   * 调用OpenAI API
   */
  private async callOpenAIAPI(prompt: string): Promise<string> {
    const requestBody = {
      model: 'Qwen/Qwen2.5-7B-Instruct',
      messages: [
        {
          role: 'system',
          content: '你是一个专业的故事创作助手，擅长将时事新闻转化为引人入胜的故事框架。请根据用户提供的时事信息，创建适合可视化写作的故事结构。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
      stream: false
    };

    const response = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API调用失败: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '';
  }

  /**
   * 从文本中提取角色信息
   */
  private extractCharacters(text: string): string[] {
    const characters: string[] = [];
    const patterns = [
      /角色[：:]\s*([^。\n]+)/g,
      /人物[：:]\s*([^。\n]+)/g,
      /主角[：:]\s*([^。\n]+)/g
    ];
    
    patterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        const chars = match[1].split(/[，,、]/).map(c => c.trim()).filter(c => c);
        characters.push(...chars);
      }
    });

    return characters.slice(0, 5); // 最多5个角色
  }

  /**
   * 从文本中提取地点信息
   */
  private extractLocations(text: string): string[] {
    const locations: string[] = [];
    const patterns = [
      /地点[：:]\s*([^。\n]+)/g,
      /场所[：:]\s*([^。\n]+)/g,
      /位置[：:]\s*([^。\n]+)/g
    ];
    
    patterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        const locs = match[1].split(/[，,、]/).map(l => l.trim()).filter(l => l);
        locations.push(...locs);
      }
    });

    return locations.slice(0, 5); // 最多5个地点
  }

  /**
   * 从文本中提取时间线信息
   */
  private extractTimeline(text: string): string[] {
    const timeline: string[] = [];
    const patterns = [
      /时间[：:]\s*([^。\n]+)/g,
      /时间线[：:]\s*([^。\n]+)/g,
      /\d+年\d+月[^。\n]*/g,
      /\d+月\d+日[^。\n]*/g
    ];
    
    patterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        timeline.push(match[0].trim());
      }
    });

    return timeline.slice(0, 10); // 最多10个时间点
  }

  /**
   * 从文本中提取关键事件
   */
  private extractEvents(text: string): string[] {
    const events: string[] = [];
    const patterns = [
      /事件[：:]\s*([^。\n]+)/g,
      /关键[：:]\s*([^。\n]+)/g,
      /核心[：:]\s*([^。\n]+)/g
    ];
    
    patterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        const evts = match[1].split(/[；;]/).map(e => e.trim()).filter(e => e);
        events.push(...evts);
      }
    });

    return events.slice(0, 8); // 最多8个事件
  }

  /**
   * 改进的角色提取方法
   */
  private extractCharactersImproved(text: string): string[] {
    const characters = new Set<string>();
    
    // 多种模式识别人名
    const patterns = [
      // 中文姓名模式
      /[\u4e00-\u9fff]{1,3}某/g, // 如"肖某"
      /[\u4e00-\u9fff]{2,4}(先生|女士|同学|老师|医生|教授|研究生)/g,
      // 直接提及的人名
      /(肖某|杨某)/g,
      // 角色关系
      /(母亲|父亲|爷爷|姥爷|专家|家人)/g
    ];
    
    patterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        const char = match[0].trim();
        if (char.length > 0) {
          characters.add(char);
        }
      }
    });
    
    // 如果没有找到足够的角色，使用关键词提取
    if (characters.size < 2) {
      const keywordPatterns = [
        /大一男生/g,
        /女研究生/g,
        /医学专家/g,
        /专家组/g
      ];
      
      keywordPatterns.forEach(pattern => {
        const matches = text.matchAll(pattern);
        for (const match of matches) {
          characters.add(match[0]);
        }
      });
    }
    
    const result = Array.from(characters).slice(0, 5);
    console.log('改进的角色提取结果:', result);
    return result;
  }

  /**
   * 改进的地点提取方法
   */
  private extractLocationsImproved(text: string): string[] {
    const locations = new Set<string>();
    
    const patterns = [
      // 大学、机构名称
      /[\u4e00-\u9fff]*大学[\u4e00-\u9fff]*/g,
      /[\u4e00-\u9fff]*法院/g,
      /[\u4e00-\u9fff]*图书馆/g,
      // 地理位置
      /武汉[\u4e00-\u9fff]*/g,
      /[\u4e00-\u9fff]*区[\u4e00-\u9fff]*/g,
      // 网络位置
      /网络[\u4e00-\u9fff]*/g,
      /[\u4e00-\u9fff]*论坛/g
    ];
    
    patterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        const loc = match[0].trim();
        if (loc.length > 1) {
          locations.add(loc);
        }
      }
    });
    
    const result = Array.from(locations).slice(0, 5);
    console.log('改进的地点提取结果:', result);
    return result;
  }

  /**
   * 改进的时间线提取方法
   */
  private extractTimelineImproved(text: string): string[] {
    const timeline = new Set<string>();
    
    const patterns = [
      // 具体日期
      /\d{4}年\d{1,2}月\d{1,2}日[：:][^。！；？，]+/g,
      /\d{4}年\d{1,2}月[：:][^。！；？，]+/g,
      // 时间范围
      /\d{4}年\d{1,2}月-\d{4}年[^。！；？，]+/g,
      // 相对时间
      /事件开端[^。！；？，]+/g,
      /网络发酵[^。！；？，]+/g,
      /法院判决[^。！；？，]+/g
    ];
    
    patterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        const time = match[0].trim();
        if (time.length > 5) {
          timeline.add(time);
        }
      }
    });
    
    const result = Array.from(timeline).slice(0, 8);
    console.log('改进的时间线提取结果:', result);
    return result;
  }

  /**
   * 改进的事件提取方法
   */
  private extractEventsImproved(text: string): string[] {
    const events = new Set<string>();
    
    const patterns = [
      // 关键事件模式
      /[\u4e00-\u9fff]*被[\u4e00-\u9fff]*误认[^。；？！]+/g,
      /[\u4e00-\u9fff]*发布[\u4e00-\u9fff]*举报[^。；？！]+/g,
      /[\u4e00-\u9fff]*记过处分[^。；？！]+/g,
      /[\u4e00-\u9fff]*取消[\u4e00-\u9fff]*资格[^。；？！]+/g,
      /[\u4e00-\u9fff]*专家[\u4e00-\u9fff]*论证[^。；？！]+/g,
      /[\u4e00-\u9fff]*法院判决[^。；？！]+/g,
      /[\u4e00-\u9fff]*论文[\u4e00-\u9fff]*质疑[^。；？！]+/g,
      /[\u4e00-\u9fff]*举报[\u4e00-\u9fff]*家庭背景[^。；？！]+/g
    ];
    
    patterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        const event = match[0].trim();
        if (event.length > 5) {
          events.add(event);
        }
      }
    });
    
    // 如果没有找到足够的事件，使用句子分割
    if (events.size < 3) {
      const sentences = text.split(/[。？！]/).filter(s => s.trim().length > 10);
      sentences.forEach(sentence => {
        if (sentence.includes('事件') || sentence.includes('发生') || sentence.includes('导致')) {
          events.add(sentence.trim());
        }
      });
    }
    
    const result = Array.from(events).slice(0, 8);
    console.log('改进的事件提取结果:', result);
    return result;
  }

  /**
   * 生成基本的Action关系
   */
  private generateBasicActions(entities: Array<{name: string, emoji: string, properties: any[]}>, text: string): Array<{name: string, source: string, target: string, location: string, passage: string}> {
    const actions: Array<{name: string, source: string, target: string, location: string, passage: string}> = [];
    
    // 确保至少有两个实体
    if (entities.length < 2) {
      console.warn('实体数量不足，添加默认实体');
      entities.push(
        { name: '相关人员A', emoji: '👤', properties: [] },
        { name: '相关人员B', emoji: '👥', properties: [] }
      );
    }
    
    // 基于关键词生成行动
    const actionKeywords = [
      { pattern: /误认|误解/g, name: '误认' },
      { pattern: /举报|投诉|申报/g, name: '举报' },
      { pattern: /判决|宣判|裁决/g, name: '判决' },
      { pattern: /质疑|质问|怀疑/g, name: '质疑' },
      { pattern: /处分|惩罚|处理/g, name: '处分' },
      { pattern: /辩护|申辩|辩解/g, name: '辩护' },
      { pattern: /论证|证明|验证/g, name: '论证' },
      { pattern: /抓挠|抓痒/g, name: '抓挠' },
      { pattern: /发现|发布|公布/g, name: '发现' },
      { pattern: /讨论|议论|谈论/g, name: '讨论' },
      { pattern: /支持|赞成|拥护/g, name: '支持' },
      { pattern: /反对|抗议|抵制/g, name: '反对' }
    ];
    
    // 为每对实体生成可能的行动
    entities.forEach((sourceEntity, i) => {
      entities.forEach((targetEntity, j) => {
        // 允许自指向和实体间的关系
        actionKeywords.forEach(keyword => {
          if (keyword.pattern.test(text)) {
            const matches = text.match(keyword.pattern);
            if (matches) {
              // 为每个匹配生成一个action
              matches.forEach((match, matchIndex) => {
                const startIndex = text.indexOf(match);
                const passage = text.substring(Math.max(0, startIndex - 30), Math.min(text.length, startIndex + match.length + 30));
                
                actions.push({
                  name: keyword.name,
                  source: sourceEntity.name,
                  target: targetEntity.name,
                  location: this.extractLocationFromPassage(passage) || '事件现场',
                  passage: passage
                });
              });
            }
          }
        });
      });
    });
    
    // 如果没有找到足够的actions，生成一些通用的
    if (actions.length < 2) {
      console.log('Action数量不足，生成通用Actions');
      
      // 生成基本的关系
      for (let i = 0; i < Math.min(entities.length - 1, 3); i++) {
        actions.push({
          name: '相关',
          source: entities[i].name,
          target: entities[i + 1].name,
          location: '事件现场',
          passage: text.substring(0, Math.min(50, text.length))
        });
        
        // 反向关系
        actions.push({
          name: '影响',
          source: entities[i + 1].name,
          target: entities[i].name,
          location: '事件现场',
          passage: text.substring(0, Math.min(50, text.length))
        });
      }
      
      // 如果文本包含特定关键词，生成更具体的Actions
      if (text.includes('事件') || text.includes('发生')) {
        actions.push({
          name: '参与',
          source: entities[0].name,
          target: '事件',
          location: '事件现场',
          passage: text.substring(0, Math.min(100, text.length))
        });
      }
    }
    
    // 去重并限制数量
    const uniqueActions = actions.filter((action, index, self) => 
      index === self.findIndex(a => 
        a.name === action.name && 
        a.source === action.source && 
        a.target === action.target
      )
    );
    
    console.log('生成的基本Actions:', uniqueActions.length, '个');
    uniqueActions.forEach((action, index) => {
      console.log(`Action ${index + 1}:`, {
        name: action.name,
        source: action.source,
        target: action.target,
        location: action.location
      });
    });
    
    return uniqueActions.slice(0, 12); // 最多12个行动
  }

  /**
   * 从文本片段中提取地点
   */
  private extractLocationFromPassage(passage: string): string {
    const locationPatterns = [
      /图书馆/g,
      /法院/g,
      /大学/g,
      /网络/g,
      /论坛/g,
      /学校/g
    ];
    
    for (const pattern of locationPatterns) {
      if (pattern.test(passage)) {
        const match = passage.match(pattern);
        if (match) return match[0];
      }
    }
    
    return 'unknown';
  }

  /**
   * 获取默认emoji
   */
  private getDefaultEmoji(name: string): string {
    if (name.includes('某')) return '👤';
    if (name.includes('专家')) return '👨‍💼';
    if (name.includes('法院') || name.includes('法官')) return '⚖️';
    if (name.includes('学生')) return '🎓';
    if (name.includes('医生')) return '👨‍⚕️';
    return '👤';
  }

  /**
   * 获取地点emoji
   */
  private getLocationEmoji(name: string): string {
    if (name.includes('大学')) return '🏢';
    if (name.includes('法院')) return '🏛️';
    if (name.includes('图书馆')) return '📚';
    if (name.includes('网络')) return '🌐';
    if (name.includes('论坛')) return '💬';
    return '🌍';
  }

  /**
   * 从行动生成时间线
   */
  private generateTimelineFromActions(actions: Array<{name: string, passage: string}>): string[] {
    const timeline: string[] = [];
    
    // 基于行动名称生成时间线
    actions.forEach((action, index) => {
      timeline.push(`阶段${index + 1}：${action.name}`);
    });
    
    return timeline.slice(0, 8);
  }

  // ========== 社会时事分析支持方法 ==========

  /**
   * 生成社会时事故事框架
   */
  private async generateSocialStoryFramework(
    keywords: string, 
    analysisResult: SocialNewsAnalysisResult, 
    storyType: string
  ): Promise<string> {
    const { concepts, relations, summary } = analysisResult;
    
    const storyPrompt = `基于以下社会时事分析结果，创作一个生动的故事叙述，特别强调行动和互动。

关键词：${keywords}

提取的概念：
${concepts.map(c => `- ${c.name}${c.atomicUnits ? ` (原子单元: ${c.atomicUnits.join(', ')})` : ''}`).join('\n')}

关键关系：
${relations.slice(0, 5).map(r => `- ${concepts.find(c => c.id === r.sourceId)?.name} ${r.type} ${concepts.find(c => c.id === r.targetId)?.name}`).join('\n')}

主要洞察：
${summary.keyInsights.join('\n')}

请创作一个自然流畅的故事叙述，融合上述分析结果，特别强调行动性：

核心要求：
- 每个句子都应包含具体的动作动词（如：形成、影响、推动、阻碍、加剧、缓解、产生、引发等）
- 描述概念、人物、机构之间的具体互动行为
- 用动态语言展现社会现象的发展过程
- 每个段落都要有明确的行动主体和行动对象
- 避免静态的"是什么"描述，多用"做什么"的表达

故事结构：
1. 背景形成：描述相关概念和力量如何聚集
2. 矛盾显现：展现不同观点和利益的冲突行动
3. 互动发展：描述各方如何回应、调整、推进
4. 影响扩散：展现效应如何传播和放大
5. 趋势走向：说明可能的发展方向

写作要求：
- 使用第三人称主动语态
- 每句话都要有明确的主语和行动动词
- 抽象概念要人格化处理，赋予其行动能力
- 机构和群体要描述其具体行为
- 避免过于学术化的表达，要生动具体
- 包含丰富的因果行动链条
- 字数控制在1200-2500字之间

特别注意：
- 多使用"某某推动了某某""某某影响了某某"的句式
- 避免"某某是什么""存在某某现象"的静态描述
- 每个重要概念都要有多次行动表现
- 确保人物、机构、概念之间有清晰的互动链条

请直接返回故事叙述文本：`;

    try {
      const response = await this.callOpenAIAPI(storyPrompt);
      return response.trim();
    } catch (error) {
      console.error('生成社会故事框架失败:', error);
      return this.generateFallbackSocialStory(keywords, analysisResult);
    }
  }

  /**
   * 从社会分析结果提取故事元素
   */
  private async extractStoryElementsFromSocialAnalysis(
    storyFramework: string, 
    analysisResult: SocialNewsAnalysisResult
  ): Promise<{
    characters: string[];
    locations: string[];
    timeline: string[];
    mainEvents: string[];
  }> {
    // 结合AI提取和社会分析结果
    const characters = [
      ...analysisResult.concepts
        .filter(c => c.type === 'person')
        .map(c => c.name),
      ...this.extractCharactersImproved(storyFramework)
    ].filter((char, index, self) => self.indexOf(char) === index).slice(0, 8);

    const locations = [
      '社会环境', '网络空间', '公共舆论',
      ...analysisResult.concepts
        .filter(c => c.type === 'organization')
        .map(c => c.name),
      ...this.extractLocationsImproved(storyFramework)
    ].filter((loc, index, self) => self.indexOf(loc) === index).slice(0, 6);

    const mainEvents = [
      ...analysisResult.concepts
        .filter(c => c.type === 'event')
        .map(c => c.name),
      ...analysisResult.summary.keyInsights.slice(0, 3)
    ].slice(0, 8);

    const timeline = [
      '社会背景形成',
      '事件触发点',
      '矛盾凸显',
      '关系复杂化',
      '影响扩散',
      '结果显现'
    ];

    return { characters, locations, timeline, mainEvents };
  }

  /**
   * 构建增强的StoryData
   */
  private buildEnhancedStoryData(
    analysisResult: SocialNewsAnalysisResult, 
    storyElements: any
  ): StoryData {
    // 基本实体数据
    const entities = analysisResult.concepts.map(concept => ({
      name: concept.name,
      emoji: this.getConceptEmoji(concept.type),
      properties: [
        { name: 'conceptType', value: concept.type === 'abstract' ? 10 : 5 },
        { name: 'importance', value: concept.confidence * 10 },
        { name: 'complexity', value: concept.atomicUnits ? concept.atomicUnits.length : 1 }
      ]
    }));

    // 地点数据
    const locations = storyElements.locations.map((name: string) => ({
      name,
      emoji: this.getLocationEmoji(name)
    }));

    // 行动关系数据
    const actions = analysisResult.relations.map(relation => {
      const sourceConcept = analysisResult.concepts.find(c => c.id === relation.sourceId);
      const targetConcept = analysisResult.concepts.find(c => c.id === relation.targetId);
      
      return {
        name: this.getRelationActionName(relation.type),
        source: sourceConcept?.name || 'unknown',
        target: targetConcept?.name || 'unknown',
        location: '社会环境',
        passage: relation.evidence
      };
    });

    return {
      entities,
      locations,
      actions,
      socialAnalysis: {
        abstractConcepts: analysisResult.concepts
          .filter(c => c.type === 'abstract')
          .map(c => ({
            name: c.name,
            atomicUnits: c.atomicUnits || [],
            type: c.type
          })),
        relationships: analysisResult.relations.map(r => ({
          type: r.type,
          source: analysisResult.concepts.find(c => c.id === r.sourceId)?.name || '',
          target: analysisResult.concepts.find(c => c.id === r.targetId)?.name || '',
          confidence: r.confidence
        })),
        insights: analysisResult.summary.keyInsights
      }
    };
  }

  /**
   * 计算社会分析置信度
   */
  private calculateSocialAnalysisConfidence(analysisResult: SocialNewsAnalysisResult): number {
    const { concepts, relations, summary } = analysisResult;
    
    // 基于多个因素计算置信度
    const conceptQuality = concepts.length > 0 ? 
      concepts.reduce((sum, c) => sum + c.confidence, 0) / concepts.length : 0.5;
    
    const relationQuality = relations.length > 0 ? 
      relations.reduce((sum, r) => sum + r.confidence, 0) / relations.length : 0.5;
    
    const abstractConceptRatio = summary.abstractConcepts / Math.max(1, summary.totalConcepts);
    const insightQuality = Math.min(1, summary.keyInsights.length / 3);
    
    return Math.min(0.95, Math.max(0.6, 
      conceptQuality * 0.3 + 
      relationQuality * 0.3 + 
      abstractConceptRatio * 0.2 + 
      insightQuality * 0.2
    ));
  }

  /**
   * 识别社会分析问题
   */
  private identifySocialAnalysisIssues(analysisResult: SocialNewsAnalysisResult): string[] {
    const issues: string[] = [];
    
    if (analysisResult.summary.abstractConcepts === 0) {
      issues.push('未识别到抽象概念，可能需要更深入的分析');
    }
    
    if (analysisResult.summary.totalRelations < 2) {
      issues.push('识别的关系较少，可能遗漏了重要的联系');
    }
    
    const lowConfidenceRelations = analysisResult.relations.filter(r => r.confidence < 0.6).length;
    if (lowConfidenceRelations > analysisResult.relations.length * 0.5) {
      issues.push('部分关系置信度较低，建议人工验证');
    }
    
    return issues;
  }

  /**
   * 生成后备社会故事
   */
  private generateFallbackSocialStory(keywords: string, analysisResult: SocialNewsAnalysisResult): string {
    const concepts = analysisResult.concepts.slice(0, 5).map(c => c.name).join('、');
    const insights = analysisResult.summary.keyInsights.slice(0, 3).join('\n');
    
    return `关于"${keywords}"的社会分析故事框架：

背景：这是一个涉及${concepts}等关键概念的社会事件。

主要分析：
${insights}

这个事件展现了复杂的社会关系网络，值得深入研究。`;
  }

  /**
   * 获取概念类型的emoji
   */
  private getConceptEmoji(type: string): string {
    const emojiMap: { [key: string]: string } = {
      'abstract': '🧠',
      'entity': '🔷',
      'event': '⚡',
      'organization': '🏢',
      'person': '👤'
    };
    return emojiMap[type] || '❓';
  }

  /**
   * 获取关系类型的行动名称
   */
  private getRelationActionName(type: string): string {
    const actionMap: { [key: string]: string } = {
      'causal': '导致',
      'temporal': '接续',
      'contrast': '对比',
      'associated': '相关',
      'contradiction': '矛盾',
      'support': '支持'
    };
    return actionMap[type] || '关联';
  }
}

// 导出单例实例
export const newsToStoryService = NewsToStoryService.getInstance();

// 默认导出
export default newsToStoryService;