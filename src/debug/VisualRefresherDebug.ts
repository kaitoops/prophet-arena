/**
 * VisualRefresher调试工具
 * 用于诊断Action提取机制的问题
 */

import { useModelStore } from '../model/Model';
import { VisualRefresher } from '../model/prompts/textExtractors/VisualRefresher';

export class VisualRefresherDebug {
  static debugExtraction(text: string) {
    console.log('=== VisualRefresher调试开始 ===');
    console.log('输入文本:', text.substring(0, 200) + '...');
    
    // 检查当前状态
    const modelState = useModelStore.getState();
    console.log('当前模型状态:', {
      entityNodes: modelState.entityNodes.length,
      locationNodes: modelState.locationNodes.length,
      actionEdges: modelState.actionEdges.length,
      textState: modelState.textState.length
    });
    
    console.log('实体列表:', modelState.entityNodes.map(e => e.data.name));
    console.log('地点列表:', modelState.locationNodes.map(l => l.data.name));
    console.log('现有Actions:', modelState.actionEdges.map(a => ({
      name: a.data?.name,
      source: a.source,
      target: a.target
    })));
    
    // 检查VisualRefresher状态
    const refresher = VisualRefresher.getInstance();
    console.log('VisualRefresher状态:', {
      previousText: refresher.previousText.substring(0, 100) + '...',
      hasOnUpdate: typeof refresher.onUpdate === 'function',
      hasOnRefreshDone: typeof refresher.onRefreshDone === 'function'
    });
    
    // 测试句子分割
    const regex = /[^.!?]+[.!?]+/g;
    let result;
    const sentences: {start: number, end: number, text: string}[] = [];
    
    while ((result = regex.exec(text))) {
      const startIdx = result.index;
      const endIdx = result.index + result[0].length;
      const sentenceStr = result[0].replace(/^\s+|\s+$/g, '');
      sentences.push({start: startIdx, end: endIdx, text: sentenceStr});
    }
    
    console.log('句子分割结果:', sentences.length, '个句子');
    sentences.forEach((sentence, index) => {
      console.log(`句子${index + 1}:`, sentence.text);
    });
    
    // 检查新句子
    const newSentences = sentences.filter((sentence) => !refresher.previousText.includes(sentence.text));
    console.log('新句子数量:', newSentences.length);
    newSentences.forEach((sentence, index) => {
      console.log(`新句子${index + 1}:`, sentence.text);
    });
    
    console.log('=== VisualRefresher调试结束 ===');
    
    return {
      totalSentences: sentences.length,
      newSentences: newSentences.length,
      currentEntities: modelState.entityNodes.length,
      currentActions: modelState.actionEdges.length
    };
  }
  
  static testActionExtraction(text: string) {
    console.log('=== Action提取测试 ===');
    
    // 重置状态
    const refresher = VisualRefresher.getInstance();
    refresher.reset();
    
    // 设置监听器
    let updateCount = 0;
    refresher.onUpdate = () => {
      updateCount++;
      console.log(`Action提取更新 #${updateCount}`);
      const currentActions = useModelStore.getState().actionEdges;
      console.log('当前Actions数量:', currentActions.length);
      currentActions.forEach((action, index) => {
        console.log(`Action ${index + 1}:`, {
          name: action.data?.name,
          source: action.source,
          target: action.target,
          passage: action.data?.passage?.substring(0, 50) + '...'
        });
      });
    };
    
    refresher.onRefreshDone = () => {
      console.log('Action提取完成!');
      const finalActions = useModelStore.getState().actionEdges;
      console.log('最终Actions数量:', finalActions.length);
    };
    
    // 触发提取
    console.log('开始Action提取...');
    refresher.refreshFromText(text);
    
    console.log('=== Action提取测试结束 ===');
  }
  
  static analyzeText(text: string) {
    console.log('=== 文本分析 ===');
    
    // 分析关键动作词
    const actionKeywords = [
      '误认', '误解', '举报', '投诉', '判决', '宣判', 
      '质疑', '质问', '处分', '惩罚', '辞护', '申辞',
      '论证', '证明', '抓挠', '抓痒'
    ];
    
    const foundKeywords = actionKeywords.filter(keyword => text.includes(keyword));
    console.log('发现的动作关键词:', foundKeywords);
    
    // 分析实体名词
    const entityPatterns = [
      /[某\u4e00-\u9fff]*专家/g,
      /[某\u4e00-\u9fff]*学生/g,
      /[某\u4e00-\u9fff]*医生/g,
      /[某\u4e00-\u9fff]*法官/g,
      /[某\u4e00-\u9fff]*教授/g
    ];
    
    const foundEntities: string[] = [];
    entityPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        foundEntities.push(...matches);
      }
    });
    
    console.log('发现的实体模式:', foundEntities);
    
    // 分析地点
    const locationPatterns = [
      '图书馆', '法院', '大学', '网络', '论坛', '学校'
    ];
    
    const foundLocations = locationPatterns.filter(location => text.includes(location));
    console.log('发现的地点:', foundLocations);
    
    console.log('=== 文本分析结束 ===');
    
    return {
      actionKeywords: foundKeywords,
      entities: foundEntities,
      locations: foundLocations
    };
  }
}

// 将调试工具挂载到全局对象上，方便在控制台使用
(window as any).VisualRefresherDebug = VisualRefresherDebug;

export default VisualRefresherDebug;