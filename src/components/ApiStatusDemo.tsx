import React, { useState, useEffect } from 'react';
import { Card, CardBody, CardHeader, Button, Chip, Progress } from '@nextui-org/react';
import { MdRefresh, MdCheckCircle, MdError, MdWarning, MdHelpOutline } from 'react-icons/md';
import ApiKeyStorage, { ApiKeyStatus, ApiValidationResult } from '../utils/ApiKeyStorage';

interface ApiStatusDemoProps {
  className?: string;
}

/**
 * API状态演示组件
 * 展示API密钥有效性检测机制的工作原理
 */
export const ApiStatusDemo: React.FC<ApiStatusDemoProps> = ({ className }) => {
  const [apiStatus, setApiStatus] = useState<ApiKeyStatus>(ApiKeyStatus.UNKNOWN);
  const [apiMessage, setApiMessage] = useState<string>('');
  const [isTestingApi, setIsTestingApi] = useState(false);
  const [testHistory, setTestHistory] = useState<ApiValidationResult[]>([]);
  
  useEffect(() => {
    // 添加API状态监听器
    const handleStatusChange = (result: ApiValidationResult) => {
      setApiStatus(result.status);
      setApiMessage(result.message);
      setIsTestingApi(result.status === ApiKeyStatus.TESTING);
      
      // 添加到测试历史
      setTestHistory(prev => [result, ...prev.slice(0, 4)]); // 保留最近5条记录
    };
    
    ApiKeyStorage.addStatusListener(handleStatusChange);
    
    return () => {
      ApiKeyStorage.removeStatusListener(handleStatusChange);
    };
  }, []);
  
  const handleTestCurrentApi = async () => {
    const currentApiKey = ApiKeyStorage.getApiKey();
    if (!currentApiKey) {
      setApiStatus(ApiKeyStatus.INVALID);
      setApiMessage('❌ 未找到保存的API密钥');
      return;
    }
    
    await ApiKeyStorage.testApiConnection(currentApiKey, false); // 强制重新测试
  };
  
  const getStatusIcon = (status: ApiKeyStatus) => {
    switch (status) {
      case ApiKeyStatus.VALID:
        return <MdCheckCircle className="text-green-600" />;
      case ApiKeyStatus.INVALID:
        return <MdError className="text-red-600" />;
      case ApiKeyStatus.TESTING:
        return <MdRefresh className="text-blue-600 animate-spin" />;
      case ApiKeyStatus.ERROR:
        return <MdWarning className="text-orange-600" />;
      default:
        return <MdHelpOutline className="text-gray-600" />;
    }
  };
  
  const getStatusColor = (status: ApiKeyStatus): string => {
    switch (status) {
      case ApiKeyStatus.VALID:
        return 'success';
      case ApiKeyStatus.INVALID:
      case ApiKeyStatus.ERROR:
        return 'danger';
      case ApiKeyStatus.TESTING:
        return 'warning';
      default:
        return 'default';
    }
  };
  
  return (
    <Card className={`shadow-lg ${className}`}>
      <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50">
        <div className="flex items-center gap-3">
          {getStatusIcon(apiStatus)}
          <span className="text-xl font-bold text-gray-800">API状态检测演示</span>
          <Chip 
            size="sm" 
            color={getStatusColor(apiStatus) as any}
            variant="flat"
          >
            {ApiKeyStorage.getStatusDisplay(apiStatus).text}
          </Chip>
        </div>
      </CardHeader>
      
      <CardBody>
        <div className="space-y-4">
          {/* 当前状态显示 */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              📊 当前API状态
            </h4>
            <div className="flex items-center gap-3">
              {getStatusIcon(apiStatus)}
              <span className="text-sm text-gray-700">{apiMessage || '无状态信息'}</span>
            </div>
            
            {isTestingApi && (
              <div className="mt-2">
                <Progress 
                  size="sm" 
                  isIndeterminate 
                  color="primary" 
                  label="正在检测API连接..."
                />
              </div>
            )}
          </div>
          
          {/* 测试控制 */}
          <div className="flex gap-2">
            <Button
              color="primary"
              variant="flat"
              onClick={handleTestCurrentApi}
              isLoading={isTestingApi}
              startContent={!isTestingApi && <MdRefresh />}
            >
              {isTestingApi ? '检测中...' : '测试当前API'}
            </Button>
            
            <Button
              color="warning"
              variant="light"
              onClick={() => ApiKeyStorage.clearCache()}
            >
              清除缓存
            </Button>
          </div>
          
          {/* 功能说明 */}
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">🔧 检测机制特性</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• 自动检测API密钥格式有效性</li>
              <li>• 实际调用硅基流动API验证连接</li>
              <li>• 智能缓存机制，5分钟内复用检测结果</li>
              <li>• 使用最小模型和token减少测试成本</li>
              <li>• 详细错误诊断和故障排除提示</li>
              <li>• 实时状态更新和用户反馈</li>
            </ul>
          </div>
          
          {/* 测试历史 */}
          {testHistory.length > 0 && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-800 mb-2">📋 检测历史</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {testHistory.map((record, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    {getStatusIcon(record.status)}
                    <span className="text-gray-600">
                      {new Date(record.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="text-gray-700 flex-1">
                      {record.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
};

export default ApiStatusDemo;