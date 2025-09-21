/**
 * 智能可视化调试和自动修复系统
 * 结合状态分析和自动修复功能
 */

import VisualizationStateAnalyzer from './VisualizationStateAnalyzer';
import VisualRefresherDebug from './VisualRefresherDebug';
import { useModelStore } from '../model/Model';
import { VisualRefresher } from '../model/prompts/textExtractors/VisualRefresher';

export interface AutoFixResult {
  applied: string[];
  failed: string[];
  needsManualIntervention: string[];
  newStateReport: string;
}

export class SmartVisualizationDebugger {
  private static instance: SmartVisualizationDebugger;
  private analyzer = VisualizationStateAnalyzer.getInstance();

  static getInstance(): SmartVisualizationDebugger {
    if (!SmartVisualizationDebugger.instance) {
      SmartVisualizationDebugger.instance = new SmartVisualizationDebugger();
    }
    return SmartVisualizationDebugger.instance;
  }

  /**
   * 智能诊断并尝试自动修复
   */
  async diagnoseAndFix(): Promise<AutoFixResult> {
    console.log('🔧 开始智能诊断和自动修复...');
    
    // 1. 生成状态报告
    const initialReport = this.analyzer.generateTextReport();
    console.log('📊 初始状态报告:');
    console.log(initialReport);

    const applied: string[] = [];
    const failed: string[] = [];
    const needsManualIntervention: string[] = [];

    // 2. 检查并修复常见问题
    const modelState = useModelStore.getState();
    
    // 修复1: 检查实体数量
    if (modelState.entityNodes.length === 0) {
      try {
        this.createDefaultEntities();
        applied.push('✅ 创建了默认实体节点');
      } catch (error) {
        failed.push('❌ 创建默认实体失败: ' + error);
      }
    }

    // 修复2: 检查地点数量
    if (modelState.locationNodes.length === 0) {
      try {
        this.createDefaultLocation();
        applied.push('✅ 创建了默认地点节点');
      } catch (error) {
        failed.push('❌ 创建默认地点失败: ' + error);
      }
    }

    // 修复3: 检查文本状态
    if (!modelState.text || modelState.text.trim().length === 0) {
      needsManualIntervention.push('⚠️ 需要提供有效的故事文本');
    }

    // 修复4: 强制重新触发VisualRefresher
    if (modelState.actionEdges.length === 0 && modelState.text && modelState.text.trim().length > 0) {
      try {
        await this.forceRefreshActions();
        applied.push('✅ 强制重新提取Action关系');
      } catch (error) {
        failed.push('❌ Action关系提取失败: ' + error);
        needsManualIntervention.push('⚠️ 需要检查API密钥和网络连接');
      }
    }

    // 修复5: 检查VisualRefresher状态
    const refresher = VisualRefresher.getInstance();
    if (!refresher.onUpdate || typeof refresher.onUpdate !== 'function') {
      try {
        this.resetVisualRefresher();
        applied.push('✅ 重置了VisualRefresher状态');
      } catch (error) {
        failed.push('❌ VisualRefresher重置失败: ' + error);
      }
    }

    // 3. 生成修复后的状态报告
    const finalReport = this.analyzer.generateTextReport();
    
    console.log('🎯 自动修复完成:');
    console.log('成功应用:', applied);
    console.log('失败操作:', failed);
    console.log('需要手动处理:', needsManualIntervention);

    return {
      applied,
      failed,
      needsManualIntervention,
      newStateReport: finalReport
    };
  }

  /**
   * 创建默认实体节点
   */
  private createDefaultEntities() {
    const defaultEntities = [
      {
        id: 'entity_default_1',
        position: { x: 100, y: 100 },
        data: {
          name: '主角',
          emoji: '👤',
          properties: [
            { name: 'importance', value: 8 },
            { name: 'influence', value: 7 }
          ]
        }
      },
      {
        id: 'entity_default_2', 
        position: { x: 300, y: 100 },
        data: {
          name: '配角',
          emoji: '🧑',
          properties: [
            { name: 'importance', value: 6 },
            { name: 'influence', value: 5 }
          ]
        }
      }
    ];

    useModelStore.getState().setEntityNodes(defaultEntities);
    console.log('📝 创建默认实体:', defaultEntities.map(e => e.data.name));
  }

  /**
   * 创建默认地点节点
   */
  private createDefaultLocation() {
    const defaultLocation = [{
      id: 'location_default',
      position: { x: 200, y: 300 },
      data: {
        name: '故事发生地',
        emoji: '🌍'
      }
    }];

    useModelStore.getState().setLocationNodes(defaultLocation);
    console.log('📍 创建默认地点:', defaultLocation[0].data.name);
  }

  /**
   * 强制重新提取Action关系
   */
  private async forceRefreshActions(): Promise<void> {
    return new Promise((resolve, reject) => {
      const modelState = useModelStore.getState();
      const refresher = VisualRefresher.getInstance();
      
      // 重置状态
      refresher.reset();
      refresher.previousText = '';
      
      // 清空现有Actions
      useModelStore.getState().setActionEdges([]);
      
      console.log('🔄 开始强制Action提取...');
      console.log('文本长度:', modelState.text.length);
      console.log('实体数量:', modelState.entityNodes.length);
      
      let timeoutId: NodeJS.Timeout;
      let updateCount = 0;
      
      // 设置超时保护
      timeoutId = setTimeout(() => {
        console.log('⏰ Action提取超时');
        reject(new Error('Action提取超时'));
      }, 30000); // 30秒超时
      
      refresher.onUpdate = () => {
        updateCount++;
        console.log(`🔄 Action提取更新 #${updateCount}`);
        const currentActions = useModelStore.getState().actionEdges;
        console.log('当前Actions:', currentActions.length, '个');
      };
      
      refresher.onRefreshDone = () => {
        clearTimeout(timeoutId);
        const finalActions = useModelStore.getState().actionEdges;
        console.log('✅ Action提取完成，总数:', finalActions.length);
        
        if (finalActions.length > 0) {
          resolve();
        } else {
          reject(new Error('未提取到任何Action关系'));
        }
      };
      
      // 触发提取
      try {
        refresher.refreshFromText(modelState.text);
      } catch (error) {
        clearTimeout(timeoutId);
        reject(error);
      }
    });
  }

  /**
   * 重置VisualRefresher状态
   */
  private resetVisualRefresher() {
    const refresher = VisualRefresher.getInstance();
    refresher.reset();
    refresher.onUpdate = () => {
      console.log('📡 VisualRefresher更新回调');
    };
    refresher.onRefreshDone = () => {
      console.log('✅ VisualRefresher完成回调');
    };
    console.log('🔄 VisualRefresher已重置');
  }

  /**
   * 运行完整的诊断测试
   */
  async runComprehensiveTest(): Promise<string> {
    console.log('\n🧪 开始全面诊断测试...\n');
    
    // 1. 基础状态检查
    const report = this.analyzer.printDiagnosticReport();
    
    // 2. VisualRefresher功能测试
    const modelState = useModelStore.getState();
    if (modelState.text && modelState.text.length > 0) {
      console.log('🔍 测试VisualRefresher功能...');
      VisualRefresherDebug.debugExtraction(modelState.text);
      VisualRefresherDebug.testActionExtraction(modelState.text);
    }
    
    // 3. 文本分析测试
    if (modelState.text) {
      console.log('📝 分析文本内容...');
      const textAnalysis = VisualRefresherDebug.analyzeTextContent(modelState.text);
      console.log('文本分析结果:', textAnalysis);
    }
    
    // 4. 自动修复尝试
    const fixResult = await this.diagnoseAndFix();
    
    // 5. 生成综合报告
    let testReport = `\n🎯 全面诊断测试完成\n`;
    testReport += `==========================================\n`;
    testReport += `修复应用: ${fixResult.applied.length}项\n`;
    testReport += `修复失败: ${fixResult.failed.length}项\n`;
    testReport += `需要手动: ${fixResult.needsManualIntervention.length}项\n\n`;
    
    if (fixResult.applied.length > 0) {
      testReport += `✅ 成功修复:\n${fixResult.applied.map(item => `  - ${item}`).join('\n')}\n\n`;
    }
    
    if (fixResult.failed.length > 0) {
      testReport += `❌ 修复失败:\n${fixResult.failed.map(item => `  - ${item}`).join('\n')}\n\n`;
    }
    
    if (fixResult.needsManualIntervention.length > 0) {
      testReport += `⚠️ 需要手动处理:\n${fixResult.needsManualIntervention.map(item => `  - ${item}`).join('\n')}\n\n`;
    }
    
    testReport += `📊 最终状态:\n${fixResult.newStateReport}`;
    
    console.log(testReport);
    return testReport;
  }

  /**
   * 快速修复常见的"显示5个空模块"问题
   */
  async quickFixEmptyModules(): Promise<boolean> {
    console.log('🚀 快速修复：显示空模块问题...');
    
    const modelState = useModelStore.getState();
    
    // 检查是否是典型的"5个空模块"问题
    if (modelState.actionEdges.length === 0) {
      console.log('🎯 确认问题：缺少Action关系导致空模块显示');
      
      // 快速修复步骤
      const steps = [
        '1. 确保有实体节点',
        '2. 确保有地点节点', 
        '3. 确保有有效文本',
        '4. 强制重新提取Action关系'
      ];
      
      console.log('📋 执行修复步骤:', steps);
      
      try {
        const fixResult = await this.diagnoseAndFix();
        
        // 检查修复是否成功
        const finalState = useModelStore.getState();
        if (finalState.actionEdges.length > 0) {
          console.log('🎉 快速修复成功！现在有', finalState.actionEdges.length, '个Action关系');
          return true;
        } else {
          console.log('⚠️ 快速修复未完全成功，可能需要检查API密钥或文本内容');
          return false;
        }
      } catch (error) {
        console.error('❌ 快速修复失败:', error);
        return false;
      }
    } else {
      console.log('ℹ️ 当前已有Action关系，可能不是典型的空模块问题');
      return true;
    }
  }
}

// 挂载到全局对象
(window as any).SmartVisualizationDebugger = SmartVisualizationDebugger;

export default SmartVisualizationDebugger;