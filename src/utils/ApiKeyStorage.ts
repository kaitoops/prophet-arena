/**
 * API Key 加密存储工具类
 * 使用简单的加密算法来保护存储在本地的API密钥
 * 并提供API连接有效性验证功能
 */

import OpenAI from 'openai';

// 简单的加密密钥（在实际生产环境中应该使用更复杂的方案）
const ENCRYPT_KEY = 'VisualStoryWriting2024';

// API状态枚举
export enum ApiKeyStatus {
  UNKNOWN = 'unknown',     // 未知状态
  VALID = 'valid',         // 有效
  INVALID = 'invalid',     // 无效
  TESTING = 'testing',     // 测试中
  ERROR = 'error'          // 错误
}

// API验证结果接口
export interface ApiValidationResult {
  status: ApiKeyStatus;
  message: string;
  timestamp: number;
}

class ApiKeyStorage {
  private static readonly STORAGE_KEY = 'vsw_encrypted_api_key';
  private static readonly STATUS_CACHE_KEY = 'vsw_api_status_cache';
  private static readonly CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存
  
  // API状态缓存
  private static apiStatusCache: Map<string, ApiValidationResult> = new Map();
  
  // 当前验证状态回调
  private static statusCallbacks: Set<(result: ApiValidationResult) => void> = new Set();

  /**
   * 简单的字符串加密函数（基于XOR）
   */
  private static encrypt(text: string): string {
    let result = '';
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      const keyChar = ENCRYPT_KEY.charCodeAt(i % ENCRYPT_KEY.length);
      result += String.fromCharCode(char ^ keyChar);
    }
    return btoa(result); // Base64编码
  }

  /**
   * 简单的字符串解密函数
   */
  private static decrypt(encryptedText: string): string {
    try {
      const text = atob(encryptedText); // Base64解码
      let result = '';
      for (let i = 0; i < text.length; i++) {
        const char = text.charCodeAt(i);
        const keyChar = ENCRYPT_KEY.charCodeAt(i % ENCRYPT_KEY.length);
        result += String.fromCharCode(char ^ keyChar);
      }
      return result;
    } catch (error) {
      console.error('解密失败:', error);
      return '';
    }
  }

  /**
   * 保存API密钥到本地存储
   */
  static saveApiKey(apiKey: string): void {
    if (!apiKey || apiKey.trim() === '') {
      console.warn('API密钥为空，跳过保存');
      return;
    }

    try {
      const encrypted = this.encrypt(apiKey.trim());
      localStorage.setItem(this.STORAGE_KEY, encrypted);
      console.log('API密钥已加密保存');
    } catch (error) {
      console.error('保存API密钥失败:', error);
    }
  }

  /**
   * 从本地存储读取API密钥
   */
  static getApiKey(): string {
    try {
      const encrypted = localStorage.getItem(this.STORAGE_KEY);
      if (!encrypted) {
        return '';
      }
      
      const decrypted = this.decrypt(encrypted);
      return decrypted;
    } catch (error) {
      console.error('读取API密钥失败:', error);
      return '';
    }
  }

  /**
   * 清除保存的API密钥
   */
  static clearApiKey(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      console.log('API密钥已清除');
    } catch (error) {
      console.error('清除API密钥失败:', error);
    }
  }

  /**
   * 检查是否有保存的API密钥
   */
  static hasApiKey(): boolean {
    try {
      const encrypted = localStorage.getItem(this.STORAGE_KEY);
      return encrypted !== null && encrypted !== '';
    } catch (error) {
      console.error('检查API密钥失败:', error);
      return false;
    }
  }

  /**
   * 验证API密钥格式（基本验证）
   */
  static validateApiKey(apiKey: string): boolean {
    if (!apiKey || typeof apiKey !== 'string') {
      return false;
    }
    
    // 基本格式检查：长度和前缀
    const trimmed = apiKey.trim();
    return trimmed.length > 10 && (trimmed.startsWith('sk-') || trimmed.startsWith('Bearer ') || trimmed.length > 20);
  }

  /**
   * 添加API状态变化监听器
   */
  static addStatusListener(callback: (result: ApiValidationResult) => void): void {
    this.statusCallbacks.add(callback);
  }

  /**
   * 移除API状态变化监听器
   */
  static removeStatusListener(callback: (result: ApiValidationResult) => void): void {
    this.statusCallbacks.delete(callback);
  }

  /**
   * 通知所有监听器API状态变化
   */
  private static notifyStatusChange(result: ApiValidationResult): void {
    this.statusCallbacks.forEach(callback => {
      try {
        callback(result);
      } catch (error) {
        console.error('状态回调执行失败:', error);
      }
    });
  }

  /**
   * 获取缓存的API状态
   */
  static getCachedApiStatus(apiKey: string): ApiValidationResult | null {
    if (!apiKey) return null;
    
    const cached = this.apiStatusCache.get(apiKey);
    if (cached && (Date.now() - cached.timestamp) < this.CACHE_DURATION) {
      return cached;
    }
    
    // 清理过期缓存
    this.apiStatusCache.delete(apiKey);
    return null;
  }

  /**
   * 缓存API状态
   */
  private static cacheApiStatus(apiKey: string, result: ApiValidationResult): void {
    this.apiStatusCache.set(apiKey, result);
    
    // 保存到localStorage（只保存最新的一个）
    try {
      localStorage.setItem(this.STATUS_CACHE_KEY, JSON.stringify({
        apiKey: this.encrypt(apiKey), // 加密存储
        result,
        timestamp: Date.now()
      }));
    } catch (error) {
      console.error('保存API状态缓存失败:', error);
    }
  }

  /**
   * 测试API连接有效性（实际调用API）
   * @param apiKey API密钥
   * @param useCache 是否使用缓存，默认true
   * @returns Promise<ApiValidationResult>
   */
  static async testApiConnection(apiKey: string, useCache: boolean = true): Promise<ApiValidationResult> {
    // 参数验证
    if (!apiKey || !this.validateApiKey(apiKey)) {
      const result: ApiValidationResult = {
        status: ApiKeyStatus.INVALID,
        message: 'API密钥格式不正确，请检查密钥是否以sk-开头或长度大于20位',
        timestamp: Date.now()
      };
      this.notifyStatusChange(result);
      return result;
    }

    // 检查缓存
    if (useCache) {
      const cached = this.getCachedApiStatus(apiKey);
      if (cached) {
        this.notifyStatusChange(cached);
        return cached;
      }
    }

    // 返回测试中状态
    const testingResult: ApiValidationResult = {
      status: ApiKeyStatus.TESTING,
      message: '正在测试API连接...',
      timestamp: Date.now()
    };
    this.notifyStatusChange(testingResult);

    try {
      // 创建OpenAI客户端（使用硅基流动API）
      const client = new OpenAI({
        apiKey: apiKey.trim(),
        baseURL: 'https://api.siliconflow.cn/v1',
        dangerouslyAllowBrowser: true,
      });

      // 调用一个简单的API来测试连接
      // 使用最小的模型和最简单的请求来节省token
      const completion = await client.chat.completions.create({
        model: 'Qwen/Qwen2.5-7B-Instruct', // 使用较小的模型
        messages: [
          {
            role: 'user',
            content: '测试' // 最简单的测试消息
          }
        ],
        max_tokens: 5, // 最小的token数量
        temperature: 0
      });

      // 检查响应
      if (completion && completion.choices && completion.choices.length > 0) {
        const result: ApiValidationResult = {
          status: ApiKeyStatus.VALID,
          message: '✅ API连接正常，硅基流动服务可用',
          timestamp: Date.now()
        };
        this.cacheApiStatus(apiKey, result);
        this.notifyStatusChange(result);
        return result;
      } else {
        throw new Error('响应格式异常');
      }
    } catch (error: any) {
      let errorMessage = '❌ API连接失败';
      
      // 根据错误类型提供更详细的错误信息
      if (error.status === 401) {
        errorMessage = '❌ API密钥无效，请检查密钥是否正确';
      } else if (error.status === 429) {
        errorMessage = '⚠️ API调用频率过高，请稍后再试';
      } else if (error.status === 403) {
        errorMessage = '❌ API密钥权限不足，请检查密钥权限设置';
      } else if (error.code === 'NETWORK_ERROR' || error.message?.includes('fetch')) {
        errorMessage = '❌ 网络连接失败，请检查网络连接';
      } else if (error.message) {
        errorMessage = `❌ ${error.message}`;
      }

      const result: ApiValidationResult = {
        status: ApiKeyStatus.ERROR,
        message: errorMessage,
        timestamp: Date.now()
      };
      
      // 不缓存错误状态，允许用户重试
      this.notifyStatusChange(result);
      return result;
    }
  }

  /**
   * 获取API状态文本显示
   */
  static getStatusDisplay(status: ApiKeyStatus): { text: string; color: string; icon: string } {
    switch (status) {
      case ApiKeyStatus.VALID:
        return { text: 'API连接正常', color: 'success', icon: '✅' };
      case ApiKeyStatus.INVALID:
        return { text: 'API密钥无效', color: 'danger', icon: '❌' };
      case ApiKeyStatus.TESTING:
        return { text: '正在测试...', color: 'warning', icon: '🔄' };
      case ApiKeyStatus.ERROR:
        return { text: '连接错误', color: 'danger', icon: '⚠️' };
      default:
        return { text: '未测试', color: 'default', icon: '❓' };
    }
  }

  /**
   * 清理所有缓存
   */
  static clearCache(): void {
    this.apiStatusCache.clear();
    try {
      localStorage.removeItem(this.STATUS_CACHE_KEY);
    } catch (error) {
      console.error('清理状态缓存失败:', error);
    }
  }
}

export default ApiKeyStorage;