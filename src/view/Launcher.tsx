import { Button, Card, CardBody, CardHeader, Divider, Input, Select, SelectItem, Textarea, Chip } from "@nextui-org/react";
import { useState, useEffect } from "react";
import { MdHistoryEdu, MdCreate, MdAutoAwesome, MdLightbulb } from "react-icons/md";
import { FaTrashAlt, FaRocket, FaEye, FaMagic } from "react-icons/fa";
import { useTranslation } from 'react-i18next';
import { useModelStore } from '../model/Model';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import ApiKeyStorage from '../utils/ApiKeyStorage';
import { extractedEntitiesToNodeEntities } from "../model/prompts/textExtractors/EntitiesExtractor";
import { extractedLocationsToNodeLocations } from "../model/prompts/textExtractors/LocationsExtractor";
import { extractedActionsToEdgeActions } from "../model/prompts/textExtractors/SentenceActionsExtractor";
import { VisualRefresher } from "../model/prompts/textExtractors/VisualRefresher";
import { dataTextAlice, textAlice } from "../study/data/TextAlice";
import { dataTextB, textB } from "../study/data/TextB";
import { dataTextD, textD } from "../study/data/TextD";
import { useStudyStore } from "../study/StudyModel";

export default function Launcher() {
  const { t } = useTranslation();
  const [accessKey, setAccessKey] = useState('');
  const [userText, setUserText] = useState('');
  const [pid, setPid] = useState(-1);
  const [showClearButton, setShowClearButton] = useState(false);
  const [activeTab, setActiveTab] = useState<'quick' | 'custom' | 'study'>('quick');
  const setOpenAIKey = useModelStore((state) => state.setOpenAIKey);
  const resetModel = useModelStore((state) => state.reset);
  const resetStudyModel = useStudyStore((state) => state.reset);

  // 组件加载时自动读取保存的API Key
  useEffect(() => {
    const savedApiKey = ApiKeyStorage.getApiKey();
    if (savedApiKey && ApiKeyStorage.validateApiKey(savedApiKey)) {
      setAccessKey(savedApiKey);
      setOpenAIKey(savedApiKey);
      setShowClearButton(true);
      console.log('已自动加载保存的API密钥');
    }
  }, [setOpenAIKey]);

  // 处理API Key输入变化
  const handleApiKeyChange = (value: string) => {
    setAccessKey(value);
    setOpenAIKey(value);
    
    // 当输入有效的API Key时自动保存
    if (ApiKeyStorage.validateApiKey(value)) {
      ApiKeyStorage.saveApiKey(value);
      setShowClearButton(true);
    } else if (value.trim() === '') {
      setShowClearButton(false);
    }
  };

  // 清除保存的API Key
  const handleClearApiKey = () => {
    ApiKeyStorage.clearApiKey();
    setAccessKey('');
    setOpenAIKey('');
    setShowClearButton(false);
    console.log('已清除保存的API密钥');
  };

  // 处理自定义文本开始写作
  const handleCustomTextStart = () => {
    if (!userText.trim()) {
      alert('请输入您的故事文本');
      return;
    }
    startExample(userText.trim(), null);
  };

  function startExample(text : string, data : any) {
    resetModel();
    resetStudyModel();

    useModelStore.getState().setTextState([{ children: [{text: text }] }], true, false);
    useModelStore.getState().setIsStale(false);
    VisualRefresher.getInstance().previousText = useModelStore.getState().text;
    VisualRefresher.getInstance().onUpdate();

    if (data) {
        const entityNodes = extractedEntitiesToNodeEntities(data);
        const locationNodes = extractedLocationsToNodeLocations(data);
        const actionEdges = data.actions.map((h : any) => extractedActionsToEdgeActions({actions: [h]}, h.passage, entityNodes)).flat();
        useModelStore.getState().setEntityNodes(entityNodes);
        useModelStore.getState().setLocationNodes(locationNodes);
        useModelStore.getState().setActionEdges(actionEdges);
    } else {
        const locationNodes = extractedLocationsToNodeLocations({
            locations: [{
                name: "unknown",
                emoji: "🌍",
            }]
        });

        useModelStore.getState().setLocationNodes(locationNodes);
        useModelStore.getState().setEntityNodes([]);
        useModelStore.getState().setActionEdges([]);
    }

    window.location.hash = '/free-form' + `?k=${btoa(accessKey)}`;
}

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      padding: '20px 0',
      overflowY: 'auto',
      boxSizing: 'border-box'
    }}>
      {/* 头部导航 */}
      <div style={{position: 'absolute', top: 20, right: 20}}>
        <LanguageSwitcher />
      </div>
      
      {/* 主标题区域 */}
      <div style={{ 
        textAlign: 'center', 
        color: 'white', 
        marginBottom: '40px',
        marginTop: '40px'
      }}>
        <div style={{ 
          fontSize: '48px', 
          fontWeight: 'bold', 
          marginBottom: '10px',
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
        }}>
          <MdHistoryEdu style={{ display: 'inline', marginRight: '15px' }} />
          可视化故事写作
        </div>
        <p style={{ 
          fontSize: '20px', 
          opacity: 0.9,
          maxWidth: '600px',
          margin: '0 auto',
          lineHeight: '1.6'
        }}>
          让AI帮助您将文字转化为生动的可视化故事，通过操作视觉元素来创作和编辑您的故事
        </p>
      </div>

      {/* 主要内容区域 */}
      <div style={{ 
        maxWidth: '1200px', 
        width: '100%', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '30px'
      }}>
        
        {/* API Key 配置卡片 */}
        <Card className="shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50">
            <div className="flex items-center gap-3">
              <MdAutoAwesome className="text-2xl text-blue-600" />
              <span className="text-xl font-bold text-gray-800">AI 服务配置</span>
            </div>
          </CardHeader>
          <CardBody>
            <p className="text-gray-600 mb-4" dangerouslySetInnerHTML={{ __html: t('launcher.apiKeyDescription') }} />
            <div style={{position: 'relative'}}>
              <Input 
                variant="faded" 
                label={t('launcher.apiKeyLabel')} 
                placeholder={t('launcher.apiKeyPlaceholder')} 
                value={accessKey}
                onChange={(e) => handleApiKeyChange(e.target.value)}
                type="password"
                className="mb-2"
                endContent={
                  showClearButton && (
                    <Button
                      isIconOnly
                      size="sm"
                      variant="light"
                      onClick={handleClearApiKey}
                      className="text-danger hover:bg-danger-50"
                    >
                      <FaTrashAlt />
                    </Button>
                  )
                }
              />
              {showClearButton && (
                <Chip size="sm" color="success" variant="flat" className="mt-2">
                  ✓ API密钥已保存，将自动加载
                </Chip>
              )}
            </div>
          </CardBody>
        </Card>

        {/* 功能选择卡片 */}
        <div className="flex flex-wrap gap-6">
          
          {/* 快速开始 */}
          <Card className={`flex-1 min-w-[350px] shadow-xl transition-all duration-300 ${
            activeTab === 'quick' ? 'ring-2 ring-blue-500 shadow-2xl' : 'hover:shadow-2xl'
          }`}>
            <CardHeader 
              className="bg-gradient-to-r from-green-50 to-blue-50 cursor-pointer"
              onClick={() => setActiveTab('quick')}
            >
              <div className="flex items-center gap-3">
                <FaRocket className="text-2xl text-green-600" />
                <span className="text-xl font-bold text-gray-800">快速体验</span>
                <Chip size="sm" color="primary" variant="flat">推荐</Chip>
              </div>
            </CardHeader>
            {activeTab === 'quick' && (
              <CardBody>
                <p className="text-gray-600 mb-4">选择预设的故事示例，快速体验AI可视化写作功能</p>
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    isDisabled={accessKey.length === 0}
                    onClick={() => startExample(textAlice, dataTextAlice)}
                    className="bg-gradient-to-r from-pink-500 to-rose-500 text-white"
                    startContent={<span>📚</span>}
                  >
                    爱丽丝梦游仙境
                  </Button>
                  
                  <Button
                    isDisabled={accessKey.length === 0}
                    onClick={() => startExample(textB, dataTextB)}
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
                    startContent={<span>🛷</span>}
                  >
                    雪橇冒险
                  </Button>

                  <Button
                    isDisabled={accessKey.length === 0}
                    onClick={() => startExample(textD, dataTextD)}
                    className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white"
                    startContent={<span>🌊</span>}
                  >
                    分离的浪花
                  </Button>

                  <Button
                    isDisabled={accessKey.length === 0}
                    onClick={() => startExample("", null)}
                    className="bg-gradient-to-r from-gray-500 to-slate-600 text-white"
                    startContent={<span>📝</span>}
                  >
                    空白页面
                  </Button>
                </div>
              </CardBody>
            )}
          </Card>

          {/* 自定义创作 */}
          <Card className={`flex-1 min-w-[350px] shadow-xl transition-all duration-300 ${
            activeTab === 'custom' ? 'ring-2 ring-purple-500 shadow-2xl' : 'hover:shadow-2xl'
          }`}>
            <CardHeader 
              className="bg-gradient-to-r from-purple-50 to-pink-50 cursor-pointer"
              onClick={() => setActiveTab('custom')}
            >
              <div className="flex items-center gap-3">
                <MdCreate className="text-2xl text-purple-600" />
                <span className="text-xl font-bold text-gray-800">自定义创作</span>
                <Chip size="sm" color="secondary" variant="flat">创意</Chip>
              </div>
            </CardHeader>
            {activeTab === 'custom' && (
              <CardBody>
                <p className="text-gray-600 mb-4">输入您自己的故事文本，让AI为您创建可视化表示</p>
                <Textarea
                  placeholder="在这里输入您的故事...\n\n例如：小明走在公园里，看到了一只小狗。小狗跑向了湖边，小明跟着它一起到了湖边。他们在湖边玩耍，度过了愉快的下午。"
                  value={userText}
                  onChange={(e) => setUserText(e.target.value)}
                  minRows={6}
                  maxRows={10}
                  className="mb-4"
                  variant="faded"
                />
                <div className="flex gap-2">
                  <Button 
                    isDisabled={accessKey.length === 0 || !userText.trim()}
                    onClick={handleCustomTextStart}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white flex-1"
                    startContent={<FaMagic />}
                  >
                    开始AI可视化创作
                  </Button>
                  <Button 
                    variant="light" 
                    onClick={() => setUserText('')}
                    isDisabled={!userText.trim()}
                  >
                    清空
                  </Button>
                </div>
                {userText.trim() && (
                  <Chip size="sm" color="warning" variant="flat" className="mt-2">
                    {userText.length} 字符
                  </Chip>
                )}
              </CardBody>
            )}
          </Card>
        </div>

        {/* 研究模式（可折叠） */}
        <Card className="shadow-xl">
          <CardHeader 
            className="bg-gradient-to-r from-orange-50 to-yellow-50 cursor-pointer"
            onClick={() => setActiveTab(activeTab === 'study' ? 'quick' : 'study')}
          >
            <div className="flex items-center gap-3">
              <MdLightbulb className="text-2xl text-orange-600" />
              <span className="text-xl font-bold text-gray-800">研究模式</span>
              <Chip size="sm" color="warning" variant="flat">实验性</Chip>
            </div>
          </CardHeader>
          {activeTab === 'study' && (
            <CardBody>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-bold text-gray-800 mb-3">📖 研究 1 - 阅读模式</h4>
                  <div className="flex gap-3 mb-4">
                    <Select 
                      isDisabled={accessKey.length === 0}
                      variant="faded" 
                      label={t('launcher.participantId')} 
                      className="max-w-xs" 
                      onChange={(e) => setPid(parseInt(e.target.value))}
                    >
                      {
                        Array.from({length: 12}, (_, i) => i).map((i) => 
                          <SelectItem key={i} value={i+1} textValue={"P" + (i+1)}>P{i+1}</SelectItem>
                        )
                      }
                    </Select>
                    <Button
                      isDisabled={accessKey.length === 0 || pid === -1}
                      onClick={() => {
                        resetModel();
                        resetStudyModel();
                        window.location.hash = '/study' + '?pid=' + (pid+1) + `&k=${btoa(accessKey)}` + '&studyType=READING';
                      }}
                      startContent={<FaEye />}
                    >
                      开始阅读研究
                    </Button>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-bold text-gray-800 mb-3">✍️ 研究 2 - 写作模式</h4>
                  <div className="flex gap-3 mb-4">
                    <Select 
                      isDisabled={accessKey.length === 0}
                      variant="faded" 
                      label={t('launcher.participantId')} 
                      className="max-w-xs" 
                      onChange={(e) => setPid(parseInt(e.target.value))}
                    >
                      {
                        Array.from({length: 12}, (_, i) => i).map((i) => 
                          <SelectItem key={i} value={i+1} textValue={"P" + (i+1)}>P{i+1}</SelectItem>
                        )
                      }
                    </Select>
                    <Button
                      isDisabled={accessKey.length === 0 || pid === -1}
                      onClick={() => {
                        resetModel();
                        resetStudyModel();
                        window.location.hash = '/study' + '?pid=' + (pid+1) + `&k=${btoa(accessKey)}` + '&studyType=WRITING';
                      }}
                      startContent={<MdCreate />}
                    >
                      开始写作研究
                    </Button>
                  </div>
                </div>
              </div>
            </CardBody>
          )}
        </Card>

        {/* 功能介绍 */}
        <Card className="shadow-xl">
          <CardBody>
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">💡 AI可视化写作能为您做什么？</h3>
              <div className="grid md:grid-cols-3 gap-6 text-left">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-bold text-blue-800 mb-2">🎭 智能角色提取</h4>
                  <p className="text-gray-600">AI自动识别故事中的角色，为每个角色分配表情符号和属性</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-bold text-green-800 mb-2">🗺️ 场景位置分析</h4>
                  <p className="text-gray-600">智能提取故事中的地点和场景，构建空间关系图</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-bold text-purple-800 mb-2">⚡ 动作时间线</h4>
                  <p className="text-gray-600">将故事情节转化为可视化时间线，支持拖拽重新排序</p>
                </div>
              </div>
              <div className="mt-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
                <p className="text-gray-700">
                  <strong>🔮 最神奇的是：</strong> 您可以通过拖拽角色、连接关系、重排时间线等可视化操作，
                  AI会根据您的操作自动重写故事文本！
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* 底部信息 */}
      <div style={{ 
        marginTop: '40px', 
        textAlign: 'center', 
        color: 'rgba(255,255,255,0.8)', 
        fontSize: '14px' 
      }}>
        <p>由硅基流动AI驱动 • 支持Qwen2.5等先进大语言模型</p>
      </div>
    </div>
  );
}