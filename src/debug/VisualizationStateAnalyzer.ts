/**
 * 可视化状态分析器
 * 自动捕获和分析可视化图表的状态，生成文本描述供AI分析
 */

import { useModelStore } from '../model/Model';

export interface VisualizationStateReport {
  timestamp: string;
  summary: string;
  entityAnalysis: {
    count: number;
    entities: Array<{
      id: string;
      name: string;
      emoji: string;
      position: { x: number; y: number };
      properties?: any[];
    }>;
    issues: string[];
  };
  locationAnalysis: {
    count: number;
    locations: Array<{
      id: string;
      name: string;
      emoji: string;
      position: { x: number; y: number };
    }>;
    issues: string[];
  };
  actionAnalysis: {
    count: number;
    actions: Array<{
      id: string;
      name?: string;
      source: string;
      target: string;
      sourceLocation?: string;
      targetLocation?: string;
      passage?: string;
    }>;
    issues: string[];
  };
  textAnalysis: {
    textLength: number;
    hasText: boolean;
    sampleText: string;
    issues: string[];
  };
  overallIssues: string[];
  recommendations: string[];
}

export class VisualizationStateAnalyzer {
  private static instance: VisualizationStateAnalyzer;

  static getInstance(): VisualizationStateAnalyzer {
    if (!VisualizationStateAnalyzer.instance) {
      VisualizationStateAnalyzer.instance = new VisualizationStateAnalyzer();
    }
    return VisualizationStateAnalyzer.instance;
  }

  /**
   * 生成完整的可视化状态报告
   */
  generateStateReport(): VisualizationStateReport {
    const modelState = useModelStore.getState();
    const timestamp = new Date().toISOString();

    // 分析实体
    const entityAnalysis = this.analyzeEntities(modelState.entityNodes);
    
    // 分析地点
    const locationAnalysis = this.analyzeLocations(modelState.locationNodes);
    
    // 分析Actions
    const actionAnalysis = this.analyzeActions(modelState.actionEdges);
    
    // 分析文本
    const textAnalysis = this.analyzeText(modelState.text);
    
    // 生成总体问题和建议
    const overallIssues = this.identifyOverallIssues(entityAnalysis, locationAnalysis, actionAnalysis, textAnalysis);
    const recommendations = this.generateRecommendations(entityAnalysis, locationAnalysis, actionAnalysis, textAnalysis);
    
    // 生成摘要
    const summary = this.generateSummary(entityAnalysis, locationAnalysis, actionAnalysis, textAnalysis);

    return {
      timestamp,
      summary,
      entityAnalysis,
      locationAnalysis,
      actionAnalysis,
      textAnalysis,
      overallIssues,
      recommendations
    };
  }

  private analyzeEntities(entityNodes: any[]) {
    const entities = entityNodes.map(node => ({
      id: node.id,
      name: node.data.name,
      emoji: node.data.emoji,
      position: node.position,
      properties: node.data.properties
    }));

    const issues: string[] = [];
    
    if (entities.length === 0) {
      issues.push("❌ 没有任何实体节点");
    } else if (entities.length < 2) {
      issues.push("⚠️ 实体节点过少，可能影响Action关系生成");
    }

    // 检查实体名称
    const emptyNameEntities = entities.filter(e => !e.name || e.name.trim() === "");
    if (emptyNameEntities.length > 0) {
      issues.push(`❌ 发现 ${emptyNameEntities.length} 个空名称实体`);
    }

    // 检查重复实体
    const nameSet = new Set();
    const duplicates: string[] = [];
    entities.forEach(e => {
      if (nameSet.has(e.name)) {
        duplicates.push(e.name);
      } else {
        nameSet.add(e.name);
      }
    });
    
    if (duplicates.length > 0) {
      issues.push(`⚠️ 发现重复实体: ${duplicates.join(', ')}`);
    }

    return {
      count: entities.length,
      entities,
      issues
    };
  }

  private analyzeLocations(locationNodes: any[]) {
    const locations = locationNodes.map(node => ({
      id: node.id,
      name: node.data.name,
      emoji: node.data.emoji,
      position: node.position
    }));

    const issues: string[] = [];
    
    if (locations.length === 0) {
      issues.push("❌ 没有任何地点节点");
    }

    const emptyNameLocations = locations.filter(l => !l.name || l.name.trim() === "");
    if (emptyNameLocations.length > 0) {
      issues.push(`❌ 发现 ${emptyNameLocations.length} 个空名称地点`);
    }

    return {
      count: locations.length,
      locations,
      issues
    };
  }

  private analyzeActions(actionEdges: any[]) {
    const actions = actionEdges.map(edge => ({
      id: edge.id,
      name: edge.data?.name,
      source: edge.source,
      target: edge.target,
      sourceLocation: edge.data?.sourceLocation,
      targetLocation: edge.data?.targetLocation,
      passage: edge.data?.passage
    }));

    const issues: string[] = [];
    
    if (actions.length === 0) {
      issues.push("❌ 没有任何Action关系 - 这是显示空模块的主要原因");
    }

    // 检查无效连接
    const invalidConnections = actions.filter(a => !a.source || !a.target);
    if (invalidConnections.length > 0) {
      issues.push(`❌ 发现 ${invalidConnections.length} 个无效连接`);
    }

    // 检查缺失名称
    const unnamedActions = actions.filter(a => !a.name || a.name.trim() === "");
    if (unnamedActions.length > 0) {
      issues.push(`⚠️ 发现 ${unnamedActions.length} 个未命名Action`);
    }

    // 检查缺失passage
    const noPassageActions = actions.filter(a => !a.passage);
    if (noPassageActions.length > 0) {
      issues.push(`⚠️ 发现 ${noPassageActions.length} 个缺失文本段落的Action`);
    }

    return {
      count: actions.length,
      actions,
      issues
    };
  }

  private analyzeText(text: string) {
    const issues: string[] = [];
    const hasText = !!text && text.trim().length > 0;
    const textLength = text ? text.length : 0;
    const sampleText = text ? text.substring(0, 200) + (text.length > 200 ? '...' : '') : '';

    if (!hasText) {
      issues.push("❌ 没有输入文本");
    } else if (textLength < 50) {
      issues.push("⚠️ 文本过短，可能影响Action提取");
    }

    // 检查句子分割
    if (hasText) {
      const regex = /[^.!?]+[.!?]+/g;
      const sentences = text.match(regex) || [];
      
      if (sentences.length === 0) {
        issues.push("⚠️ 文本中没有检测到完整句子（缺少句号、感叹号或问号）");
      } else if (sentences.length < 2) {
        issues.push("⚠️ 句子数量过少，可能影响Action提取效果");
      }
    }

    return {
      textLength,
      hasText,
      sampleText,
      issues
    };
  }

  private identifyOverallIssues(entityAnalysis: any, locationAnalysis: any, actionAnalysis: any, textAnalysis: any): string[] {
    const issues: string[] = [];

    // 主要问题：空模块显示
    if (actionAnalysis.count === 0) {
      issues.push("🔴 核心问题：可视化图显示空模块是因为没有Action关系连接实体");
    }

    // 实体和Action的关系问题
    if (entityAnalysis.count > 0 && actionAnalysis.count === 0) {
      issues.push("🔴 有实体但无Action关系 - VisualRefresher可能未正常工作");
    }

    // 文本处理问题
    if (!textAnalysis.hasText && (entityAnalysis.count > 0 || locationAnalysis.count > 0)) {
      issues.push("🔴 有节点但无文本 - 可能是初始化顺序问题");
    }

    return issues;
  }

  private generateRecommendations(entityAnalysis: any, locationAnalysis: any, actionAnalysis: any, textAnalysis: any): string[] {
    const recommendations: string[] = [];

    // Action关系问题的修复建议
    if (actionAnalysis.count === 0) {
      recommendations.push("💡 立即检查VisualRefresher.refreshFromText()是否被正确调用");
      recommendations.push("💡 验证SentenceActionsExtractor是否有有效的API密钥");
      recommendations.push("💡 检查控制台是否有Action提取相关的错误信息");
      
      if (entityAnalysis.count < 2) {
        recommendations.push("💡 确保至少有2个实体才能生成Action关系");
      }
      
      if (textAnalysis.textLength < 100) {
        recommendations.push("💡 尝试使用更长的文本以提高Action提取成功率");
      }
    }

    // 实体问题的修复建议
    if (entityAnalysis.count === 0) {
      recommendations.push("💡 手动添加实体或检查实体提取器");
    }

    // 文本问题的修复建议
    if (!textAnalysis.hasText) {
      recommendations.push("💡 确保文本已正确设置到模型状态中");
    }

    return recommendations;
  }

  private generateSummary(entityAnalysis: any, locationAnalysis: any, actionAnalysis: any, textAnalysis: any): string {
    const problems: string[] = [];
    
    if (actionAnalysis.count === 0) problems.push("无Action关系");
    if (entityAnalysis.count === 0) problems.push("无实体");
    if (locationAnalysis.count === 0) problems.push("无地点");
    if (!textAnalysis.hasText) problems.push("无文本");

    if (problems.length === 0) {
      return `✅ 可视化状态正常: ${entityAnalysis.count}实体, ${locationAnalysis.count}地点, ${actionAnalysis.count}Action关系`;
    } else {
      return `❌ 可视化问题: ${problems.join(', ')} | 显示空模块的主要原因: ${actionAnalysis.count === 0 ? 'Action关系缺失' : '其他问题'}`;
    }
  }

  /**
   * 生成可供AI分析的文本报告
   */
  generateTextReport(): string {
    const report = this.generateStateReport();
    
    let textReport = `# 可视化状态诊断报告\n\n`;
    textReport += `**生成时间**: ${report.timestamp}\n`;
    textReport += `**状态摘要**: ${report.summary}\n\n`;

    // 实体分析
    textReport += `## 实体分析 (${report.entityAnalysis.count}个)\n`;
    if (report.entityAnalysis.issues.length > 0) {
      textReport += `**问题**: ${report.entityAnalysis.issues.join('; ')}\n`;
    }
    report.entityAnalysis.entities.forEach((entity, i) => {
      textReport += `${i+1}. ${entity.emoji} ${entity.name} (位置: ${entity.position.x}, ${entity.position.y})\n`;
    });
    textReport += '\n';

    // 地点分析
    textReport += `## 地点分析 (${report.locationAnalysis.count}个)\n`;
    if (report.locationAnalysis.issues.length > 0) {
      textReport += `**问题**: ${report.locationAnalysis.issues.join('; ')}\n`;
    }
    report.locationAnalysis.locations.forEach((location, i) => {
      textReport += `${i+1}. ${location.emoji} ${location.name} (位置: ${location.position.x}, ${location.position.y})\n`;
    });
    textReport += '\n';

    // Action分析
    textReport += `## Action关系分析 (${report.actionAnalysis.count}个)\n`;
    if (report.actionAnalysis.issues.length > 0) {
      textReport += `**问题**: ${report.actionAnalysis.issues.join('; ')}\n`;
    }
    if (report.actionAnalysis.actions.length === 0) {
      textReport += `⚠️ **这是显示空模块的根本原因！**\n`;
    } else {
      report.actionAnalysis.actions.forEach((action, i) => {
        textReport += `${i+1}. ${action.name || '未命名'}: ${action.source} → ${action.target}\n`;
        if (action.passage) {
          textReport += `   文本: "${action.passage.substring(0, 100)}..."\n`;
        }
      });
    }
    textReport += '\n';

    // 文本分析
    textReport += `## 文本分析\n`;
    textReport += `**长度**: ${report.textAnalysis.textLength}字符\n`;
    textReport += `**有效文本**: ${report.textAnalysis.hasText ? '是' : '否'}\n`;
    if (report.textAnalysis.hasText) {
      textReport += `**示例**: "${report.textAnalysis.sampleText}"\n`;
    }
    if (report.textAnalysis.issues.length > 0) {
      textReport += `**问题**: ${report.textAnalysis.issues.join('; ')}\n`;
    }
    textReport += '\n';

    // 总体问题
    if (report.overallIssues.length > 0) {
      textReport += `## 核心问题\n`;
      report.overallIssues.forEach(issue => {
        textReport += `- ${issue}\n`;
      });
      textReport += '\n';
    }

    // 修复建议
    if (report.recommendations.length > 0) {
      textReport += `## 修复建议\n`;
      report.recommendations.forEach(rec => {
        textReport += `- ${rec}\n`;
      });
    }

    return textReport;
  }

  /**
   * 在控制台输出诊断报告
   */
  printDiagnosticReport() {
    const report = this.generateTextReport();
    console.log('\n' + '='.repeat(60));
    console.log('🔍 可视化状态诊断报告');
    console.log('='.repeat(60));
    console.log(report);
    console.log('='.repeat(60) + '\n');
    
    return report;
  }
}

// 挂载到全局对象，方便在控制台使用
(window as any).VisualizationStateAnalyzer = VisualizationStateAnalyzer;

export default VisualizationStateAnalyzer;