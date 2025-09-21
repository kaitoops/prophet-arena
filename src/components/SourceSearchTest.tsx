import React, { useState } from 'react';
import { Card, CardBody, CardHeader, Button, Input, Chip, Progress } from '@nextui-org/react';
import { MdSearch, MdCheckCircle, MdError, MdWarning, MdRefresh } from 'react-icons/md';
import { informationSearchService } from '../services/InformationSearchService';
import ApiKeyStorage, { ApiKeyStatus } from '../utils/ApiKeyStorage';
import { SourceSearchRequest } from '../types/InformationSource';

interface SearchTestProps {
  className?: string;
}

/**
 * 信息源搜索测试组件
 * 用于调试和验证搜索功能
 */
export const SourceSearchTest: React.FC<SearchTestProps> = ({ className }) => {
  const [testQuery, setTestQuery] = useState('人工智能');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<string>('');
  const [searchError, setSearchError] = useState<string>('');
  const [serviceStatus, setServiceStatus] = useState<'unknown' | 'available' | 'unavailable'>('unknown');

  const checkServiceStatus = () => {
    const apiKey = ApiKeyStorage.getApiKey();
    const hasValidKey = !!(apiKey && ApiKeyStorage.validateApiKey(apiKey));
    const isServiceAvailable = informationSearchService.isAvailable();
    
    if (!hasValidKey) {
      setServiceStatus('unavailable');
      setSearchError('❌ 未找到有效的API密钥');
    } else if (!isServiceAvailable) {
      setServiceStatus('unavailable');
      setSearchError('❌ 搜索服务不可用');
    } else {
      setServiceStatus('available');
      setSearchError('✅ 搜索服务可用');
    }
  };

  const handleTestSearch = async () => {
    if (!testQuery.trim()) {
      setSearchError('请输入搜索关键词');
      return;
    }

    setIsSearching(true);
    setSearchResult('');
    setSearchError('');

    try {
      // 检查服务状态
      checkServiceStatus();
      
      if (serviceStatus === 'unavailable') {
        // 尝试重新初始化
        informationSearchService.reinitialize();
        checkServiceStatus();
      }

      if (!informationSearchService.isAvailable()) {
        throw new Error('搜索服务不可用，请检查API密钥配置');
      }

      const request: SourceSearchRequest = {
        query: testQuery.trim(),
        maxResults: 3,
        language: 'zh',
      };

      const response = await informationSearchService.searchInformationSources(request);
      
      setSearchResult(JSON.stringify(response, null, 2));
      setSearchError('');
      
    } catch (error) {
      console.error('测试搜索失败:', error);
      setSearchError(error instanceof Error ? error.message : '搜索失败');
      setSearchResult('');
    } finally {
      setIsSearching(false);
    }
  };

  const getStatusIcon = () => {
    switch (serviceStatus) {
      case 'available':
        return <MdCheckCircle className="text-green-600" />;
      case 'unavailable':
        return <MdError className="text-red-600" />;
      default:
        return <MdWarning className="text-yellow-600" />;
    }
  };

  const getStatusColor = (): string => {
    switch (serviceStatus) {
      case 'available':
        return 'success';
      case 'unavailable':
        return 'danger';
      default:
        return 'warning';
    }
  };

  return (
    <Card className={`shadow-lg ${className}`}>
      <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <span className="text-xl font-bold text-gray-800">信息源搜索测试</span>
          <Chip 
            size="sm" 
            color={getStatusColor() as any}
            variant="flat"
          >
            {serviceStatus === 'available' ? '服务正常' : 
             serviceStatus === 'unavailable' ? '服务异常' : '状态未知'}
          </Chip>
        </div>
      </CardHeader>
      
      <CardBody>
        <div className="space-y-4">
          {/* 服务状态检查 */}
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold">🔧 服务状态检查</h4>
              <Button
                size="sm"
                variant="flat"
                onClick={checkServiceStatus}
                startContent={<MdRefresh />}
              >
                刷新状态
              </Button>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                <span>API密钥: {ApiKeyStorage.hasApiKey() ? '✅ 已保存' : '❌ 未保存'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                <span>密钥格式: {(() => {
                  const key = ApiKeyStorage.getApiKey();
                  return key && ApiKeyStorage.validateApiKey(key) ? '✅ 有效' : '❌ 无效';
                })()}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                <span>搜索服务: {informationSearchService.isAvailable() ? '✅ 可用' : '❌ 不可用'}</span>
              </div>
            </div>
          </div>

          {/* 测试搜索 */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <Input
                label="测试搜索"
                placeholder="输入搜索关键词..."
                value={testQuery}
                onChange={(e) => setTestQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleTestSearch()}
                className="flex-1"
              />
              <Button
                color="primary"
                onClick={handleTestSearch}
                isLoading={isSearching}
                startContent={!isSearching && <MdSearch />}
              >
                测试搜索
              </Button>
            </div>

            {isSearching && (
              <div>
                <Progress 
                  size="sm" 
                  isIndeterminate 
                  color="primary" 
                  label="正在测试搜索功能..."
                />
              </div>
            )}

            {/* 错误信息 */}
            {searchError && (
              <div className={`p-3 rounded-lg text-sm ${
                searchError.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
              }`}>
                {searchError}
              </div>
            )}

            {/* 搜索结果 */}
            {searchResult && (
              <div className="p-3 bg-green-50 rounded-lg">
                <h4 className="font-semibold text-green-800 mb-2">🎉 搜索成功！</h4>
                <pre className="text-xs bg-white p-2 rounded border overflow-auto max-h-40">
                  {searchResult}
                </pre>
              </div>
            )}
          </div>

          {/* 故障排除指南 */}
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">📋 故障排除指南</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>1. 确保API密钥已正确保存且格式有效</li>
              <li>2. 检查网络连接是否正常</li>
              <li>3. 验证API密钥权限和余额</li>
              <li>4. 查看浏览器控制台是否有错误信息</li>
              <li>5. 尝试刷新页面重新初始化服务</li>
            </ul>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

export default SourceSearchTest;