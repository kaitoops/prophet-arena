/**
 * 页面可视化状态捕获器
 * 模拟AI"阅读"可视化图页面的功能，生成详细的页面状态描述
 */

import VisualizationStateAnalyzer from './VisualizationStateAnalyzer';
import { useModelStore } from '../model/Model';

export interface PageVisualState {
  timestamp: string;
  pageDescription: string;
  visualElements: {
    nodes: Array<{
      type: 'entity' | 'location';
      visible: boolean;
      position: string;
      content: string;
      style: string;
    }>;
    connections: Array<{
      visible: boolean;
      description: string;
      style: string;
    }>;
    emptyAreas: string[];
  };
  userExperience: {
    whatUserSees: string;
    expectedBehavior: string;
    actualBehavior: string;
    problemDescription: string;
  };
  technicalDiagnosis: string;
  aiReadableReport: string;
}

export class PageStateCapture {
  private static instance: PageStateCapture;
  private analyzer = VisualizationStateAnalyzer.getInstance();

  static getInstance(): PageStateCapture {
    if (!PageStateCapture.instance) {
      PageStateCapture.instance = new PageStateCapture();
    }
    return PageStateCapture.instance;
  }

  /**
   * 捕获当前页面的完整可视化状态
   * 模拟AI"看到"页面的效果
   */
  capturePageState(): PageVisualState {
    const timestamp = new Date().toISOString();
    const modelState = useModelStore.getState();
    
    // 分析可视化元素
    const visualElements = this.analyzeVisualElements(modelState);
    
    // 描述用户体验
    const userExperience = this.describeUserExperience(modelState);
    
    // 生成页面描述
    const pageDescription = this.generatePageDescription(visualElements, userExperience);
    
    // 技术诊断
    const technicalDiagnosis = this.generateTechnicalDiagnosis();
    
    // 生成AI可读报告
    const aiReadableReport = this.generateAIReadableReport(pageDescription, visualElements, userExperience, technicalDiagnosis);

    return {
      timestamp,
      pageDescription,
      visualElements,
      userExperience,
      technicalDiagnosis,
      aiReadableReport
    };
  }

  private analyzeVisualElements(modelState: any) {
    const nodes: any[] = [];
    const connections: any[] = [];
    const emptyAreas: string[] = [];

    // 分析实体节点
    modelState.entityNodes.forEach((node: any, index: number) => {
      nodes.push({
        type: 'entity' as const,
        visible: true,
        position: `(${node.position.x}, ${node.position.y})`,
        content: node.data.name ? `${node.data.emoji} ${node.data.name}` : '空白实体',
        style: node.data.name ? '正常圆形节点' : '空白圆形节点'
      });
    });

    // 分析地点节点
    modelState.locationNodes.forEach((node: any, index: number) => {
      nodes.push({
        type: 'location' as const,
        visible: true,
        position: `(${node.position.x}, ${node.position.y})`,
        content: node.data.name ? `${node.data.emoji} ${node.data.name}` : '空白地点',
        style: node.data.name ? '正常方形节点' : '空白方形节点'
      });
    });

    // 分析连接线
    modelState.actionEdges.forEach((edge: any, index: number) => {
      const sourceNode = modelState.entityNodes.find((n: any) => n.id === edge.source) || 
                        modelState.locationNodes.find((n: any) => n.id === edge.source);
      const targetNode = modelState.entityNodes.find((n: any) => n.id === edge.target) || 
                        modelState.locationNodes.find((n: any) => n.id === edge.target);
      
      if (sourceNode && targetNode) {
        connections.push({
          visible: true,
          description: `${sourceNode.data.name} → ${targetNode.data.name} (${edge.data?.name || '未命名动作'})`,
          style: '带箭头的连接线'
        });
      } else {
        connections.push({
          visible: false,
          description: '无效连接（源或目标节点缺失）',
          style: '不可见'
        });
      }
    });

    // 识别空白区域
    if (nodes.length === 0) {
      emptyAreas.push('整个画布为空');
    } else if (connections.length === 0) {
      emptyAreas.push('节点间没有连接线');
    }

    if (nodes.filter(n => !n.content || n.content.includes('空白')).length > 0) {
      emptyAreas.push('存在空白节点');
    }

    return { nodes, connections, emptyAreas };
  }

  private describeUserExperience(modelState: any) {
    const entityCount = modelState.entityNodes.length;
    const locationCount = modelState.locationNodes.length;
    const actionCount = modelState.actionEdges.length;

    let whatUserSees: string;
    let expectedBehavior: string;
    let actualBehavior: string;
    let problemDescription: string;

    // 用户看到的现象
    if (entityCount === 0 && locationCount === 0 && actionCount === 0) {
      whatUserSees = '完全空白的画布';
      actualBehavior = '没有任何可视化元素显示';
    } else if (actionCount === 0) {
      whatUserSees = `${entityCount + locationCount}个孤立的节点模块，它们之间没有任何连接`;
      actualBehavior = '节点静态显示，无交互关系可视化';
    } else {
      whatUserSees = `${entityCount + locationCount}个节点和${actionCount}条连接线的完整图表`;
      actualBehavior = '正常的关系图可视化';
    }

    // 期望行为
    expectedBehavior = '应该显示一个包含人物、地点和它们之间动作关系的交互式故事图表';

    // 问题描述
    if (actionCount === 0 && (entityCount > 0 || locationCount > 0)) {
      problemDescription = '典型的"空模块"问题：有节点但缺少连接关系，导致故事结构不完整';
    } else if (entityCount === 0 && locationCount === 0) {
      problemDescription = '完全没有内容，可能是初始化失败';
    } else if (actionCount > 0) {
      problemDescription = '可视化状态正常';
    } else {
      problemDescription = '未知状态问题';
    }

    return {
      whatUserSees,
      expectedBehavior,
      actualBehavior,
      problemDescription
    };
  }

  private generatePageDescription(visualElements: any, userExperience: any): string {
    let description = '# 可视化页面状态描述\n\n';
    
    description += `## 用户视觉体验\n`;
    description += `用户当前看到: ${userExperience.whatUserSees}\n`;
    description += `期望看到: ${userExperience.expectedBehavior}\n`;
    description += `问题: ${userExperience.problemDescription}\n\n`;

    description += `## 页面元素分布\n`;
    description += `可见节点: ${visualElements.nodes.length}个\n`;
    description += `连接关系: ${visualElements.connections.length}个\n`;
    
    if (visualElements.nodes.length > 0) {
      description += `\n### 节点详情\n`;
      visualElements.nodes.forEach((node: any, i: number) => {
        description += `${i+1}. ${node.type === 'entity' ? '人物' : '地点'}: ${node.content} 位置${node.position}\n`;
      });
    }

    if (visualElements.connections.length > 0) {
      description += `\n### 连接关系\n`;
      visualElements.connections.forEach((conn: any, i: number) => {
        description += `${i+1}. ${conn.description}\n`;
      });
    } else {
      description += `\n⚠️ **关键问题**: 没有连接关系，这是"空模块"显示的根本原因\n`;
    }

    if (visualElements.emptyAreas.length > 0) {
      description += `\n### 空白区域\n`;
      visualElements.emptyAreas.forEach(area => {
        description += `- ${area}\n`;
      });
    }

    return description;
  }

  private generateTechnicalDiagnosis(): string {
    const stateReport = this.analyzer.generateStateReport();
    
    let diagnosis = '## 技术诊断\n\n';
    
    // 核心问题识别
    if (stateReport.actionAnalysis.count === 0) {
      diagnosis += '🔴 **核心问题**: Action关系提取失败\n';
      diagnosis += '- VisualRefresher.refreshFromText() 可能未正确执行\n';
      diagnosis += '- SentenceActionsExtractor 可能缺少API密钥\n';
      diagnosis += '- 文本解析或句子分割可能有问题\n\n';
    }

    // 数据流分析
    diagnosis += '### 数据流分析\n';
    diagnosis += `文本状态: ${stateReport.textAnalysis.hasText ? '✅ 有效' : '❌ 无效'}\n`;
    diagnosis += `实体提取: ${stateReport.entityAnalysis.count > 0 ? '✅ 成功' : '❌ 失败'}\n`;
    diagnosis += `地点提取: ${stateReport.locationAnalysis.count > 0 ? '✅ 成功' : '❌ 失败'}\n`;
    diagnosis += `Action提取: ${stateReport.actionAnalysis.count > 0 ? '✅ 成功' : '❌ 失败'}\n\n`;

    // 修复建议
    diagnosis += '### 修复建议优先级\n';
    if (stateReport.actionAnalysis.count === 0) {
      diagnosis += '1. **高优先级**: 修复Action关系提取\n';
      diagnosis += '2. 中优先级: 验证API密钥配置\n';
      diagnosis += '3. 低优先级: 优化文本内容\n';
    } else {
      diagnosis += '1. 检查其他可能的显示问题\n';
    }

    return diagnosis;
  }

  private generateAIReadableReport(pageDescription: string, visualElements: any, userExperience: any, technicalDiagnosis: string): string {
    let report = `# AI视角：可视化页面状态报告\n\n`;
    report += `**生成时间**: ${new Date().toLocaleString()}\n\n`;
    
    report += `## 模拟用户视角\n`;
    report += `如果我是用户正在查看这个可视化图页面，我会看到：\n`;
    report += `"${userExperience.whatUserSees}"\n\n`;
    
    report += `## 问题核心分析\n`;
    if (visualElements.connections.length === 0) {
      report += `🎯 **根本问题**: 这是典型的"显示5个空模块"问题！\n`;
      report += `\n**为什么出现这个问题？**\n`;
      report += `1. 系统成功创建了节点（实体和地点）\n`;
      report += `2. 但是VisualRefresher未能提取出Action关系\n`;
      report += `3. 没有Action关系，节点就像孤岛一样悬浮\n`;
      report += `4. 用户看到的就是"空模块"效果\n\n`;
      
      report += `**修复策略**:\n`;
      report += `1. 🔧 立即检查VisualRefresher.refreshFromText()的执行状态\n`;
      report += `2. 🔑 验证OpenAI API密钥是否正确配置\n`;
      report += `3. 📝 确认文本内容包含明确的动作描述\n`;
      report += `4. 🔄 手动重新触发Action提取过程\n`;
    } else {
      report += `✅ 可视化状态正常，有${visualElements.connections.length}个Action关系\n`;
    }
    
    report += `\n## 详细页面状态\n`;
    report += pageDescription;
    
    report += `\n${technicalDiagnosis}`;
    
    report += `\n## AI建议的下一步行动\n`;
    if (visualElements.connections.length === 0) {
      report += `1. 🚀 使用SmartVisualizationDebugger.quickFixEmptyModules()进行快速修复\n`;
      report += `2. 📊 运行VisualizationStateAnalyzer.printDiagnosticReport()获取详细诊断\n`;
      report += `3. 🔍 在控制台检查是否有Action提取相关的错误信息\n`;
      report += `4. 🔄 如果API密钥正确，尝试手动重新生成故事\n`;
    } else {
      report += `当前状态良好，建议继续正常使用\n`;
    }

    return report;
  }

  /**
   * 生成简洁的诊断摘要，适合快速理解问题
   */
  generateQuickDiagnosis(): string {
    const state = this.capturePageState();
    
    let diagnosis = `\n🔍 快速诊断 (${new Date().toLocaleTimeString()})\n`;
    diagnosis += `${'='.repeat(50)}\n`;
    diagnosis += `用户看到: ${state.userExperience.whatUserSees}\n`;
    diagnosis += `问题: ${state.userExperience.problemDescription}\n`;
    
    if (state.visualElements.connections.length === 0) {
      diagnosis += `🎯 核心问题: 缺少Action关系连接\n`;
      diagnosis += `📋 建议: 运行 SmartVisualizationDebugger.quickFixEmptyModules()\n`;
    } else {
      diagnosis += `✅ 状态正常\n`;
    }
    
    diagnosis += `${'='.repeat(50)}\n`;
    
    console.log(diagnosis);
    return diagnosis;
  }

  /**
   * 模拟AI"看到"页面并给出修复建议
   */
  aiLookAtPage(): string {
    const pageState = this.capturePageState();
    console.log('\n🤖 AI正在"查看"可视化页面...\n');
    console.log(pageState.aiReadableReport);
    return pageState.aiReadableReport;
  }
}

// 挂载到全局对象
(window as any).PageStateCapture = PageStateCapture;

export default PageStateCapture;