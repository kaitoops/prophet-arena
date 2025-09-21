/**
 * API密钥同步管理器
 * 统一管理项目中所有使用API密钥的服务，确保密钥更新时所有服务都能同步
 */

import ApiKeyStorage from './ApiKeyStorage';
import { newsToStoryService } from '../services/NewsToStoryService';
import { socialNewsAnalysisService } from '../services/SocialNewsAnalysisService';
import { informationSearchService } from '../services/InformationSearchService';
import { useModelStore } from '../model/Model';

class ApiKeySyncManager {
  private static instance: ApiKeySyncManager;
  private isInitialized = false;
  private lastSyncedKey = '';
  
  // 需要同步的服务列表
  private services = [
    {
      name: 'NewsToStoryService',
      service: newsToStoryService,
      updateMethod: 'updateApiKey' as const
    },
    {
      name: 'SocialNewsAnalysisService', 
      service: socialNewsAnalysisService,
      updateMethod: 'updateApiKey' as const
    },
    {
      name: 'InformationSearchService',
      service: informationSearchService,
      updateMethod: 'reinitialize' as const // 该服务使用reinitialize方法
    }
  ];

  static getInstance(): ApiKeySyncManager {
    if (!ApiKeySyncManager.instance) {
      ApiKeySyncManager.instance = new ApiKeySyncManager();
    }
    return ApiKeySyncManager.instance;
  }

  /**
   * 初始化同步管理器
   */
  initialize() {
    if (this.isInitialized) return;
    
    console.log('🔄 初始化API密钥同步管理器...');
    
    // 首次同步
    this.syncAllServices();
    
    // 监听API密钥变化
    this.setupApiKeyListener();
    
    // 监听storage变化（跨标签页同步）
    this.setupStorageListener();
    
    this.isInitialized = true;
    console.log('✅ API密钥同步管理器初始化完成');
  }

  /**
   * 手动同步所有服务的API密钥
   */
  syncAllServices(apiKey?: string) {
    const keyToSync = apiKey || ApiKeyStorage.getApiKey();
    
    if (!keyToSync || !ApiKeyStorage.validateApiKey(keyToSync)) {
      console.warn('⚠️ 无有效API密钥可同步');
      return false;
    }
    
    // 避免重复同步
    if (keyToSync === this.lastSyncedKey) {
      console.log('API密钥未变化，跳过同步');
      return true;
    }
    
    console.log('🔄 开始同步API密钥到所有服务...');
    let successCount = 0;
    
    // 同步全局openai实例
    try {
      useModelStore.getState().setOpenAIKey(keyToSync);
      console.log('✅ 全局openai实例已同步');
      successCount++;
    } catch (error) {
      console.error('❌ 全局openai实例同步失败:', error);
    }
    
    // 同步各个服务
    this.services.forEach(({ name, service, updateMethod }) => {
      try {
        if (updateMethod === 'updateApiKey' && 'updateApiKey' in service && typeof service.updateApiKey === 'function') {
          service.updateApiKey(keyToSync);
          console.log(`✅ ${name}已同步`);
          successCount++;
        } else if (updateMethod === 'reinitialize' && 'reinitialize' in service && typeof service.reinitialize === 'function') {
          service.reinitialize();
          console.log(`✅ ${name}已重新初始化`);
          successCount++;
        } else {
          console.warn(`⚠️ ${name}缺少同步方法`);
        }
      } catch (error) {
        console.error(`❌ ${name}同步失败:`, error);
      }
    });
    
    this.lastSyncedKey = keyToSync;
    console.log(`🎉 API密钥同步完成，成功: ${successCount}/${this.services.length + 1}`);
    
    return successCount > 0;
  }

  /**
   * 设置API密钥状态监听器
   */
  private setupApiKeyListener() {
    // 监听ApiKeyStorage的状态变化
    ApiKeyStorage.addStatusListener((result) => {
      if (result.status === 'valid') {
        console.log('📡 检测到API密钥验证成功，触发同步...');
        // 延迟一点时间确保密钥已保存
        setTimeout(() => {
          this.syncAllServices();
        }, 100);
      }
    });
  }

  /**
   * 设置Storage事件监听器（跨标签页同步）
   */
  private setupStorageListener() {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'vsw_encrypted_api_key') {
        console.log('📡 检测到跨标签页API密钥更新，触发同步...');
        // 延迟一点时间确保密钥已更新
        setTimeout(() => {
          this.syncAllServices();
        }, 200);
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // 保存引用以便清理
    (this as any).storageHandler = handleStorageChange;
  }

  /**
   * 强制重新同步所有服务
   */
  forceSyncAll() {
    console.log('🔄 强制重新同步所有服务...');
    this.lastSyncedKey = ''; // 重置记录，强制同步
    return this.syncAllServices();
  }

  /**
   * 获取当前同步状态
   */
  getSyncStatus() {
    const currentKey = ApiKeyStorage.getApiKey();
    const isKeySynced = currentKey === this.lastSyncedKey;
    
    return {
      isInitialized: this.isInitialized,
      hasValidKey: !!(currentKey && ApiKeyStorage.validateApiKey(currentKey)),
      isKeySynced,
      lastSyncedKeyLength: this.lastSyncedKey.length,
      serviceCount: this.services.length
    };
  }

  /**
   * 清理资源
   */
  cleanup() {
    if ((this as any).storageHandler) {
      window.removeEventListener('storage', (this as any).storageHandler);
      delete (this as any).storageHandler;
    }
    this.isInitialized = false;
    console.log('🧹 API密钥同步管理器已清理');
  }
}

// 导出单例实例
export const apiKeySyncManager = ApiKeySyncManager.getInstance();
export default apiKeySyncManager;