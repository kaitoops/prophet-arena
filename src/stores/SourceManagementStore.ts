import { create } from 'zustand';
import { 
  InformationSource, 
  SourceManagementState, 
  SourceManagementActions,
  SourceSearchRequest,
  SourceSearchResponse,
  SearchResult,
  DEFAULT_SOURCE_CONFIG,
  DEFAULT_SOURCES_TEMPLATE,
  SourceCategory
} from '../types/InformationSource';

// 生成唯一ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// 本地存储键名
const STORAGE_KEY = 'prophet_arena_sources';

// 初始状态 - 确保一开始就有默认信息源
const initialState: SourceManagementState = {
  sources: [],
  defaultSources: [],
  searchResults: [],
  isSearching: false,
  searchError: null,
  lastSearchQuery: '',
  config: DEFAULT_SOURCE_CONFIG,
  showManagementDialog: false,
  showAddSourceDialog: false,
};

// 初始化默认信息源的函数
const createInitialSources = (): InformationSource[] => {
  return DEFAULT_SOURCES_TEMPLATE.map(template => ({
    ...template,
    id: generateId(),
    lastUpdated: new Date(),
    searchCount: 0,
  }));
};

// 预初始化默认信息源
const preInitializedSources = createInitialSources();
const initialStateWithSources: SourceManagementState = {
  ...initialState,
  sources: preInitializedSources,
  defaultSources: preInitializedSources.slice(0, DEFAULT_SOURCE_CONFIG.maxDefaultSources),
};

// 创建信息源管理Store
export const useSourceManagementStore = create<SourceManagementState & SourceManagementActions>()((set, get) => ({
  ...initialStateWithSources, // 使用预初始化的状态

  // 基础操作
  addSource: (sourceData) => {
    const state = get();
    const newSource: InformationSource = {
      ...sourceData,
      id: generateId(),
      lastUpdated: new Date(),
      searchCount: 0,
    };

    // 检查是否超过存储限制
    if (state.sources.length >= state.config.maxStoredSources) {
      set({ 
        searchError: `已达到最大存储数量限制(${state.config.maxStoredSources}个)，请删除一些信息源后再添加` 
      });
      return;
    }

    const updatedSources = [...state.sources, newSource];
    set({ sources: updatedSources, searchError: null });
    
    // 如果默认源数量未满，自动添加到默认源
    if (state.defaultSources.length < state.config.maxDefaultSources) {
      const updatedDefaultSources = [...state.defaultSources, newSource];
      set({ defaultSources: updatedDefaultSources });
    }
    
    // 保存到本地存储
    get().saveSources();
  },

  removeSource: (sourceId) => {
    const state = get();
    const updatedSources = state.sources.filter(source => source.id !== sourceId);
    const updatedDefaultSources = state.defaultSources.filter(source => source.id !== sourceId);
    
    set({ 
      sources: updatedSources, 
      defaultSources: updatedDefaultSources 
    });
    
    // 保存到本地存储
    get().saveSources();
  },

  updateSource: (sourceId, updates) => {
    const state = get();
    const updatedSources = state.sources.map(source => 
      source.id === sourceId 
        ? { ...source, ...updates, lastUpdated: new Date() }
        : source
    );
    
    const updatedDefaultSources = state.defaultSources.map(source => 
      source.id === sourceId 
        ? { ...source, ...updates, lastUpdated: new Date() }
        : source
    );
    
    set({ 
      sources: updatedSources, 
      defaultSources: updatedDefaultSources 
    });
    
    // 保存到本地存储
    get().saveSources();
  },

  toggleSourceActive: (sourceId) => {
    const state = get();
    const source = state.sources.find(s => s.id === sourceId);
    if (source) {
      get().updateSource(sourceId, { isActive: !source.isActive });
    }
  },

  // 搜索操作 - 添加免费搜索功能
  searchSources: async (request) => {
    set({ isSearching: true, searchError: null, lastSearchQuery: request.query });
    
    try {
      // 优先使用免费搜索引擎
      const { freeSearchEngineService } = await import('../services/FreeSearchEngineService');
      
      console.log('使用免费搜索引擎搜索...');
      const response = await freeSearchEngineService.searchWithFreeEngine(request);
      
      set({ 
        searchResults: response.results, 
        isSearching: false 
      });
      
    } catch (error) {
      console.error('免费搜索失败:', error);
      
      set({ 
        searchError: '免费搜索失败，请尝试使用AI搜索',
        isSearching: false 
      });
    }
  },

  // AI搜索功能
  searchWithAI: async (request) => {
    set({ isSearching: true, searchError: null, lastSearchQuery: request.query });
    
    try {
      // 动态导入搜索服务
      const { informationSearchService } = await import('../services/InformationSearchService');
      
      // 检查搜索服务是否可用
      if (!informationSearchService.isAvailable()) {
        // 尝试重新初始化服务
        console.log('搜索服务不可用，尝试重新初始化...');
        informationSearchService.reinitialize();
        
        // 再次检查
        if (!informationSearchService.isAvailable()) {
          throw new Error('搜索服务不可用。请检查：\n1. API密钥是否已正确输入\n2. API密钥是否有效\n3. 网络连接是否正常');
        }
      }
      
      // 调用实际的AI搜索服务
      const response = await informationSearchService.searchInformationSources(request);
      
      set({ 
        searchResults: response.results, 
        isSearching: false 
      });
      
    } catch (error) {
      console.error('AI搜索失败:', error);
      
      // 提供更详细的错误信息
      let errorMessage = 'AI搜索失败';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = '未知错误，请稍后重试';
      }
      
      set({ 
        searchError: errorMessage,
        isSearching: false 
      });
    }
  },

  clearSearchResults: () => {
    set({ searchResults: [], searchError: null, lastSearchQuery: '' });
  },

  // 默认源管理
  addToDefault: (sourceId) => {
    const state = get();
    const source = state.sources.find(s => s.id === sourceId);
    
    if (!source) return;
    
    if (state.defaultSources.length >= state.config.maxDefaultSources) {
      set({ 
        searchError: `默认信息源已达到最大数量限制(${state.config.maxDefaultSources}个)` 
      });
      return;
    }
    
    if (state.defaultSources.some(s => s.id === sourceId)) {
      return; // 已存在
    }
    
    const updatedDefaultSources = [...state.defaultSources, source];
    set({ defaultSources: updatedDefaultSources, searchError: null });
    get().saveSources();
  },

  removeFromDefault: (sourceId) => {
    const state = get();
    const updatedDefaultSources = state.defaultSources.filter(source => source.id !== sourceId);
    set({ defaultSources: updatedDefaultSources });
    get().saveSources();
  },

  reorderDefaultSources: (sourceIds) => {
    const state = get();
    const reorderedSources = sourceIds
      .map(id => state.defaultSources.find(source => source.id === id))
      .filter(Boolean) as InformationSource[];
    
    set({ defaultSources: reorderedSources });
    get().saveSources();
  },

  // 配置管理
  updateConfig: (configUpdates) => {
    const state = get();
    const newConfig = { ...state.config, ...configUpdates };
    set({ config: newConfig });
    get().saveSources();
  },

  // UI状态管理
  setShowManagementDialog: (show) => {
    set({ showManagementDialog: show });
  },

  setShowAddSourceDialog: (show) => {
    set({ showAddSourceDialog: show });
  },

  // 数据持久化 - 改进加载逻辑
  loadSources: () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        
        // 恢复日期对象
        const sources = data.sources?.map((source: any) => ({
          ...source,
          lastUpdated: new Date(source.lastUpdated),
        })) || [];
        
        const defaultSources = data.defaultSources?.map((source: any) => ({
          ...source,
          lastUpdated: new Date(source.lastUpdated),
        })) || [];
        
        // 确保至少有一些默认数据
        if (sources.length === 0 && defaultSources.length === 0) {
          console.log('本地存储数据为空，初始化默认数据...');
          get().initializeDefaultSources();
        } else {
          set({ 
            sources,
            defaultSources,
            config: { ...DEFAULT_SOURCE_CONFIG, ...data.config }
          });
          console.log(`加载了 ${sources.length} 个信息源，${defaultSources.length} 个默认信息源`);
        }
      } else {
        // 首次使用，初始化默认源
        console.log('首次使用，初始化默认信息源...');
        get().initializeDefaultSources();
      }
    } catch (error) {
      console.error('加载信息源失败:', error);
      get().initializeDefaultSources();
    }
  },

  saveSources: () => {
    try {
      const state = get();
      const dataToSave = {
        sources: state.sources,
        defaultSources: state.defaultSources,
        config: state.config,
        lastSaved: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
      console.error('保存信息源失败:', error);
    }
  },

  exportSources: () => {
    const state = get();
    const exportData = {
      sources: state.sources,
      defaultSources: state.defaultSources,
      config: state.config,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    return JSON.stringify(exportData, null, 2);
  },

  importSources: (data) => {
    try {
      const importData = JSON.parse(data);
      
      // 验证数据格式
      if (!importData.sources || !Array.isArray(importData.sources)) {
        throw new Error('无效的数据格式');
      }
      
      // 恢复日期对象
      const sources = importData.sources.map((source: any) => ({
        ...source,
        lastUpdated: new Date(source.lastUpdated || Date.now()),
      }));
      
      const defaultSources = (importData.defaultSources || []).map((source: any) => ({
        ...source,
        lastUpdated: new Date(source.lastUpdated || Date.now()),
      }));
      
      set({ 
        sources,
        defaultSources,
        config: { ...DEFAULT_SOURCE_CONFIG, ...importData.config }
      });
      
      get().saveSources();
    } catch (error) {
      throw new Error(`导入失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  },

  // 初始化默认源 - 修改为只在无数据时初始化
  initializeDefaultSources: () => {
    const state = get();
    
    // 只有在没有任何数据时才初始化
    if (state.sources.length === 0) {
      const defaultSources: InformationSource[] = DEFAULT_SOURCES_TEMPLATE.map(template => ({
        ...template,
        id: generateId(),
        lastUpdated: new Date(),
        searchCount: 0,
      }));
      
      set({ 
        sources: defaultSources,
        defaultSources: defaultSources.slice(0, DEFAULT_SOURCE_CONFIG.maxDefaultSources)
      });
      
      get().saveSources();
    }
  },

  // 重置 - 重置后自动初始化
  reset: () => {
    localStorage.removeItem(STORAGE_KEY);
    
    // 重置为预初始化状态
    const newSources = createInitialSources();
    set({
      ...initialState,
      sources: newSources,
      defaultSources: newSources.slice(0, DEFAULT_SOURCE_CONFIG.maxDefaultSources)
    });
    
    get().saveSources();
  },
}));

// 自动加载保存的数据
useSourceManagementStore.getState().loadSources();