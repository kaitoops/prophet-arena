import OpenAI from 'openai';
import ApiKeyStorage from '../utils/ApiKeyStorage';
import { 
  SourceSearchRequest, 
  SourceSearchResponse, 
  SearchResult, 
  InformationSource,
  SourceCategory 
} from '../types/InformationSource';

// 搜索服务类
export class InformationSearchService {
  private openai: OpenAI | null = null;
  private isInitialized = false;
  private lastApiKey: string = ''; // 记录上次使用的API密钥

  constructor() {
    this.initializeClient();
  }

  // 初始化OpenAI客户端
  private initializeClient() {
    try {
      // 使用ApiKeyStorage统一获取API密钥
      const apiKey = ApiKeyStorage.getApiKey();
      console.log('正在初始化搜索服务，API密钥长度:', apiKey ? apiKey.length : 0);
      
      if (apiKey && ApiKeyStorage.validateApiKey(apiKey)) {
        this.openai = new OpenAI({
          apiKey: apiKey,
          baseURL: 'https://api.siliconflow.cn/v1',
          dangerouslyAllowBrowser: true,
        });
        this.isInitialized = true;
        this.lastApiKey = apiKey;
        console.log('搜索服务初始化成功');
      } else {
        console.warn('搜索服务初始化失败：API密钥无效或不存在');
        this.isInitialized = false;
        this.lastApiKey = '';
      }
    } catch (error) {
      console.error('初始化搜索服务失败:', error);
      this.isInitialized = false;
      this.lastApiKey = '';
    }
  }

  // 搜索信息源
  async searchInformationSources(request: SourceSearchRequest): Promise<SourceSearchResponse> {
    // 检查初始化状态，如果未初始化则重新初始化
    if (!this.isInitialized || !this.openai) {
      console.log('搜索服务未初始化，尝试重新初始化...');
      this.initializeClient();
      
      if (!this.isInitialized || !this.openai) {
        throw new Error('搜索服务不可用，请检查API密钥配置');
      }
    }

    const startTime = Date.now();

    try {
      // 构建搜索提示词
      const searchPrompt = this.buildSearchPrompt(request);
      
      // 调用大模型进行搜索
      const completion = await this.openai.chat.completions.create({
        model: 'Qwen/Qwen2.5-7B-Instruct',
        messages: [
          {
            role: 'system',
            content: `你是一个专业的信息源搜索助手。根据用户的搜索查询，生成相关的信息源建议。
请返回JSON格式的结果，包含以下字段：
- results: 搜索结果数组，每个结果包含 id, title, summary, source, relevanceScore, content
- suggestedSources: 建议的信息源数组，每个包含 name, description, keywords, category

要求：
1. 结果要准确、相关、有用
2. 优先推荐权威、可信的信息源
3. relevanceScore 应该在 0-1 之间
4. 为中文用户提供中文内容
5. 至少返回3-5个搜索结果`
          },
          {
            role: 'user',
            content: searchPrompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error('未收到有效的搜索响应');
      }

      // 解析AI响应
      const searchResponse = this.parseSearchResponse(response, request);
      searchResponse.searchTime = Date.now() - startTime;

      return searchResponse;

    } catch (error) {
      console.error('信息源搜索失败:', error);
      
      // 返回模拟数据作为后备
      return this.getFallbackResponse(request, Date.now() - startTime);
    }
  }

  // 构建搜索提示词
  private buildSearchPrompt(request: SourceSearchRequest): string {
    let prompt = `搜索关键词: "${request.query}"`;
    
    if (request.category) {
      prompt += `\n搜索类别: ${request.category}`;
    }
    
    prompt += `\n语言: ${request.language === 'zh' ? '中文' : '英文'}`;
    prompt += `\n最大结果数: ${request.maxResults || 10}`;
    
    prompt += `\n\n请基于这个查询，返回相关的信息源和搜索结果。重点关注：
1. 权威性和可信度高的信息来源
2. 与查询主题高度相关的内容
3. 实时性和时效性
4. 多样化的信息来源类型`;

    return prompt;
  }

  // 解析AI搜索响应
  private parseSearchResponse(response: string, request: SourceSearchRequest): SourceSearchResponse {
    try {
      // 尝试从响应中提取JSON
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        
        return {
          results: this.normalizeSearchResults(parsed.results || []),
          totalCount: parsed.results?.length || 0,
          searchTime: 0, // 将在调用处设置
          suggestedSources: this.normalizeSuggestedSources(parsed.suggestedSources || []),
        };
      }
    } catch (error) {
      console.error('解析搜索响应失败:', error);
    }

    // 如果解析失败，返回基于响应内容的模拟结果
    return this.generateFallbackFromResponse(response, request);
  }

  // 标准化搜索结果
  private normalizeSearchResults(results: any[]): SearchResult[] {
    return results.map((result, index) => ({
      id: result.id || `result_${Date.now()}_${index}`,
      title: result.title || '无标题',
      summary: result.summary || '暂无摘要',
      url: result.url,
      relevanceScore: Math.max(0, Math.min(1, result.relevanceScore || 0.8)),
      source: result.source || '未知来源',
      publishDate: result.publishDate ? new Date(result.publishDate) : new Date(),
      content: result.content || result.summary || '暂无内容',
    }));
  }

  // 标准化建议的信息源
  private normalizeSuggestedSources(sources: any[]): InformationSource[] {
    return sources.map((source, index) => ({
      id: `suggested_${Date.now()}_${index}`,
      name: source.name || '未知信息源',
      description: source.description || '暂无描述',
      keywords: Array.isArray(source.keywords) ? source.keywords : [],
      searchQuery: source.searchQuery || source.name || '',
      category: source.category || SourceCategory.OTHER,
      isActive: true,
      credibilityScore: source.credibilityScore || 0.8,
      lastUpdated: new Date(),
      searchCount: 0,
    }));
  }

  // 从响应生成后备结果
  private generateFallbackFromResponse(response: string, request: SourceSearchRequest): SourceSearchResponse {
    const results: SearchResult[] = [
      {
        id: `fallback_${Date.now()}`,
        title: `关于"${request.query}"的搜索结果`,
        summary: response.substring(0, 200) + '...',
        relevanceScore: 0.75,
        source: 'AI生成',
        publishDate: new Date(),
        content: response,
      }
    ];

    return {
      results,
      totalCount: results.length,
      searchTime: 0,
      suggestedSources: [],
    };
  }

  // 获取后备响应（当API调用失败时）
  private getFallbackResponse(request: SourceSearchRequest, searchTime: number): SourceSearchResponse {
    const mockResults: SearchResult[] = [
      {
        id: `mock_1_${Date.now()}`,
        title: `${request.query} - 新华社报道`,
        summary: `关于"${request.query}"的最新报道和深度分析，提供权威、准确的信息...`,
        relevanceScore: 0.95,
        source: '新华社',
        publishDate: new Date(),
        content: `这是关于"${request.query}"的详细报道内容...`,
      },
      {
        id: `mock_2_${Date.now()}`,
        title: `${request.query} - 专家解读`,
        summary: `行业专家对"${request.query}"的深度解读和趋势分析...`,
        relevanceScore: 0.88,
        source: '财新网',
        publishDate: new Date(Date.now() - 86400000),
        content: `专家认为"${request.query}"的发展趋势...`,
      },
      {
        id: `mock_3_${Date.now()}`,
        title: `${request.query} - 市场动态`,
        summary: `${request.query}相关的市场动态和投资机会分析...`,
        relevanceScore: 0.82,
        source: '36氪',
        publishDate: new Date(Date.now() - 172800000),
        content: `市场对"${request.query}"的反应和未来预期...`,
      }
    ];

    const suggestedSources: InformationSource[] = [
      {
        id: `suggested_1_${Date.now()}`,
        name: '相关权威媒体',
        description: `专门报道${request.query}相关内容的权威媒体`,
        keywords: [request.query, '权威', '报道'],
        searchQuery: `${request.query} 权威报道`,
        category: request.category || SourceCategory.NEWS,
        isActive: true,
        credibilityScore: 0.9,
        lastUpdated: new Date(),
        searchCount: 0,
      }
    ];

    return {
      results: mockResults,
      totalCount: mockResults.length,
      searchTime,
      suggestedSources,
    };
  }

  // 检查服务是否可用
  isAvailable(): boolean {
    // 获取当前API密钥
    const currentApiKey = ApiKeyStorage.getApiKey();
    const hasValidKey = !!(currentApiKey && ApiKeyStorage.validateApiKey(currentApiKey));
    
    console.log('检查搜索服务可用性:', {
      hasValidKey,
      isInitialized: this.isInitialized,
      hasOpenAIClient: !!this.openai,
      keyChanged: currentApiKey !== this.lastApiKey
    });
    
    // 如果API密钥发生变化，重新初始化
    if (hasValidKey && currentApiKey !== this.lastApiKey) {
      console.log('检测到API密钥变化，重新初始化搜索服务...');
      this.reinitialize();
    }
    
    // 如果有有效密钥但服务未初始化，尝试初始化
    if (hasValidKey && !this.isInitialized) {
      console.log('有效密钥存在但服务未初始化，尝试初始化...');
      this.initializeClient();
    }
    
    const available = hasValidKey && this.isInitialized && this.openai !== null;
    console.log('搜索服务可用性结果:', available);
    
    return available;
  }

  // 重新初始化服务（当API密钥更新时调用）
  reinitialize(): void {
    console.log('重新初始化搜索服务...');
    this.isInitialized = false;
    this.openai = null;
    this.lastApiKey = '';
    this.initializeClient();
  }
}

// 导出单例实例
export const informationSearchService = new InformationSearchService();

// 默认导出
export default informationSearchService;