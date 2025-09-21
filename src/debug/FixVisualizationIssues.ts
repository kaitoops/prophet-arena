/**
 * 可视化问题修复脚本
 * 专门解决"只输出5个空白模块框，模块之间没有任何链接"的问题
 */

import { useModelStore } from '../model/Model';
import { VisualRefresher } from '../model/prompts/textExtractors/VisualRefresher';

class FixVisualizationIssues {
  /**
   * 诊断并修复可视化问题
   */
  static async diagnoseAndFix(): Promise<any> {
    console.log('🔍 开始诊断和修复可视化问题...');
    
    // 1. 检查基本状态
    const modelState = useModelStore.getState();
    console.log('📊 当前状态检查:');
    console.log('   实体节点数量:', modelState.entityNodes.length);
    console.log('   地点节点数量:', modelState.locationNodes.length);
    console.log('   Action边数量:', modelState.actionEdges.length);
    console.log('   文本长度:', modelState.text.length);
    
    // 2. 检查是否缺少必要的元素
    if (modelState.entityNodes.length === 0) {
      console.log('⚠️  缺少实体节点，创建默认实体...');
      this.createDefaultEntities();
    }
    
    if (modelState.locationNodes.length === 0) {
      console.log('⚠️  缺少地点节点，创建默认地点...');
      this.createDefaultLocation();
    }
    
    // 3. 检查文本状态
    if (!modelState.text || modelState.text.trim().length === 0) {
      console.log('❌ 文本为空，无法提取Action关系');
      return { success: false, message: '文本为空，无法提取Action关系' };
    }
    
    // 4. 强制重新提取Action关系
    if (modelState.actionEdges.length === 0) {
      console.log('🔄 强制重新提取Action关系...');
      try {
        await this.forceRefreshActions();
        console.log('✅ Action关系提取完成');
      } catch (error) {
        console.error('❌ Action关系提取失败:', error);
        return { success: false, message: 'Action关系提取失败: ' + error };
      }
    }
    
    // 5. 检查并修复VisualRefresher状态
    console.log('🔧 检查VisualRefresher状态...');
    this.resetVisualRefresher();
    
    // 6. 最终状态检查
    const finalState = useModelStore.getState();
    console.log('📊 修复后状态:');
    console.log('   实体节点数量:', finalState.entityNodes.length);
    console.log('   地点节点数量:', finalState.locationNodes.length);
    console.log('   Action边数量:', finalState.actionEdges.length);
    
    if (finalState.actionEdges.length > 0) {
      console.log('🎉 可视化问题修复成功！');
      return { 
        success: true, 
        message: '可视化问题修复成功',
        entityCount: finalState.entityNodes.length,
        actionCount: finalState.actionEdges.length
      };
    } else {
      console.log('⚠️  Action边仍然为空，可能需要检查API密钥或网络连接');
      return { 
        success: false, 
        message: 'Action边仍然为空，可能需要检查API密钥或网络连接' 
      };
    }
  }
  
  /**
   * 创建默认实体节点
   */
  static createDefaultEntities() {
    const defaultEntities = [
      {
        id: 'entity_fix_1',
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
        id: 'entity_fix_2', 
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
    console.log('✅ 已创建默认实体节点');
  }
  
  /**
   * 创建默认地点节点
   */
  static createDefaultLocation() {
    const defaultLocation = [{
      id: 'location_fix',
      position: { x: 200, y: 300 },
      data: {
        name: '故事发生地',
        emoji: '🌍'
      }
    }];
    
    useModelStore.getState().setLocationNodes(defaultLocation);
    console.log('✅ 已创建默认地点节点');
  }
  
  /**
   * 强制重新提取Action关系
   */
  static async forceRefreshActions(): Promise<void> {
    return new Promise((resolve, reject) => {
      const modelState = useModelStore.getState();
      const refresher = VisualRefresher.getInstance();
      
      // 重置状态
      refresher.reset();
      refresher.previousText = '';
      
      // 清空现有Actions
      useModelStore.getState().setActionEdges([]);
      
      console.log('🔄 开始强制Action提取...');
      console.log('   文本长度:', modelState.text.length);
      console.log('   实体数量:', modelState.entityNodes.length);
      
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
        console.log('   当前Actions:', currentActions.length, '个');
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
  static resetVisualRefresher() {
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
}

// 挂载到全局对象
(window as any).FixVisualizationIssues = FixVisualizationIssues;

export default FixVisualizationIssues;