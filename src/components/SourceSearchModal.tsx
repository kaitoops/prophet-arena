import React, { useState } from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Textarea,
  Select,
  SelectItem,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Spinner,
  Divider,
  Tabs,
  Tab,
} from '@nextui-org/react';
import { 
  MdSearch, 
  MdAdd, 
  MdInfo, 
  MdStar, 
  MdRefresh,
  MdClose,
  MdAutoAwesome
} from 'react-icons/md';
import { useSourceManagementStore } from '../stores/SourceManagementStore';
import { 
  SourceCategory, 
  CATEGORY_LABELS, 
  SearchResult,
  SourceSearchRequest 
} from '../types/InformationSource';

interface SourceSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SourceSearchModal: React.FC<SourceSearchModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SourceCategory | ''>('');
  const [activeTab, setActiveTab] = useState<'search' | 'manual'>('search');
  
  // 手动添加表单状态
  const [manualForm, setManualForm] = useState({
    name: '',
    description: '',
    keywords: '',
    searchQuery: '',
    url: '',
    category: SourceCategory.OTHER as SourceCategory,
  });

  const {
    searchResults,
    isSearching,
    searchError,
    lastSearchQuery,
    searchSources, // 免费搜索
    searchWithAI, // AI搜索
    clearSearchResults,
    addSource,
  } = useSourceManagementStore();

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    const request: SourceSearchRequest = {
      query: searchQuery.trim(),
      category: selectedCategory || undefined,
      maxResults: 10,
      language: 'zh',
    };

    // 默认使用免费搜索
    await searchSources(request);
  };

  const handleAISearch = async () => {
    if (!searchQuery.trim()) return;

    const request: SourceSearchRequest = {
      query: searchQuery.trim(),
      category: selectedCategory || undefined,
      maxResults: 10,
      language: 'zh',
    };

    // 使用AI搜索
    await searchWithAI(request);
  };

  const handleAddFromSearch = (result: SearchResult) => {
    const newSource = {
      name: result.source || result.title,
      description: result.summary,
      keywords: [searchQuery, ...result.title.split(' ').slice(0, 3)],
      searchQuery: searchQuery,
      url: result.url,
      category: selectedCategory || SourceCategory.OTHER,
      isActive: true,
      credibilityScore: result.relevanceScore,
    };

    addSource(newSource);
    
    // 显示成功提示并关闭模态框
    alert(`成功添加信息源: ${newSource.name}\n\n已自动添加到您的信息源列表中！`);
    
    // 关闭模态框
    handleClose();
  };

  const handleManualAdd = () => {
    if (!manualForm.name.trim() || !manualForm.description.trim()) {
      alert('请填写必要信息');
      return;
    }

    const newSource = {
      name: manualForm.name.trim(),
      description: manualForm.description.trim(),
      keywords: manualForm.keywords.split(',').map(k => k.trim()).filter(Boolean),
      searchQuery: manualForm.searchQuery.trim() || manualForm.name.trim(),
      url: manualForm.url.trim() || undefined,
      category: manualForm.category,
      isActive: true,
      credibilityScore: 0.8, // 默认可信度
    };

    addSource(newSource);
    
    // 显示成功提示并关闭模态框
    alert(`成功添加信息源: ${newSource.name}\n\n已自动添加到您的信息源列表中！`);
    
    // 关闭模态框
    handleClose();
  };

  const handleClose = () => {
    clearSearchResults();
    setSearchQuery('');
    setSelectedCategory('');
    setActiveTab('search');
    onClose();
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose}
      size="4xl"
      scrollBehavior="inside"
      classNames={{
        base: "max-h-[90vh]",
        body: "py-6",
      }}
    >
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <MdAdd className="text-xl" />
            <span>添加信息源</span>
          </div>
          <p className="text-sm text-gray-500 font-normal">
            搜索并添加可靠的信息来源，提升预测决策的准确性
          </p>
          <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-blue-700">
            💡 <strong>提示：</strong>“免费搜索”使用百度、Bing等搜索引擎，节省token。如果结果不满意，可使用“AI搜索”获取更精准的结果。
          </div>
        </ModalHeader>

        <ModalBody>
          <Tabs 
            selectedKey={activeTab} 
            onSelectionChange={(key) => setActiveTab(key as 'search' | 'manual')}
            fullWidth
          >
            <Tab key="search" title="智能搜索">
              <div className="space-y-6">
                {/* 搜索控件 */}
                <div className="space-y-4">
                  <Input
                    label="搜索关键词"
                    placeholder="输入您感兴趣的主题或领域..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    startContent={<MdSearch className="text-gray-400" />}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />

                  <div className="flex gap-4">
                    <Select
                      label="信息类别"
                      placeholder="选择类别（可选）"
                      selectedKeys={selectedCategory ? [selectedCategory] : []}
                      onChange={(e) => setSelectedCategory(e.target.value as SourceCategory)}
                      className="flex-1"
                    >
                      {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </Select>

                    <Button
                      color="primary"
                      onClick={handleSearch}
                      isLoading={isSearching}
                      startContent={!isSearching && <MdSearch />}
                      className="px-6"
                    >
                      {isSearching ? '搜索中...' : '免费搜索'}
                    </Button>
                    
                    <Button
                      color="secondary"
                      variant="flat"
                      onClick={handleAISearch}
                      isLoading={isSearching}
                      startContent={!isSearching && <MdAutoAwesome />}
                      className="px-6"
                    >
                      {isSearching ? 'AI搜索中...' : 'AI搜索'}
                    </Button>
                  </div>
                </div>

                {/* 搜索状态 */}
                {isSearching && (
                  <Card>
                    <CardBody className="flex flex-row items-center gap-3 py-4">
                      <Spinner size="sm" />
                      <span>正在搜索相关信息源...</span>
                    </CardBody>
                  </Card>
                )}

                {/* 搜索错误 */}
                {searchError && (
                  <Card className="border-danger-200 bg-danger-50">
                    <CardBody>
                      <div className="space-y-3">
                        <div className="flex items-start gap-2 text-danger">
                          <MdInfo className="mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="font-medium">搜索失败</p>
                            <p className="text-sm mt-1 whitespace-pre-line">{searchError}</p>
                          </div>
                        </div>
                        
                        {/* 故障排除提示 */}
                        <div className="p-3 bg-red-100 rounded-lg border border-red-200">
                          <p className="text-sm font-medium text-red-800 mb-2">🛠️ 故障排除步骤：</p>
                          <ol className="text-sm text-red-700 space-y-1 list-decimal list-inside">
                            <li>检查API密钥是否已正确输入并保存</li>
                            <li>在API配置区域点击“测试”按钮验证连接</li>
                            <li>确认网络连接正常，能够访问硅基流动服务</li>
                            <li>检查API密钥是否有足够的余额和访问权限</li>
                          </ol>
                        </div>
                        
                        {/* 重试按钮 */}
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            color="danger"
                            variant="flat"
                            onClick={handleSearch}
                            startContent={<MdRefresh />}
                          >
                            重试搜索
                          </Button>
                          <Button
                            size="sm"
                            variant="light"
                            onClick={() => {
                              clearSearchResults();
                              setSearchQuery('');
                            }}
                            startContent={<MdClose />}
                          >
                            清除错误
                          </Button>
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                )}

                {/* 搜索结果 */}
                {searchResults.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">
                        搜索结果 ({searchResults.length}个)
                      </h3>
                      <Chip size="sm" variant="flat">
                        关键词: {lastSearchQuery}
                      </Chip>
                    </div>

                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {searchResults.map((result) => (
                        <Card key={result.id} className="border hover:shadow-md transition-shadow">
                          <CardHeader className="pb-2">
                            <div className="flex justify-between items-start w-full">
                              <div className="flex-1">
                                <h4 className="font-semibold text-base line-clamp-1">
                                  {result.title}
                                </h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <Chip size="sm" color="primary" variant="flat">
                                    {result.source}
                                  </Chip>
                                  <div className="flex items-center gap-1">
                                    <MdStar className="text-yellow-500 text-sm" />
                                    <span className="text-sm text-gray-600">
                                      {(result.relevanceScore * 100).toFixed(0)}%
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <Button
                                size="sm"
                                color="primary"
                                variant="flat"
                                onClick={() => handleAddFromSearch(result)}
                                startContent={<MdAdd />}
                              >
                                添加
                              </Button>
                            </div>
                          </CardHeader>
                          <CardBody className="pt-0">
                            <p className="text-sm text-gray-600 line-clamp-3">
                              {result.summary}
                            </p>
                            {result.publishDate && (
                              <p className="text-xs text-gray-500 mt-2">
                                发布时间: {result.publishDate.toLocaleDateString()}
                              </p>
                            )}
                          </CardBody>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* 无搜索结果 */}
                {!isSearching && searchResults.length === 0 && lastSearchQuery && (
                  <Card>
                    <CardBody className="text-center py-8">
                      <MdInfo className="text-4xl text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600">
                        未找到相关的信息源，请尝试其他关键词或手动添加
                      </p>
                    </CardBody>
                  </Card>
                )}
              </div>
            </Tab>

            <Tab key="manual" title="手动添加">
              <div className="space-y-4">
                <Input
                  label="信息源名称"
                  placeholder="例如：新华社、BBC中文"
                  value={manualForm.name}
                  onChange={(e) => setManualForm(prev => ({ ...prev, name: e.target.value }))}
                  isRequired
                />

                <Textarea
                  label="信息源描述"
                  placeholder="简要描述这个信息源的特点和内容..."
                  value={manualForm.description}
                  onChange={(e) => setManualForm(prev => ({ ...prev, description: e.target.value }))}
                  maxRows={3}
                  isRequired
                />

                <Input
                  label="关键词"
                  placeholder="用逗号分隔，例如：新闻,时事,政治"
                  value={manualForm.keywords}
                  onChange={(e) => setManualForm(prev => ({ ...prev, keywords: e.target.value }))}
                />

                <Input
                  label="搜索查询"
                  placeholder="用于搜索此信息源的查询词"
                  value={manualForm.searchQuery}
                  onChange={(e) => setManualForm(prev => ({ ...prev, searchQuery: e.target.value }))}
                />

                <Input
                  label="网址 (可选)"
                  placeholder="https://..."
                  value={manualForm.url}
                  onChange={(e) => setManualForm(prev => ({ ...prev, url: e.target.value }))}
                  type="url"
                />

                <Select
                  label="信息类别"
                  selectedKeys={[manualForm.category]}
                  onChange={(e) => setManualForm(prev => ({ 
                    ...prev, 
                    category: e.target.value as SourceCategory 
                  }))}
                >
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </Select>

                <Button
                  color="primary"
                  onClick={handleManualAdd}
                  startContent={<MdAdd />}
                  className="w-full"
                >
                  添加信息源
                </Button>
              </div>
            </Tab>
          </Tabs>
        </ModalBody>

        <ModalFooter>
          <Button variant="light" onClick={handleClose}>
            关闭
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};