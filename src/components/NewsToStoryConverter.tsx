import React from 'react';
import { useState, useEffect } from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Textarea,
  Select,
  SelectItem,
  Chip,
  Progress,
  Divider,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
  Tabs,
  Tab,
  Accordion,
  AccordionItem,
  Switch,
  Badge,
  Slider,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from '@nextui-org/react';
import { 
  MdNewspaper, 
  MdAutoAwesome, 
  MdCreate, 
  MdSearch,
  MdHistory,
  MdTrendingUp,
  MdLightbulb,
  MdSettings,
  MdEdit,
  MdWarning,
  MdCheckCircle,
  MdRefresh,
  MdTune,
  MdArrowDropDown,
  MdFlashOn,
  MdLock
} from 'react-icons/md';
import { FaRocket, FaMagic, FaEye, FaUserEdit } from 'react-icons/fa';
import { newsToStoryService, NewsToStoryRequest, NewsToStoryResponse, SearchResult } from '../services/NewsToStoryService';
import { useModelStore } from '../model/Model';
import { extractedEntitiesToNodeEntities } from "../model/prompts/textExtractors/EntitiesExtractor";
import { extractedLocationsToNodeLocations } from "../model/prompts/textExtractors/LocationsExtractor";
import { extractedActionsToEdgeActions } from "../model/prompts/textExtractors/SentenceActionsExtractor";
import { VisualRefresher } from "../model/prompts/textExtractors/VisualRefresher";
import { useStudyStore } from "../study/StudyModel";
import VisualRefresherDebug from "../debug/VisualRefresherDebug";
import SmartVisualizationDebugger from "../debug/SmartVisualizationDebugger";
import PageStateCapture from "../debug/PageStateCapture";
import VisualizationStateAnalyzer from "../debug/VisualizationStateAnalyzer";
import ApiKeyStorage from '../utils/ApiKeyStorage';
import { apiKeySyncManager } from '../utils/ApiKeySyncManager';

interface NewsToStoryProps {
  apiKey: string;
  className?: string;
}

export const NewsToStoryConverter: React.FC<NewsToStoryProps> = ({ apiKey, className = '' }) => {
  const [newsInput, setNewsInput] = useState('极端女权被视为一种渗透手法，并关注其在中国的影响及应对。我会根据目前可得的可靠信息，帮你分析这方面的主要情况、趋势和治理思路。\n\n🎯 极端女权渗透的主要表现与案例\n互联网的激化与标签暴力：中国的互联网上，特别是社交媒体平台，出现了一些被指称为"极端女权"或"女拳"的言论。这些言论常以煽动两性对立、贬低男性、鼓励压榨男性财产为特征。它们往往将复杂的性别议题简化为"压迫-受害"的二元对立，滥用"厌女"、"男性凝视"等学术概念作为攻击普通个体的标签，导致网络空间中的"标签战争"和"赛博猎巫"。\n\n典型案例：武汉大学杨景媛诬告案：这一事件被认为是滥用"性别议题"破坏社会信任的案例。男方肖同学最终被法院判定无罪，但其学业、家庭均遭受了毁灭性打击。事后，诬告者杨景媛并未表现出悔意，其支持者的某些言论也引发了公众对于"极端女权"可能异化为一种网络暴力工具的担忧。\n\n高校意识形态交锋与符号化传播：2025年8月，包括复旦大学、华中科技大学在内的多所高校官方微博曾集中推送法国女性主义思想家西蒙娜·德·波伏娃的相关内容。波伏娃及其著作《第二性》的思想被简单标签化，其复杂的历史背景被选择性重构（如被贴上"纳粹合作者"等标签），使得学术讨论异化为意识形态的博弈场。这表明高校在新媒体管理上可能存在漏洞，易被利用进行符号化的政治传播。\n\n国际场合的认知塑造与话语争夺：2023年美国财长耶伦访华期间，与多位中国女性经济界人士的私人聚餐，在中文互联网上引发了争议。部分网民批评参与饭局的女性是"美国官方认证的反贼"。尽管耶伦表示此举是希望友好推动中美经贸联结，但这一事件也被一些声音解读为是西方试图通过特定议题塑造认知、培育亲美势力的一个缩影。\n\n对他国应对措施的关注：俄罗斯的一些做法也受到关注，例如其立法将国内的女权反战组织列为"不受欢迎组织"并予以惩戒，以及此前被批评的"扇耳光法案"（规定部分家暴行为不再被视为违法行为）。这些虽然是他国内政，但也被一些讨论用作观察不同国家如何应对某些激进社会思潮的案例。\n\n🔍 渗透的手法与理论基础\n极端女权主义在中国的渗透，其背后可见一些模式化的手法：\n\n理论工具化：将女性主义学术概念（如"父权制"、"交叉性"）从原本的分析框架中剥离并简化，降维成便于网络传播的口号和标签（例如"所有男性都是潜在的加害者"），用于进行道德审判和党同伐异，而非促进理性对话。\n\n情感动员流量化：互联网算法偏好争议性和情绪化内容，这使得愤怒和对立容易获得流量和关注。一些极端言论利用这一点，通过煽动情绪（主要是对立和愤怒）来吸引追随者，形成信息茧房，不断强化其偏激观点。\n\n文化解构与身份政治：通过解构本土传统文化和价值观（如家庭观念、性别角色），宣扬一种脱离具体国情的"个体绝对自由"，试图削弱社会共同体的凝聚力。同时，强调"身份政治"，将个体遭遇普遍化为群体压迫，忽视社会经济等结构性因素，容易引发社会群体的分裂。\n\n借助国际话语与势力联动：一些观点认为，某些势力的全球认知战战略会利用包括性别议题在内的社会议题作为楔子，嵌入其地缘政治博弈，挑拨社会内部矛盾，煽动对立，以期在其他国家制造混乱、削弱其发展稳定性。\n\n📈 当前趋势与潜在风险\n社会信任度遭受侵蚀：极端对立的言论最大的危害在于撕裂社会共识，破坏两性之间的基本信任。中提到了一个令人担忧的现象：在个别涉及救援女性的事件中，部分男性因害怕被诬告而犹豫施救。这种信任的破裂若持续下去，将对社会基础造成长远伤害。\n\n真正性别平等事业被污名化：极端言论和行为（如诬告）使公众对女性主义的观感趋于负面，可能让那些致力于推动真正性别平等、解决实际问题的理性声音被淹没，污名化整个女性主义议题。\n\n青年群体价值观面临冲击：高校学生思维活跃但也可能缺乏足够的判断力。简化的标签和激进的言论可能对一些青年产生吸引力，使其忽视了对复杂社会问题的深入思考，不利于其形成全面、理性的价值观。\n\n提供外部势力干预口实：性别等社会议题可能被利用作为干涉他国内政、进行舆论攻击的借口，将其与人权、民主等捆绑，施加舆论压力甚至制裁，损害国家的国际形象和利益。\n\n🛡️ 应对与治理的可行方向\n应对相关挑战，需要多管齐下，精准施策：\n\n法律与监管层面：\n\n依法打击违法犯罪行为：坚决依法惩治网络暴力、诬告陷害、人身攻击等违法行为，无论其打着何种旗号。维护法律的严肃性和公正性，保护每一位公民的合法权益不受侵犯。中案例的处理应符合法律程序和社会公正的期待。\n\n加强网络空间治理：完善互联网信息内容管理的法律法规，压实平台主体责任，督促其优化算法推荐机制，减少两性对立等煽动性内容的传播，营造清朗的网络空间。\n\n教育与意识形态层面：\n\n巩固主流价值观，提升媒介素养：在学校和社会教育中，加强社会主义核心价值观的培育，引导公众，特别是青年群体，理性、客观地看待性别等社会议题，提高对极端言论和认知渗透的识别与抵制能力。\n\n鼓励建设性对话，解构极端话语：支持基于事实和理性的公共讨论，解构那些被简化和滥用的学术标签，推动构建积极、健康、平等的性别文化，用更具建设性的议题取代单纯的对立和批判。\n\n国际层面：\n\n揭示批判"思想殖民"，掌握话语权：积极揭露和批判某些势力通过输出特定意识形态、实施"思想殖民"和"认知战" 的行为及其危害。主动设置议题，讲好中国故事，分享中国在促进性别平等、保障妇女权益方面的经验和成就。\n\n区分正当交流与渗透破坏：在扩大对外开放和交流中，区分正常的国际人文交流与恶意的意识形态渗透。对于前者要继续鼓励，对于后者则需保持警觉并妥善应对。\n\n💎 总结\n极端女权主义作为西方精神殖民的一种表现形式，其渗透确实带来了一系列挑战，包括激化社会矛盾、撕裂两性信任、污名化平等事业等。\n\n然而，也要看到，中国社会对此已有所警觉，并正在从法律、教育、国际话语权建设等多个层面寻求应对之道。最终的治理方案需要在坚决抵制极端思潮与有效保障合法权益之间取得平衡，其核心在于维护社会的和谐稳定，防止任何形式的精神殖民和认知操控，并引导社会舆论回归理性与建设性。');
  const [storyType, setStoryType] = useState<'realistic' | 'creative' | 'analytical' | 'social'>('realistic');
  const [isConverting, setIsConverting] = useState(false);
  const [conversionResult, setConversionResult] = useState<NewsToStoryResponse | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [conversionError, setConversionError] = useState<string>('');
  
  // API密钥状态管理
  const [currentApiKey, setCurrentApiKey] = useState(apiKey);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);
  
  // 检测API密钥状态
  useEffect(() => {
    const checkApiKey = () => {
      let keyToUse = apiKey;
      
      // 如果props中的apiKey为空，尝试从存储中获取
      if (!keyToUse || keyToUse.trim() === '') {
        const savedKey = ApiKeyStorage.getApiKey();
        if (savedKey && ApiKeyStorage.validateApiKey(savedKey)) {
          keyToUse = savedKey;
          console.log('从存储中恢复API密钥');
          
          // 触发全局同步
          apiKeySyncManager.syncAllServices(savedKey);
        }
      }
      
      setCurrentApiKey(keyToUse);
      setApiKeyMissing(!keyToUse || keyToUse.trim() === '');
      
      if (apiKeyMissing && conversionError === '') {
        setConversionError('请先在上方配置API密钥');
      } else if (!apiKeyMissing && conversionError === '请先在上方配置API密钥') {
        setConversionError('');
      }
    };
    
    checkApiKey();
    
    // 监听存储变化（当用户在其他地方输入API密钥时）
    const handleStorageChange = () => {
      checkApiKey();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [apiKey, apiKeyMissing, conversionError]);
  
  // 新增的搜索微调状态
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [focusAreas, setFocusAreas] = useState<string[]>([]);
  const [excludeTopics, setExcludeTopics] = useState<string[]>([]);
  const [timeRange, setTimeRange] = useState('');
  const [sourcePreference, setSourcePreference] = useState<'official' | 'media' | 'analysis' | 'all'>('all');
  const [credibilityThreshold, setCredibilityThreshold] = useState(0.7);
  
  // 结果编辑状态
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editedResult, setEditedResult] = useState<NewsToStoryResponse | null>(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [userFeedback, setUserFeedback] = useState({ tooGeneral: false, tooSpecific: false, wrongDirection: false });
  
  // 智能刷新状态
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [textChangeDetected, setTextChangeDetected] = useState(false);
  const [originalStoryText, setOriginalStoryText] = useState('');
  const [showRefreshSuggestion, setShowRefreshSuggestion] = useState(false);
  const [refreshProgress, setRefreshProgress] = useState(0);
  
  const resetModel = useModelStore((state) => state.reset);
  const resetStudyModel = useStudyStore((state) => state.reset);

  // 示例时事关键词
  const exampleKeywords = [
    "人工智能发展趋势 技术革新",
    "气候变化 环保政策 绿色发展",
    "经济增长 市场波动 投资机会",
    "国际关系 外交政策 合作发展"
  ];

  const storyTypeOptions = [
    { key: 'realistic', label: '现实主义', description: '忠实于事实，客观叙述' },
    { key: 'creative', label: '创意演绎', description: '增加戏剧性，适度虚构' },
    { key: 'analytical', label: '分析导向', description: '注重逻辑分析和预测' },
    { key: 'social', label: '社会分析', description: '抽象概念原子化分析' }
  ];

  const handleConvertToStory = async () => {
    if (!newsInput.trim()) {
      setConversionError('请输入时事关键语句');
      return;
    }

    if (!currentApiKey) {
      setConversionError('请先在上方配置API密钥');
      return;
    }

    setIsConverting(true);
    setConversionError('');
    
    // 测试模式：使用简单的测试文本
    if (newsInput.toLowerCase().includes('测试') || newsInput.toLowerCase().includes('test')) {
      console.log('检测到测试模式，使用简单测试文本...');
      
      const testResult: NewsToStoryResponse = {
        storyFramework: '张三是一名企业家，他在北京开设了一家公司。李四作为竞争对手，也在同一个市场运营。两人的竞争非常激烈，张三决定采取新的策略。他与王五合作，共同开发新产品。最终，张三的公司在上海也开设了分支机构。',
        characters: ['张三', '李四', '王五'],
        locations: ['北京', '上海'],
        timeline: ['公司成立', '竞争开始', '合作达成', '分支开设'],
        mainEvents: ['开设公司', '竞争激烈', '合作开发', '扩展业务'],
        originalNews: newsInput,
        sources: ['测试数据'],
        searchResults: [],
        confidenceScore: 0.9,
        potentialIssues: [],
        editableFields: {
          storyFramework: true,
          characters: true,
          locations: true,
          timeline: true,
          mainEvents: true
        }
      };
      
      setConversionResult(testResult);
      setEditedResult({ ...testResult });
      setOriginalStoryText(testResult.storyFramework);
      setTextChangeDetected(false);
      setShowRefreshSuggestion(false);
      setShowPreview(true);
      setIsConverting(false);
      console.log('测试数据生成完成:', testResult);
      return;
    }
    
    try {
      // 更新服务的API密钥
      newsToStoryService.updateApiKey(currentApiKey);
      
      const request: NewsToStoryRequest = {
        newsKeywords: newsInput.trim(),
        language: 'zh',
        storyType: storyType,
        // 添加搜索微调参数
        searchGuidance: {
          focusAreas,
          excludeTopics,
          timeRange,
          sourcePreference,
          credibilityThreshold
        }
      };
      
      console.log('开始时事故事化转换...', request);
      
      let result: NewsToStoryResponse;
      
      // 根据故事类型选择不同的分析方法
      if (storyType === 'social') {
        console.log('使用社会时事分析模式...');
        result = await newsToStoryService.convertSocialNewsToStory(request);
      } else {
        console.log('使用传统时事故事化模式...');
        result = await newsToStoryService.convertNewsToStory(request);
      }
      
      setConversionResult(result);
      setEditedResult({ ...result }); // 初始化编辑结果
      setOriginalStoryText(result.storyFramework); // 保存原始文本
      setTextChangeDetected(false);
      setShowRefreshSuggestion(false);
      setShowPreview(true);
      console.log('转换成功:', result);
      
    } catch (error) {
      console.error('转换失败:', error);
      setConversionError(error instanceof Error ? error.message : '转换失败');
    } finally {
      setIsConverting(false);
    }
  };

  const handleStartVisualWriting = () => {
    if (!editedResult) return;
    
    try {
      // 确保 API 密钥正确传递并更新全局 openai 实例
      const apiKeyToUse = currentApiKey || apiKey;
      console.log('准备启动可视化，使用 API 密钥长度:', apiKeyToUse ? apiKeyToUse.length : 0);
      
      if (apiKeyToUse) {
        // 更新全局 openai 实例的 API 密钥
        useModelStore.getState().setOpenAIKey(apiKeyToUse);
        console.log('✅ 已更新全局openai实例的API密钥');
      } else {
        console.error('⚠️ API密钥丢失，可能影响可视化功能');
      }
      
      // 重置模型状态
      resetModel();
      resetStudyModel();

      // 设置故事文本
      const storyText = editedResult.storyFramework;
      useModelStore.getState().setTextState([{ children: [{text: storyText }] }], true, false);
      useModelStore.getState().setIsStale(false);
      
      // 简化的初始化方法 - 回退到原来工作的版本
      console.log('初始化可视化系统，文本长度:', storyText.length);
      
      // 提取并设置实体信息
      if (editedResult.characters && editedResult.characters.length > 0) {
        const entityNodes = editedResult.characters.map((char, index) => ({
          id: `entity_${index}`,
          position: { x: 100 + index * 200, y: 100 },
          data: {
            name: char,
            emoji: ['👤', '🧑', '👩', '🧓', '👨'][index % 5],
            properties: [
              { name: 'importance', value: 5 },
              { name: 'influence', value: 5 }
            ]
          }
        }));
        useModelStore.getState().setEntityNodes(entityNodes);
        console.log('设置实体节点:', entityNodes.length, '个');
      }

      // 提取并设置地点信息
      if (editedResult.locations && editedResult.locations.length > 0) {
        const locationNodes = editedResult.locations.map((loc, index) => ({
          id: `location_${index}`,
          position: { x: 100 + index * 200, y: 300 },
          data: {
            name: loc,
            emoji: ['🏢', '🌍', '🏛️', '🏙️', '🌆'][index % 5]
          }
        }));
        useModelStore.getState().setLocationNodes(locationNodes);
        console.log('设置地点节点:', locationNodes.length, '个');
      } else {
        // 设置默认地点
        const defaultLocation = [{
          id: 'location_default',
          position: { x: 100, y: 300 },
          data: {
            name: "时事发生地",
            emoji: "🌍"
          }
        }];
        useModelStore.getState().setLocationNodes(defaultLocation);
        console.log('使用默认地点节点');
      }

      // 初始化空的Action边，让VisualRefresher自动提取
      useModelStore.getState().setActionEdges([]);
      
      // 强制重置VisualRefresher，确保它从头开始工作
      const refresher = VisualRefresher.getInstance();
      refresher.reset();
      // 不设置previousText，确保它会重新分析
      refresher.previousText = '';
      
      console.log('强制触发VisualRefresher全新分析...');
      
      // 延迟触发，确保初始化完成
      setTimeout(async () => {
        console.log('🎯 启动智能可视化系统...');
        
        // 首先尝试标准的VisualRefresher流程
        refresher.refreshFromText(
          storyText,
          () => {
            // 更新回调
            const currentActions = useModelStore.getState().actionEdges;
            console.log('Action提取进度:', currentActions.length, '个');
          },
          async () => {
            // 完成回调
            const finalActions = useModelStore.getState().actionEdges;
            console.log('✅ Action提取完成，总共:', finalActions.length, '个');
            
            if (finalActions.length === 0) {
              console.warn('⚠️ 未提取到任何Actions，启动智能修复...');
              
              // 启动智能诊断和修复
              try {
                const smartDebugger = SmartVisualizationDebugger.getInstance();
                const success = await smartDebugger.quickFixEmptyModules();
                
                if (success) {
                  console.log('🎉 智能修复成功！');
                  // 让用户知道修复已完成
                  const pageCapture = PageStateCapture.getInstance();
                  pageCapture.generateQuickDiagnosis();
                } else {
                  console.log('⚠️ 自动修复未完全成功，生成诊断报告...');
                  // 生成详细的诊断报告
                  const analyzer = VisualizationStateAnalyzer.getInstance();
                  analyzer.printDiagnosticReport();
                  
                  // 模拟AI查看页面
                  const pageCapture = PageStateCapture.getInstance();
                  pageCapture.aiLookAtPage();
                }
              } catch (error) {
                console.error('❌ 智能修复过程中出错:', error);
                
                // 即使修复失败，也提供诊断信息
                const pageCapture = PageStateCapture.getInstance();
                pageCapture.aiLookAtPage();
              }
            } else {
              finalActions.forEach((action, i) => {
                console.log(`Action ${i+1}: ${action.source} -> ${action.target}`);
              });
              
              // 即使成功也生成状态报告，确保一切正常
              const pageCapture = PageStateCapture.getInstance();
              pageCapture.generateQuickDiagnosis();
            }
          }
        );
      }, 500);
      
      setShowPreview(false);
      
      if (apiKeyToUse) {
        window.location.hash = '/free-form' + `?k=${btoa(apiKeyToUse)}`;
      } else {
        window.location.hash = '/free-form';
      }
      
    } catch (error) {
      console.error('启动可视化写作失败:', error);
      setConversionError('启动可视化写作失败，请重试');
    }
  };

  // 文本变化检测
  const handleTextChange = (newText: string) => {
    if (!editedResult || !originalStoryText) return;
    
    // 更新编辑结果
    const updatedResult = {
      ...editedResult,
      storyFramework: newText
    };
    setEditedResult(updatedResult);
    
    // 检测文本变化
    const changes = newsToStoryService.detectTextChanges(originalStoryText, newText);
    
    if (changes.hasSignificantChanges && !textChangeDetected) {
      setTextChangeDetected(true);
      setShowRefreshSuggestion(changes.suggestRefresh);
      console.log('检测到文本重大变化:', changes);
    }
  };

  // 智能刷新处理（临时禁用版）
  const handleIntelligentRefresh = async (options: {
    skipSimplification?: boolean;
    preserveLength?: boolean;
    forceFullAnalysis?: boolean;
  } = {}) => {
    // 临时禁用智能刷新，直接使用当前结果
    console.log('⚠️ 智能刷新已临时禁用，使用当前结果');
    
    // 只更新文本内容，不做其他处理
    if (editedResult) {
      const updatedResult = {
        ...editedResult,
        userRefreshed: true,
        lastRefreshTime: new Date().toISOString()
      };
      
      setEditedResult(updatedResult);
      setConversionResult(updatedResult);
      setTextChangeDetected(false);
      setShowRefreshSuggestion(false);
      
      console.log('✅ 结果已更新（无刷新处理）');
    }
  };
  
  // 快速刷新（跳过简化）
  const handleQuickRefresh = () => {
    handleIntelligentRefresh({
      skipSimplification: true,
      preserveLength: true,
      forceFullAnalysis: true
    });
  };
  
  // 标准刷新（适度简化）
  const handleStandardRefresh = () => {
    handleIntelligentRefresh({
      skipSimplification: false,
      preserveLength: false,
      forceFullAnalysis: false
    });
  };

  // 忽略文本变化
  const handleIgnoreChanges = () => {
    setTextChangeDetected(false);
    setShowRefreshSuggestion(false);
    setOriginalStoryText(editedResult?.storyFramework || '');
  };

  // 添加焦点区域
  const addFocusArea = (area: string) => {
    if (area.trim() && !focusAreas.includes(area.trim())) {
      setFocusAreas([...focusAreas, area.trim()]);
    }
  };

  // 添加排除主题
  const addExcludeTopic = (topic: string) => {
    if (topic.trim() && !excludeTopics.includes(topic.trim())) {
      setExcludeTopics([...excludeTopics, topic.trim()]);
    }
  };

  // 反馈处理
  const handleImproveSearch = async () => {
    if (!conversionResult) return;
    
    setShowFeedbackModal(false);
    setIsConverting(true);
    
    try {
      const adjustedRequest = newsToStoryService.adjustSearchStrategy({
        newsKeywords: newsInput,
        language: 'zh',
        storyType,
        searchGuidance: { focusAreas, excludeTopics, timeRange, sourcePreference, credibilityThreshold }
      }, userFeedback);
      
      const improvedResult = await newsToStoryService.convertNewsToStory(adjustedRequest);
      setConversionResult(improvedResult);
      setEditedResult({ ...improvedResult });
      
    } catch (error) {
      setConversionError('改进搜索失败，请重试');
    } finally {
      setIsConverting(false);
    }
  };

  const handleUseExample = (example: string) => {
    setNewsInput(example);
  };

  return (
    <>
      <Card className={`shadow-xl ${className}`}>
        <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50">
          <div className="flex items-center gap-3">
            <MdNewspaper className="text-2xl text-orange-600" />
            <span className="text-xl font-bold text-gray-800">时事故事化</span>
            <Chip size="sm" color="success" variant="flat">智能转换</Chip>
          </div>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-gray-600">
            输入近期时事关键语句，AI将为您搜索相关信息并转换为故事框架，然后可以进入可视化写作系统进行创作。
          </p>

          {/* 示例关键词 */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">💡 示例关键词（点击使用）：</h4>
            <div className="flex flex-wrap gap-2">
              {exampleKeywords.map((example, index) => (
                <Chip
                  key={index}
                  size="sm"
                  variant="flat"
                  color="primary"
                  className="cursor-pointer hover:bg-primary-100"
                  onClick={() => handleUseExample(example)}
                >
                  {example}
                </Chip>
              ))}
            </div>
          </div>

          <Divider />

          {/* 输入区域 */}
          <div className="space-y-3">
            <Textarea
              label="时事关键语句"
              placeholder="例如：人工智能发展、气候变化政策、经济市场动向、国际关系变化等..."
              value={newsInput}
              onChange={(e) => setNewsInput(e.target.value)}
              minRows={3}
              maxRows={6}
              classNames={{
                input: "text-base",
                inputWrapper: "border-2 border-gray-200 hover:border-primary-300"
              }}
            />
            
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span>字符数: {newsInput.length}</span>
              <span>•</span>
              <span>建议 10-100 字</span>
            </div>
          </div>

          {/* 高级搜索设置 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-700">🎯 高级搜索设置</h4>
              <Switch 
                size="sm" 
                isSelected={showAdvanced} 
                onValueChange={setShowAdvanced}
                startContent={<MdTune />}
              >
                微调搜索
              </Switch>
            </div>
            
            {showAdvanced && (
              <Card className="p-4 bg-gray-50">
                <div className="space-y-4">
                  {/* 焦点关注领域 */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-600">重点关注领域</label>
                    <div className="flex flex-wrap gap-1">
                      {focusAreas.map((area, index) => (
                        <Chip
                          key={index}
                          size="sm"
                          onClose={() => setFocusAreas(focusAreas.filter((_, i) => i !== index))}
                          variant="flat"
                          color="primary"
                        >
                          {area}
                        </Chip>
                      ))}
                    </div>
                    <Input
                      size="sm"
                      placeholder="输入关注领域后回车添加..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          addFocusArea(e.currentTarget.value);
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                  </div>
                  
                  {/* 排除主题 */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-600">排除主题</label>
                    <div className="flex flex-wrap gap-1">
                      {excludeTopics.map((topic, index) => (
                        <Chip
                          key={index}
                          size="sm"
                          onClose={() => setExcludeTopics(excludeTopics.filter((_, i) => i !== index))}
                          variant="flat"
                          color="danger"
                        >
                          {topic}
                        </Chip>
                      ))}
                    </div>
                    <Input
                      size="sm"
                      placeholder="输入要排除的主题后回车添加..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          addExcludeTopic(e.currentTarget.value);
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {/* 时间范围 */}
                    <Input
                      size="sm"
                      label="时间范围"
                      placeholder="如: 近一周, 2024年"
                      value={timeRange}
                      onChange={(e) => setTimeRange(e.target.value)}
                    />
                    
                    {/* 信息源偏好 */}
                    <Select
                      size="sm"
                      label="信息源偏好"
                      selectedKeys={[sourcePreference]}
                      onChange={(e) => setSourcePreference(e.target.value as any)}
                    >
                      <SelectItem key="all" value="all">全部来源</SelectItem>
                      <SelectItem key="official" value="official">官方渠道</SelectItem>
                      <SelectItem key="media" value="media">新闻媒体</SelectItem>
                      <SelectItem key="analysis" value="analysis">专家分析</SelectItem>
                    </Select>
                  </div>
                  
                  {/* 可信度阈值 */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-600">
                      可信度阈值: {Math.round(credibilityThreshold * 100)}%
                    </label>
                    <Slider
                      size="sm"
                      step={0.1}
                      minValue={0.5}
                      maxValue={1.0}
                      value={credibilityThreshold}
                      onChange={(value) => setCredibilityThreshold(Array.isArray(value) ? value[0] : value)}
                      className="max-w-full"
                    />
                  </div>
                </div>
              </Card>
            )}
          </div>
          <Select
            label="故事风格"
            selectedKeys={[storyType]}
            onChange={(e) => setStoryType(e.target.value as any)}
            className="max-w-xs"
          >
            {storyTypeOptions.map((option) => (
              <SelectItem key={option.key} value={option.key} textValue={option.label}>
                <div>
                  <div className="font-medium">{option.label}</div>
                  <div className="text-xs text-gray-500">{option.description}</div>
                </div>
              </SelectItem>
            ))}
          </Select>

          {/* 转换按钮 */}
          <Button
            onClick={handleConvertToStory}
            isLoading={isConverting}
            isDisabled={!newsInput.trim() || !currentApiKey || isConverting}
            className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white font-medium"
            size="lg"
            startContent={!isConverting && <FaMagic />}
          >
            {isConverting ? '正在转换故事框架...' : '🔮 转换为故事框架'}
          </Button>
          
          {/* API密钥缺失提示 */}
          {apiKeyMissing && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2">
                <MdWarning className="text-yellow-600" />
                <span className="text-sm font-medium text-yellow-800">
                  请先在上方“AI 服务配置”中输入您的API密钥
                </span>
              </div>
              <div className="mt-2 text-xs text-gray-600">
                💡 提示：您可以使用硅基流动的API密钥，或者其他兼容OpenAI格式的API服务
              </div>
            </div>
          )}
          
          {/* 结果反馈和改进按钮 */}
          {conversionResult && !isConverting && (
            <div className="flex gap-2">
              <Button
                variant="flat"
                color="warning"
                size="sm"
                onClick={() => setShowFeedbackModal(true)}
                startContent={<MdWarning />}
              >
                结果不理想？改进搜索
              </Button>
              <Button
                variant="flat"
                color="primary"
                size="sm"
                onClick={() => setShowPreview(true)}
                startContent={<FaEye />}
              >
                查看详细结果
              </Button>
            </div>
          )}

          {/* 转换进度 */}
          {isConverting && (
            <div className="space-y-2">
              <Progress value={100} color="warning" className="w-full" />
              <p className="text-sm text-center text-gray-600">
                AI正在分析时事信息并生成故事框架...
              </p>
            </div>
          )}

          {/* 错误信息 */}
          {conversionError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">❌ {conversionError}</p>
            </div>
          )}

          {/* 成功提示 */}
          {conversionResult && !showPreview && (
            <div className="space-y-2">
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-green-700">✅ 故事框架生成成功！</p>
                  <Button
                    size="sm"
                    variant="flat"
                    color="primary"
                    onClick={() => setShowPreview(true)}
                    startContent={<FaEye />}
                  >
                    查看预览
                  </Button>
                </div>
              </div>
              
              {/* 快速刷新提示 */}
              <div className="text-xs text-gray-500 text-center">
                💡 提示：如果您手动修改了故事内容，可使用“智能刷新”自动更新相关参数
              </div>
            </div>
          )}
        </CardBody>
      </Card>

      {/* 预览模态框 */}
      <Modal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        size="3xl"
        scrollBehavior="inside"
      >
        <ModalContent>
          <ModalHeader className="flex items-center gap-2">
            <FaEye className="text-primary" />
            故事框架预览
            {editedResult && (
              <Badge 
                content={Math.round(editedResult.confidenceScore * 100) + '%'}
                color={editedResult.confidenceScore > 0.8 ? 'success' : editedResult.confidenceScore > 0.6 ? 'warning' : 'danger'}
              >
                <Chip size="sm" variant="flat">可信度</Chip>
              </Badge>
            )}
            
            {/* 智能刷新按钮和状态 */}
            <div className="ml-auto flex items-center gap-2">
              {textChangeDetected && showRefreshSuggestion && (
                <Badge color="warning" content="!">
                  <Button
                    size="sm"
                    color="warning"
                    variant="flat"
                    onClick={handleQuickRefresh}
                    isLoading={isRefreshing}
                    startContent={!isRefreshing && <MdRefresh />}
                  >
                    {isRefreshing ? '刷新中...' : '快速刷新'}
                  </Button>
                </Badge>
              )}
              
              {/* 多种刷新选项 */}
              {!textChangeDetected && (
                <Dropdown>
                  <DropdownTrigger>
                    <Button
                      size="sm"
                      variant="light"
                      isLoading={isRefreshing}
                      startContent={!isRefreshing && <MdRefresh />}
                      endContent={<MdArrowDropDown />}
                    >
                      {isRefreshing ? '刷新中...' : '刷新内容'}
                    </Button>
                  </DropdownTrigger>
                  <DropdownMenu aria-label="刷新选项">
                    <DropdownItem
                      key="quick"
                      description="保持原文本长度，完整分析"
                      startContent={<MdFlashOn className="text-orange-500" />}
                      onClick={handleQuickRefresh}
                    >
                      快速刷新（推荐）
                    </DropdownItem>
                    <DropdownItem
                      key="standard"
                      description="适度简化，平衡速度和质量"
                      startContent={<MdRefresh className="text-blue-500" />}
                      onClick={handleStandardRefresh}
                    >
                      标准刷新
                    </DropdownItem>
                    <DropdownItem
                      key="preserve"
                      description="保持所有文本，无简化"
                      startContent={<MdLock className="text-green-500" />}
                      onClick={() => handleIntelligentRefresh({
                        skipSimplification: true,
                        preserveLength: true,
                        forceFullAnalysis: false
                      })}
                    >
                      保留全文
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              )}
            </div>
          </ModalHeader>
          <ModalBody className="space-y-4">
            {editedResult && (
              <>
                {/* 潜在问题提示 */}
                {editedResult.potentialIssues && editedResult.potentialIssues.length > 0 && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <MdWarning className="text-yellow-600" />
                      <span className="font-medium text-yellow-800">需要注意的问题</span>
                    </div>
                    {editedResult.potentialIssues.map((issue, index) => (
                      <div key={index} className="text-sm text-yellow-700">• {issue}</div>
                    ))}
                  </div>
                )}
                
                  {/* 文本变化提示 */}
                  {textChangeDetected && showRefreshSuggestion && (
                    <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MdWarning className="text-orange-600" />
                          <span className="text-sm font-medium text-orange-800">
                            检测到文本重大变化，建议刷新相关参数
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            color="warning"
                            onClick={() => handleIntelligentRefresh()}
                            isLoading={isRefreshing}
                          >
                            智能刷新
                          </Button>
                          <Button
                            size="sm"
                            variant="light"
                            onClick={handleIgnoreChanges}
                          >
                            忽略
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* 刷新进度 */}
                  {isRefreshing && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <MdAutoAwesome className="text-blue-500 animate-spin" />
                        <span className="text-sm text-blue-600">
                          {refreshProgress < 30 ? '正在简化文本...' :
                           refreshProgress < 70 ? '正在提取参数...' :
                           '正在同步结果...'}
                        </span>
                      </div>
                      <Progress value={refreshProgress} color="primary" className="w-full" />
                    </div>
                  )}
                  
                  {/* 故事主线编辑区域 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                      <MdCreate className="text-primary" />
                      故事主线
                    </h3>
                    <Button
                      size="sm"
                      variant="light"
                      startContent={<MdEdit />}
                      onClick={() => setEditingField('storyFramework')}
                    >
                      编辑
                    </Button>
                  </div>
                  
                  {editingField === 'storyFramework' ? (
                    <div className="space-y-2">
                      <Textarea
                        value={editedResult.storyFramework}
                        onChange={(e) => {
                          handleTextChange(e.target.value);
                        }}
                        minRows={4}
                        placeholder="在此编辑故事主线..."
                      />
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          字数: {editedResult.storyFramework.length} 字
                        </span>
                        <div className="flex gap-2">
                          <Button size="sm" color="primary" onClick={() => setEditingField(null)}>保存</Button>
                          <Button size="sm" variant="light" onClick={() => {
                            const originalText = conversionResult?.storyFramework || '';
                            setEditedResult({...editedResult, storyFramework: originalText});
                            setEditingField(null);
                            handleIgnoreChanges();
                          }}>取消</Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="p-3 bg-blue-50 rounded-lg relative">
                        {textChangeDetected && (
                          <div className="absolute top-2 right-2">
                            <Chip size="sm" color="warning" variant="flat">
                              已修改
                            </Chip>
                          </div>
                        )}
                        <p className="text-gray-700 leading-relaxed pr-16">
                          {editedResult.storyFramework}
                        </p>
                      </div>
                      {textChangeDetected && (
                        <div className="text-xs text-orange-600 flex items-center gap-1">
                          <MdWarning className="text-xs" />
                          文本已修改，建议点击“智能刷新”同步相关参数
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <Divider />

                {/* 关键信息 */}
                <div className="grid md:grid-cols-2 gap-4">
                  {/* 角色 - 可编辑 */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold flex items-center gap-2">
                        <MdAutoAwesome className="text-orange-500" />
                        主要角色 ({editedResult.characters.length})
                      </h4>
                      <Button
                        size="sm"
                        variant="light"
                        startContent={<MdEdit />}
                        onClick={() => setEditingField('characters')}
                      >
                        编辑
                      </Button>
                    </div>
                    
                    {editingField === 'characters' ? (
                      <div className="space-y-2">
                        <Textarea
                          value={editedResult.characters.join('\n')}
                          onChange={(e) => setEditedResult({...editedResult, characters: e.target.value.split('\n').filter(c => c.trim())})}
                          placeholder="每行一个角色"
                          minRows={3}
                        />
                        <div className="flex gap-2">
                          <Button size="sm" color="primary" onClick={() => setEditingField(null)}>保存</Button>
                          <Button size="sm" variant="light" onClick={() => {
                            setEditedResult({...editedResult, characters: [...conversionResult!.characters]});
                            setEditingField(null);
                          }}>取消</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {editedResult.characters.map((character, index) => (
                          <Chip key={index} size="sm" variant="flat" color="warning">
                            👤 {character}
                          </Chip>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 地点 - 可编辑 */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold flex items-center gap-2">
                        <MdTrendingUp className="text-green-500" />
                        关键地点 ({editedResult.locations.length})
                      </h4>
                      <Button
                        size="sm"
                        variant="light"
                        startContent={<MdEdit />}
                        onClick={() => setEditingField('locations')}
                      >
                        编辑
                      </Button>
                    </div>
                    
                    {editingField === 'locations' ? (
                      <div className="space-y-2">
                        <Textarea
                          value={editedResult.locations.join('\n')}
                          onChange={(e) => setEditedResult({...editedResult, locations: e.target.value.split('\n').filter(l => l.trim())})}
                          placeholder="每行一个地点"
                          minRows={3}
                        />
                        <div className="flex gap-2">
                          <Button size="sm" color="primary" onClick={() => setEditingField(null)}>保存</Button>
                          <Button size="sm" variant="light" onClick={() => {
                            setEditedResult({...editedResult, locations: [...conversionResult!.locations]});
                            setEditingField(null);
                          }}>取消</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {editedResult.locations.map((location, index) => (
                          <Chip key={index} size="sm" variant="flat" color="success">
                            🌍 {location}
                          </Chip>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <Divider />

                {/* 时间线和事件 */}
                <div className="grid md:grid-cols-2 gap-4">
                  {/* 时间线 */}
                  <div className="space-y-2">
                    <h4 className="font-semibold flex items-center gap-2">
                      <MdHistory className="text-purple-500" />
                      时间线
                    </h4>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {editedResult.timeline.map((timePoint, index) => (
                        <div key={index} className="text-sm p-2 bg-purple-50 rounded">
                          {timePoint}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 关键事件 */}
                  <div className="space-y-2">
                    <h4 className="font-semibold flex items-center gap-2">
                      <MdLightbulb className="text-yellow-500" />
                      关键事件
                    </h4>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {editedResult.mainEvents.map((event, index) => (
                        <div key={index} className="text-sm p-2 bg-yellow-50 rounded">
                          • {event}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <Divider />

                {/* 信息来源 */}
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <MdSearch className="text-blue-500" />
                    原始时事信息
                  </h4>
                  <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
                    {editedResult.originalNews}
                  </div>
                </div>
              </>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onPress={() => setShowPreview(false)}>
              关闭预览
            </Button>
            <Button
              color="primary"
              onPress={handleStartVisualWriting}
              startContent={<FaRocket />}
            >
              进入可视化写作
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      
      {/* 反馈模态框 */}
      <Modal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
        size="lg"
      >
        <ModalContent>
          <ModalHeader>
            📝 搜索结果反馈
          </ModalHeader>
          <ModalBody className="space-y-4">
            <p className="text-gray-600">请告诉我们搜索结果不理想的原因，我们将调整搜索策略：</p>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={userFeedback.tooGeneral}
                  onChange={(e) => setUserFeedback({...userFeedback, tooGeneral: e.target.checked})}
                />
                <label>搜索结果太宽泛，不够具体</label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={userFeedback.tooSpecific}
                  onChange={(e) => setUserFeedback({...userFeedback, tooSpecific: e.target.checked})}
                />
                <label>搜索结果太具体，缺少背景信息</label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={userFeedback.wrongDirection}
                  onChange={(e) => setUserFeedback({...userFeedback, wrongDirection: e.target.checked})}
                />
                <label>搜索方向偏离了我的需求</label>
              </div>
            </div>
            
            <Divider />
            
            <div className="space-y-2">
              <label className="text-sm font-medium">您希望更多关注哪些方面？</label>
              <Textarea
                placeholder="请说明您希望更多关注的内容..."
                minRows={2}
              />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onPress={() => setShowFeedbackModal(false)}>
              取消
            </Button>
            <Button color="primary" onPress={handleImproveSearch}>
              🔄 改进搜索
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default NewsToStoryConverter;