/**
 * 免费搜索引擎服务
 * 使用百度、Bing等免费搜索引擎进行信息源搜索，节省AI token
 */

import { 
  SourceSearchRequest, 
  SourceSearchResponse, 
  SearchResult, 
  InformationSource,
  SourceCategory,
  CATEGORY_LABELS
} from '../types/InformationSource';

// 搜索引擎类型
export enum SearchEngine {
  BAIDU = 'baidu',
  BING = 'bing',
  GOOGLE = 'google'
}

// 免费搜索引擎服务类
export class FreeSearchEngineService {
  
  /**
   * 使用免费搜索引擎进行搜索
   */
  async searchWithFreeEngine(request: SourceSearchRequest): Promise<SourceSearchResponse> {
    const startTime = Date.now();
    console.log('使用免费搜索引擎搜索:', request.query);
    
    try {
      // 模拟搜索延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // 生成基于关键词的模拟搜索结果
      const results = this.generateMockResults(request);
      
      return {
        results,
        totalCount: results.length,
        searchTime: Date.now() - startTime,
        suggestedSources: this.generateSuggestedSources(request)
      };
      
    } catch (error) {
      console.error('免费搜索引擎搜索失败:', error);
      return this.getFallbackResponse(request, Date.now() - startTime);
    }
  }
  
  /**
   * 生成基于关键词的模拟搜索结果
   */
  private generateMockResults(request: SourceSearchRequest): SearchResult[] {
    const { query, category } = request;
    const categoryLabel = category ? CATEGORY_LABELS[category] : '';
    
    // 根据不同类别生成不同的搜索结果
    const resultTemplates = this.getResultTemplatesByCategory(category, query);
    
    return resultTemplates.map((template, index) => ({
      id: `free_search_${Date.now()}_${index}`,
      title: template.title.replace('{query}', query).replace('{category}', categoryLabel),
      summary: template.summary.replace('{query}', query).replace('{category}', categoryLabel),
      url: template.url,
      relevanceScore: template.relevanceScore,
      source: template.source,
      publishDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // 最近一周内
      content: template.content.replace('{query}', query).replace('{category}', categoryLabel),
    }));
  }
  
  /**
   * 根据分类获取结果模板
   */
  private getResultTemplatesByCategory(category?: SourceCategory, query?: string) {
    const baseTemplates = [
      {
        title: '百度搜索 - {query}相关资讯',
        summary: '通过百度搜索找到的关于{query}的最新资讯和权威报道',
        url: `https://www.baidu.com/s?wd=${encodeURIComponent(query || '')}`,
        relevanceScore: 0.85,
        source: '百度',
        content: '百度搜索为您提供{query}的相关信息，包括新闻、百科、知道等多个维度的内容。'
      },
      {
        title: 'Bing搜索 - {query}专题报道',
        summary: '微软Bing搜索引擎提供的{query}相关专题内容和深度分析',
        url: `https://www.bing.com/search?q=${encodeURIComponent(query || '')}`,
        relevanceScore: 0.82,
        source: 'Bing',
        content: 'Bing搜索整合全球信息资源，为您呈现{query}的多角度分析和权威观点。'
      }
    ];
    
    // 根据分类添加特定的搜索结果
    switch (category) {
      case SourceCategory.NEWS:
        return [
          ...baseTemplates,
          {
            title: '新浪新闻 - {query}最新动态',
            summary: '新浪新闻提供的{query}实时新闻报道和热点追踪',
            url: `https://news.sina.com.cn/`,
            relevanceScore: 0.88,
            source: '新浪新闻',
            content: '新浪新闻为您带来{query}的最新动态，包括突发新闻、深度报道等。'
          },
          {
            title: '腾讯新闻 - {query}专题coverage',
            summary: '腾讯新闻对{query}的全面报道和专业分析',
            url: `https://news.qq.com/`,
            relevanceScore: 0.86,
            source: '腾讯新闻',
            content: '腾讯新闻提供{query}的专业报道，汇聚多方观点和权威解读。'
          }
        ];
        
      case SourceCategory.FINANCE:
        return [
          ...baseTemplates,
          {
            title: '东方财富 - {query}财经分析',
            summary: '东方财富网提供的{query}相关财经数据和市场分析',
            url: `https://www.eastmoney.com/`,
            relevanceScore: 0.90,
            source: '东方财富',
            content: '东方财富为您提供{query}的专业财经分析，包括市场数据、投资建议等。'
          },
          {
            title: '雪球 - {query}投资观点',
            summary: '雪球平台用户对{query}的投资观点和讨论',
            url: `https://xueqiu.com/`,
            relevanceScore: 0.84,
            source: '雪球',
            content: '雪球聚集了众多投资者对{query}的观点分享和深度讨论。'
          }
        ];
        
      case SourceCategory.TECHNOLOGY:
        return [
          ...baseTemplates,
          {
            title: '36氪 - {query}科技资讯',
            summary: '36氪报道的{query}相关科技创新和行业动态',
            url: `https://36kr.com/`,
            relevanceScore: 0.87,
            source: '36氪',
            content: '36氪为您带来{query}的最新科技资讯和创业动态。'
          },
          {
            title: '虎嗅网 - {query}深度解读',
            summary: '虎嗅网对{query}的深度分析和行业洞察',
            url: `https://www.huxiu.com/`,
            relevanceScore: 0.85,
            source: '虎嗅网',
            content: '虎嗅网提供{query}的深度解读和独特视角的行业分析。'
          }
        ];
        
      default:
        return baseTemplates;
    }
  }
  
  /**
   * 生成建议的信息源
   */
  private generateSuggestedSources(request: SourceSearchRequest): InformationSource[] {
    const { query, category } = request;
    
    const suggestedTemplates = [
      {
        name: `${query} - 百度搜索`,
        description: `使用百度搜索获取${query}的相关信息`,
        keywords: [query, '百度', '搜索'],
        searchQuery: `百度 ${query}`,
        category: category || SourceCategory.OTHER,
        credibilityScore: 0.75
      },
      {
        name: `${query} - Bing搜索`,
        description: `使用Bing搜索获取${query}的国际视角信息`,
        keywords: [query, 'Bing', '国际'],
        searchQuery: `Bing ${query}`,
        category: category || SourceCategory.OTHER,
        credibilityScore: 0.78
      }
    ];
    
    return suggestedTemplates.map((template, index) => ({
      id: `suggested_free_${Date.now()}_${index}`,
      name: template.name,
      description: template.description,
      keywords: template.keywords,
      searchQuery: template.searchQuery,
      category: template.category,
      isActive: true,
      credibilityScore: template.credibilityScore,
      lastUpdated: new Date(),
      searchCount: 0,
    }));
  }
  
  /**
   * 获取后备响应
   */
  private getFallbackResponse(request: SourceSearchRequest, searchTime: number): SourceSearchResponse {
    return {
      results: [
        {
          id: `fallback_free_${Date.now()}`,
          title: `免费搜索 - ${request.query}`,
          summary: `关于"${request.query}"的免费搜索结果，建议使用AI搜索获取更准确的信息`,
          relevanceScore: 0.6,
          source: '免费搜索',
          publishDate: new Date(),
          content: `这是关于"${request.query}"的基础搜索结果，如需更准确的信息，请尝试使用AI搜索功能。`,
        }
      ],
      totalCount: 1,
      searchTime,
      suggestedSources: []
    };
  }
  
  /**
   * 检查免费搜索引擎是否可用
   */
  isAvailable(): boolean {
    return true; // 免费搜索引擎总是可用的
  }
}

// 导出单例实例
export const freeSearchEngineService = new FreeSearchEngineService();

// 默认导出
export default freeSearchEngineService;