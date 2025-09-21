import React, { useState, useEffect } from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Chip,
  Divider,
  Input,
} from '@nextui-org/react';
import { MdBugReport, MdRefresh, MdCheckCircle, MdError } from 'react-icons/md';
import ApiKeyStorage, { ApiKeyStatus } from '../utils/ApiKeyStorage';

interface DiagnosticResult {
  step: string;
  status: 'success' | 'error' | 'warning';
  message: string;
  details?: any;
}

export const SearchServiceDiagnostic: React.FC = () => {
  const [diagnosticResults, setDiagnosticResults] = useState<DiagnosticResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [testQuery, setTestQuery] = useState('人工智能');

  const runDiagnostic = async () => {
    setIsRunning(true);
    setDiagnosticResults([]);
    const results: DiagnosticResult[] = [];

    try {
      // 步骤1: 检查API密钥存储
      results.push({
        step: '1. 检查API密钥存储',
        status: 'success',
        message: '开始检查...'
      });

      const apiKey = ApiKeyStorage.getApiKey();
      if (!apiKey) {
        results[results.length - 1] = {
          step: '1. 检查API密钥存储',
          status: 'error',
          message: '❌ 未找到保存的API密钥',
          details: { hasKey: false }
        };
      } else {
        results[results.length - 1] = {
          step: '1. 检查API密钥存储',
          status: 'success',
          message: `✅ 找到API密钥 (长度: ${apiKey.length})`,
          details: { hasKey: true, keyLength: apiKey.length, keyPrefix: apiKey.substring(0, 10) + '...' }
        };
      }
      setDiagnosticResults([...results]);

      // 步骤2: 验证API密钥格式
      results.push({
        step: '2. 验证API密钥格式',
        status: 'success',
        message: '检查格式...'
      });

      const isValidFormat = ApiKeyStorage.validateApiKey(apiKey);
      if (!isValidFormat) {
        results[results.length - 1] = {
          step: '2. 验证API密钥格式',
          status: 'error',
          message: '❌ API密钥格式无效',
          details: { isValid: false }
        };
      } else {
        results[results.length - 1] = {
          step: '2. 验证API密钥格式',
          status: 'success',
          message: '✅ API密钥格式有效',
          details: { isValid: true }
        };
      }
      setDiagnosticResults([...results]);

      // 步骤3: 测试API连接
      results.push({
        step: '3. 测试API连接',
        status: 'success',
        message: '正在测试连接...'
      });

      const apiTestResult = await ApiKeyStorage.testApiConnection(apiKey, false);
      if (apiTestResult.status !== ApiKeyStatus.VALID) {
        results[results.length - 1] = {
          step: '3. 测试API连接',
          status: 'error',
          message: `❌ ${apiTestResult.message}`,
          details: apiTestResult
        };
      } else {
        results[results.length - 1] = {
          step: '3. 测试API连接',
          status: 'success',
          message: `✅ ${apiTestResult.message}`,
          details: apiTestResult
        };
      }
      setDiagnosticResults([...results]);

      // 步骤4: 检查搜索服务初始化
      results.push({
        step: '4. 检查搜索服务初始化',
        status: 'success',
        message: '检查服务状态...'
      });

      try {
        // 动态导入搜索服务
        const { informationSearchService } = await import('../services/InformationSearchService');
        
        const isAvailable = informationSearchService.isAvailable();
        if (!isAvailable) {
          results[results.length - 1] = {
            step: '4. 检查搜索服务初始化',
            status: 'error',
            message: '❌ 搜索服务不可用',
            details: { available: false }
          };
          
          // 尝试重新初始化
          informationSearchService.reinitialize();
          const isAvailableAfterReinit = informationSearchService.isAvailable();
          if (isAvailableAfterReinit) {
            results[results.length - 1] = {
              step: '4. 检查搜索服务初始化',
              status: 'warning',
              message: '⚠️ 重新初始化后服务可用',
              details: { available: true, wasReinitalized: true }
            };
          }
        } else {
          results[results.length - 1] = {
            step: '4. 检查搜索服务初始化',
            status: 'success',
            message: '✅ 搜索服务已初始化',
            details: { available: true }
          };
        }
      } catch (error) {
        results[results.length - 1] = {
          step: '4. 检查搜索服务初始化',
          status: 'error',
          message: `❌ 搜索服务导入失败: ${error}`,
          details: { error: error }
        };
      }
      setDiagnosticResults([...results]);

      // 步骤5: 测试搜索功能
      results.push({
        step: '5. 测试搜索功能',
        status: 'success',
        message: '执行测试搜索...'
      });

      try {
        const { informationSearchService } = await import('../services/InformationSearchService');
        
        if (informationSearchService.isAvailable()) {
          const searchRequest = {
            query: testQuery,
            maxResults: 3,
            language: 'zh' as const
          };
          
          const searchResult = await informationSearchService.searchInformationSources(searchRequest);
          
          results[results.length - 1] = {
            step: '5. 测试搜索功能',
            status: 'success',
            message: `✅ 搜索成功，返回 ${searchResult.results.length} 个结果`,
            details: { 
              resultCount: searchResult.results.length,
              searchTime: searchResult.searchTime,
              firstResult: searchResult.results[0]?.title || '无结果'
            }
          };
        } else {
          results[results.length - 1] = {
            step: '5. 测试搜索功能',
            status: 'error',
            message: '❌ 搜索服务不可用，跳过测试',
            details: { available: false }
          };
        }
      } catch (error) {
        results[results.length - 1] = {
          step: '5. 测试搜索功能',
          status: 'error',
          message: `❌ 搜索测试失败: ${error}`,
          details: { error: String(error) }
        };
      }
      setDiagnosticResults([...results]);

    } catch (error) {
      console.error('诊断过程出错:', error);
      results.push({
        step: '错误',
        status: 'error',
        message: `诊断过程出错: ${error}`,
        details: { error }
      });
      setDiagnosticResults([...results]);
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <MdCheckCircle className="text-green-500" />;
      case 'error':
        return <MdError className="text-red-500" />;
      case 'warning':
        return <MdError className="text-yellow-500" />;
      default:
        return <MdRefresh className="text-blue-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'success';
      case 'error':
        return 'danger';
      case 'warning':
        return 'warning';
      default:
        return 'primary';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <MdBugReport className="text-xl" />
          <span className="font-bold">搜索服务诊断工具</span>
        </div>
      </CardHeader>
      <CardBody className="space-y-4">
        <div className="flex gap-3 items-end">
          <Input
            label="测试搜索关键词"
            value={testQuery}
            onChange={(e) => setTestQuery(e.target.value)}
            className="flex-1"
          />
          <Button
            color="primary"
            onClick={runDiagnostic}
            isLoading={isRunning}
            startContent={!isRunning && <MdRefresh />}
          >
            {isRunning ? '诊断中...' : '开始诊断'}
          </Button>
        </div>

        {diagnosticResults.length > 0 && (
          <>
            <Divider />
            <div className="space-y-3">
              <h3 className="font-semibold">诊断结果:</h3>
              {diagnosticResults.map((result, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0 mt-0.5">
                    {getStatusIcon(result.status)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">{result.step}</span>
                      <Chip 
                        size="sm" 
                        color={getStatusColor(result.status) as any}
                        variant="flat"
                      >
                        {result.status}
                      </Chip>
                    </div>
                    <p className="text-sm text-gray-700">{result.message}</p>
                    {result.details && (
                      <details className="mt-2">
                        <summary className="text-xs text-gray-500 cursor-pointer">详细信息</summary>
                        <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-auto">
                          {JSON.stringify(result.details, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
};