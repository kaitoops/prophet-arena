import React, { useState } from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Input,
  Select,
  SelectItem,
  Divider,
  Chip,
} from '@nextui-org/react';
import { MdAdd, MdList, MdRefresh } from 'react-icons/md';
import { useSourceManagementStore } from '../stores/SourceManagementStore';
import { SourceCategory, CATEGORY_LABELS } from '../types/InformationSource';

export const SourceTestHelper: React.FC = () => {
  const [testName, setTestName] = useState('');
  const [testCategory, setTestCategory] = useState<SourceCategory>(SourceCategory.NEWS);
  
  const { 
    sources, 
    defaultSources, 
    config, 
    addSource, 
    removeSource,
    initializeDefaultSources,
    reset,
    searchSources, // 免费搜索
    searchWithAI, // AI搜索
    searchResults,
    isSearching,
    searchError,
    clearSearchResults
  } = useSourceManagementStore();

  const handleAddTestSource = () => {
    if (!testName.trim()) {
      alert('请输入测试信息源名称');
      return;
    }

    const newSource = {
      name: testName.trim(),
      description: `这是一个测试信息源：${testName.trim()}`,
      keywords: ['测试', testName.trim()],
      searchQuery: testName.trim(),
      category: testCategory,
      isActive: true,
      credibilityScore: 0.8,
    };

    addSource(newSource);
    setTestName('');
    alert(`测试信息源 "${newSource.name}" 已添加！`);
  };

  const handleAddMultipleTestSources = () => {
    const testSources = [
      { name: '测试新闻源1', category: SourceCategory.NEWS },
      { name: '测试财经源1', category: SourceCategory.FINANCE },
      { name: '测试科技源1', category: SourceCategory.TECHNOLOGY },
      { name: '测试政治源1', category: SourceCategory.POLITICS },
      { name: '测试健康源1', category: SourceCategory.HEALTH },
      { name: '测试商业源1', category: SourceCategory.BUSINESS },
    ];

    testSources.forEach((source, index) => {
      setTimeout(() => {
        addSource({
          name: source.name,
          description: `这是一个测试信息源：${source.name}`,
          keywords: ['测试', source.name],
          searchQuery: source.name,
          category: source.category,
          isActive: true,
          credibilityScore: 0.8,
        });
      }, index * 100); // 延迟添加以避免并发问题
    });

    alert('已添加6个测试信息源！');
  };

  const handleTestFreeSearch = async () => {
    if (!testName.trim()) {
      alert('请输入测试搜索关键词');
      return;
    }

    const request = {
      query: testName.trim(),
      category: testCategory,
      maxResults: 5,
      language: 'zh' as const
    };

    try {
      await searchSources(request);
      alert(`免费搜索 "${testName}" 完成！找到 ${searchResults.length} 个结果`);
    } catch (error) {
      alert(`免费搜索失败: ${error}`);
    }
  };

  const handleTestAISearch = async () => {
    if (!testName.trim()) {
      alert('请输入测试搜索关键词');
      return;
    }

    const request = {
      query: testName.trim(),
      category: testCategory,
      maxResults: 5,
      language: 'zh' as const
    };

    try {
      await searchWithAI(request);
      alert(`AI搜索 "${testName}" 完成！找到 ${searchResults.length} 个结果`);
    } catch (error) {
      alert(`AI搜索失败: ${error}`);
    }
  };

  const handleClearTestSources = () => {
    // 删除所有包含"测试"的信息源
    const testSourceIds = sources
      .filter(source => source.name.includes('测试'))
      .map(source => source.id);
    
    testSourceIds.forEach(id => removeSource(id));
    alert(`已清除 ${testSourceIds.length} 个测试信息源！`);
  };

  // 强制调试重置功能
  const handleForceResetWithDebug = () => {
    if (window.confirm('这是调试功能，将完全清除本地存储并重新初始化。确定继续吗？')) {
      // 清除本地存储
      localStorage.removeItem('prophet_arena_sources');
      console.log('已清除本地存储');
      
      // 重置Store
      reset();
      console.log('已重置Store');
      
      // 延迟刷新页面确保状态同步
      setTimeout(() => {
        window.location.reload();
      }, 100);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <MdList className="text-xl" />
          <span className="font-bold">信息源测试工具</span>
        </div>
      </CardHeader>
      <CardBody className="space-y-4">
        {/* 当前状态显示 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-3 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">{sources.length}</div>
            <div className="text-xs text-gray-600">总信息源</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">{defaultSources.length}</div>
            <div className="text-xs text-gray-600">默认信息源</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-orange-600">{config.maxDefaultSources}</div>
            <div className="text-xs text-gray-600">最大默认数</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-purple-600">
              {sources.filter(s => s.name.includes('测试')).length}
            </div>
            <div className="text-xs text-gray-600">测试信息源</div>
          </div>
        </div>

        <Divider />

        {/* 单个添加测试 */}
        <div className="space-y-3">
          <h3 className="font-semibold">单个测试信息源添加</h3>
          <div className="flex gap-3">
            <Input
              label="测试信息源名称"
              placeholder="输入测试信息源名称..."
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              className="flex-1"
            />
            <Select
              label="分类"
              selectedKeys={[testCategory]}
              onChange={(e) => setTestCategory(e.target.value as SourceCategory)}
              className="w-40"
            >
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </Select>
            <Button
              color="primary"
              onClick={handleAddTestSource}
              startContent={<MdAdd />}
            >
              添加
            </Button>
          </div>
        </div>

        <Divider />

        {/* 批量操作 */}
        <div className="space-y-3">
          <h3 className="font-semibold">批量测试操作</h3>
          <div className="flex flex-wrap gap-3">
            <Button
              color="success"
              variant="flat"
              onClick={handleAddMultipleTestSources}
              startContent={<MdAdd />}
            >
              批量添加测试源
            </Button>
            <Button
              color="warning"
              variant="flat"
              onClick={handleClearTestSources}
            >
              清除测试源
            </Button>
            <Button
              color="primary"
              variant="flat"
              onClick={initializeDefaultSources}
              startContent={<MdRefresh />}
            >
              重置默认源
            </Button>
            <Button
              color="danger"
              variant="flat"
              onClick={() => {
                if (window.confirm('确定要重置所有信息源吗？')) {
                  reset();
                  alert('已重置所有信息源！');
                }
              }}
            >
              完全重置
            </Button>
            <Button
              color="danger"
              variant="solid"
              onClick={handleForceResetWithDebug}
            >
              🚮Bug强制重置
            </Button>
          </div>
        </div>

        <Divider />

        {/* 搜索功能测试 */}
        <div className="space-y-3">
          <h3 className="font-semibold">搜索功能测试</h3>
          <div className="flex gap-3">
            <Button
              color="primary"
              variant="flat"
              onClick={handleTestFreeSearch}
              isLoading={isSearching}
              startContent={<MdAdd />}
            >
              测试免费搜索
            </Button>
            <Button
              color="secondary"
              variant="flat"
              onClick={handleTestAISearch}
              isLoading={isSearching}
              startContent={<MdAdd />}
            >
              测试AI搜索
            </Button>
            <Button
              color="warning"
              variant="flat"
              onClick={clearSearchResults}
            >
              清除搜索结果
            </Button>
          </div>
          
          {/* 搜索状态显示 */}
          {(isSearching || searchResults.length > 0 || searchError) && (
            <div className="p-3 bg-gray-50 rounded-lg">
              {isSearching && (
                <div className="text-blue-600">🔄 搜索中...</div>
              )}
              {searchError && (
                <div className="text-red-600">❌ 搜索错误: {searchError}</div>
              )}
              {searchResults.length > 0 && (
                <div className="text-green-600">
                  ✅ 搜索成功：找到 {searchResults.length} 个结果
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm">查看结果详情</summary>
                    <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                      {searchResults.map((result, index) => (
                        <div key={result.id} className="text-xs p-2 bg-white rounded border">
                          <div className="font-medium">{index + 1}. {result.title}</div>
                          <div className="text-gray-500">{result.source} - 相关度: {(result.relevanceScore * 100).toFixed(0)}%</div>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              )}
            </div>
          )}
        </div>

        <Divider />

        {/* 当前默认信息源列表 */}
        <div className="space-y-3">
          <h3 className="font-semibold">当前默认信息源列表</h3>
          {defaultSources.length > 0 ? (
            <div className="max-h-40 overflow-y-auto space-y-2">
              {defaultSources.map((source, index) => (
                <div key={source.id} className="flex items-center justify-between p-2 bg-white border rounded">
                  <div className="flex-1">
                    <div className="text-sm font-medium">{index + 1}. {source.name}</div>
                    <div className="text-xs text-gray-500">
                      {CATEGORY_LABELS[source.category]} • 可信度: {(source.credibilityScore || 0.8) * 100}%
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Chip size="sm" color={source.isActive ? 'success' : 'default'} variant="flat">
                      {source.isActive ? '启用' : '禁用'}
                    </Chip>
                    {source.name.includes('测试') && (
                      <Chip size="sm" color="warning" variant="flat">
                        测试
                      </Chip>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500">
              暂无默认信息源
            </div>
          )}
        </div>

        {/* 使用说明 */}
        <div className="text-xs text-gray-500 p-3 bg-blue-50 rounded-lg">
          <p className="font-medium mb-1">💡 使用说明：</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>添加测试信息源后，检查首页是否正确显示（最多5条）</li>
            <li>超过{config.maxDefaultSources}个信息源时，新增的不会显示在默认列表中</li>
            <li>添加信息源后刷新页面，检查数据是否持久化</li>
            <li>测试滚动条是否在信息源较多时正常工作</li>
          </ul>
        </div>
      </CardBody>
    </Card>
  );
};