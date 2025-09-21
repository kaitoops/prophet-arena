import React, { useState } from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Switch,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Progress,
  Divider,
  Input,
  Tabs,
  Tab,
} from '@nextui-org/react';
import {
  MdList,
  MdDelete,
  MdEdit,
  MdMoreVert,
  MdDragIndicator,
  MdStar,
  MdSearch,
  MdSettings,
  MdInfo,
  MdRefresh,
  MdFileDownload,
  MdFileUpload,
} from 'react-icons/md';
import { useSourceManagementStore } from '../stores/SourceManagementStore';
import { InformationSource, CATEGORY_LABELS } from '../types/InformationSource';

interface SourceManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SourceManagementModal: React.FC<SourceManagementModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [searchFilter, setSearchFilter] = useState('');
  const [activeTab, setActiveTab] = useState<'default' | 'all' | 'settings'>('default');
  const [selectedSources, setSelectedSources] = useState<Set<string>>(new Set());
  
  const {
    sources,
    defaultSources,
    config,
    removeSource,
    toggleSourceActive,
    addToDefault,
    removeFromDefault,
    updateConfig,
    exportSources,
    importSources,
    reset,
  } = useSourceManagementStore();

  // 过滤信息源
  const filteredSources = sources.filter(source =>
    source.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    source.description.toLowerCase().includes(searchFilter.toLowerCase()) ||
    source.keywords.some(keyword => 
      keyword.toLowerCase().includes(searchFilter.toLowerCase())
    )
  );

  const handleDeleteSource = (sourceId: string) => {
    if (window.confirm('确定要删除这个信息源吗？')) {
      removeSource(sourceId);
    }
  };

  const handleToggleDefault = (source: InformationSource) => {
    const isInDefault = defaultSources.some(s => s.id === source.id);
    if (isInDefault) {
      removeFromDefault(source.id);
    } else {
      if (defaultSources.length >= config.maxDefaultSources) {
        alert(`默认信息源已达到最大数量限制(${config.maxDefaultSources}个)`);
        return;
      }
      addToDefault(source.id);
    }
  };

  const handleExport = () => {
    try {
      const exportData = exportSources();
      const blob = new Blob([exportData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `信息源备份_${new Date().toLocaleDateString()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('导出失败: ' + (error instanceof Error ? error.message : '未知错误'));
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        importSources(content);
        alert('导入成功！');
      } catch (error) {
        alert('导入失败: ' + (error instanceof Error ? error.message : '未知错误'));
      }
    };
    reader.readAsText(file);
    
    // 重置input
    event.target.value = '';
  };

  const SourceCard: React.FC<{ source: InformationSource; showDefaultToggle?: boolean }> = ({
    source,
    showDefaultToggle = false,
  }) => {
    const isInDefault = defaultSources.some(s => s.id === source.id);
    
    return (
      <Card className="mb-3">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start w-full">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold">{source.name}</h4>
                <Chip
                  size="sm"
                  color={source.isActive ? 'success' : 'default'}
                  variant="flat"
                >
                  {source.isActive ? '启用' : '禁用'}
                </Chip>
                {isInDefault && (
                  <Chip size="sm" color="primary" variant="flat">
                    默认
                  </Chip>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Chip size="sm" variant="flat">
                  {CATEGORY_LABELS[source.category]}
                </Chip>
                {source.credibilityScore && (
                  <div className="flex items-center gap-1">
                    <MdStar className="text-yellow-500 text-sm" />
                    <span className="text-sm text-gray-600">
                      {(source.credibilityScore * 100).toFixed(0)}%
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            <Dropdown>
              <DropdownTrigger>
                <Button isIconOnly size="sm" variant="light">
                  <MdMoreVert />
                </Button>
              </DropdownTrigger>
              <DropdownMenu>
                <DropdownItem
                  key="toggle"
                  onClick={() => toggleSourceActive(source.id)}
                  startContent={<MdSettings />}
                >
                  {source.isActive ? '禁用' : '启用'}
                </DropdownItem>
                {showDefaultToggle && 
                  <DropdownItem
                    key="default"
                    onClick={() => handleToggleDefault(source)}
                    startContent={<MdStar />}
                  >
                    {isInDefault ? '从默认移除' : '添加到默认'}
                  </DropdownItem>
                }
                <DropdownItem
                  key="delete"
                  onClick={() => handleDeleteSource(source.id)}
                  startContent={<MdDelete />}
                  className="text-danger"
                >
                  删除
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        </CardHeader>
        
        <CardBody className="pt-0">
          <p className="text-sm text-gray-600 mb-2 line-clamp-2">
            {source.description}
          </p>
          
          {source.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {source.keywords.slice(0, 5).map((keyword, index) => (
                <Chip key={index} size="sm" variant="bordered" color="default">
                  {keyword}
                </Chip>
              ))}
              {source.keywords.length > 5 && (
                <Chip size="sm" variant="bordered" color="default">
                  +{source.keywords.length - 5}
                </Chip>
              )}
            </div>
          )}
          
          <div className="flex justify-between items-center text-xs text-gray-500">
            <span>搜索次数: {source.searchCount}</span>
            <span>
              更新: {new Date(source.lastUpdated).toLocaleDateString()}
            </span>
          </div>
        </CardBody>
      </Card>
    );
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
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
            <MdList className="text-xl" />
            <span>信息源管理</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-500 font-normal">
            <span>总数: {sources.length}</span>
            <span>默认: {defaultSources.length}/{config.maxDefaultSources}</span>
            <span>存储: {sources.length}/{config.maxStoredSources}</span>
          </div>
        </ModalHeader>

        <ModalBody>
          <Tabs 
            selectedKey={activeTab} 
            onSelectionChange={(key) => setActiveTab(key as any)}
            fullWidth
          >
            <Tab key="default" title={`默认源 (${defaultSources.length})`}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    这些信息源将默认显示在首页，最多 {config.maxDefaultSources} 个
                  </p>
                  <Progress 
                    value={(defaultSources.length / config.maxDefaultSources) * 100}
                    className="w-32"
                    size="sm"
                    color={defaultSources.length >= config.maxDefaultSources ? 'warning' : 'primary'}
                  />
                </div>

                {defaultSources.length > 0 ? (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {defaultSources.map((source) => (
                      <SourceCard key={source.id} source={source} />
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardBody className="text-center py-8">
                      <MdInfo className="text-4xl text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600">
                        还没有默认信息源，请在"所有信息源"标签中添加
                      </p>
                    </CardBody>
                  </Card>
                )}
              </div>
            </Tab>

            <Tab key="all" title={`所有信息源 (${sources.length})`}>
              <div className="space-y-4">
                <Input
                  placeholder="搜索信息源..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  startContent={<MdSearch className="text-gray-400" />}
                  isClearable
                  onClear={() => setSearchFilter('')}
                />

                {filteredSources.length > 0 ? (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {filteredSources.map((source) => (
                      <SourceCard 
                        key={source.id} 
                        source={source} 
                        showDefaultToggle={true}
                      />
                    ))}
                  </div>
                ) : searchFilter ? (
                  <Card>
                    <CardBody className="text-center py-8">
                      <MdSearch className="text-4xl text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600">
                        没有找到匹配 "{searchFilter}" 的信息源
                      </p>
                    </CardBody>
                  </Card>
                ) : (
                  <Card>
                    <CardBody className="text-center py-8">
                      <MdInfo className="text-4xl text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600">
                        还没有信息源，请添加一些信息源
                      </p>
                    </CardBody>
                  </Card>
                )}
              </div>
            </Tab>

            <Tab key="settings" title="设置">
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">配置设置</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      type="number"
                      label="默认显示数量"
                      value={config.maxDefaultSources.toString()}
                      onChange={(e) => updateConfig({
                        maxDefaultSources: Math.max(1, Math.min(10, parseInt(e.target.value) || 5))
                      })}
                      min={1}
                      max={10}
                    />
                    
                    <Input
                      type="number"
                      label="最大存储数量"
                      value={config.maxStoredSources.toString()}
                      onChange={(e) => updateConfig({
                        maxStoredSources: Math.max(10, Math.min(500, parseInt(e.target.value) || 100))
                      })}
                      min={10}
                      max={500}
                    />
                  </div>
                </div>

                <Divider />

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">数据管理</h3>
                  
                  <div className="flex flex-wrap gap-3">
                    <Button
                      startContent={<MdFileDownload />}
                      onClick={handleExport}
                      variant="flat"
                    >
                      导出数据
                    </Button>
                    
                    <Button
                      startContent={<MdFileUpload />}
                      variant="flat"
                      onClick={() => document.getElementById('import-file')?.click()}
                    >
                      导入数据
                    </Button>
                    
                    <Button
                      startContent={<MdRefresh />}
                      color="warning"
                      variant="flat"
                      onClick={() => {
                        if (window.confirm('确定要重置所有设置吗？这将清除所有信息源！')) {
                          reset();
                        }
                      }}
                    >
                      重置设置
                    </Button>
                  </div>

                  <input
                    id="import-file"
                    type="file"
                    accept=".json"
                    style={{ display: 'none' }}
                    onChange={handleImport}
                  />
                </div>

                <Divider />

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">使用统计</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">信息源总数:</span>
                      <span className="ml-2 font-semibold">{sources.length}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">启用的信息源:</span>
                      <span className="ml-2 font-semibold">
                        {sources.filter(s => s.isActive).length}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">总搜索次数:</span>
                      <span className="ml-2 font-semibold">
                        {sources.reduce((sum, s) => sum + s.searchCount, 0)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">存储使用率:</span>
                      <span className="ml-2 font-semibold">
                        {((sources.length / config.maxStoredSources) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Tab>
          </Tabs>
        </ModalBody>

        <ModalFooter>
          <Button variant="light" onClick={onClose}>
            关闭
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};