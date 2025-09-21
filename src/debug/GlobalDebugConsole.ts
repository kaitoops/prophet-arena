/**
 * 全局调试控制台
 * 整合所有调试工具，提供统一的调试接口
 */

import VisualizationStateAnalyzer from './VisualizationStateAnalyzer';
import SmartVisualizationDebugger from './SmartVisualizationDebugger';
import PageStateCapture from './PageStateCapture';
import ApiUsageDiagnostics from './ApiUsageDiagnostics';
import VisualRefresherDebug from './VisualRefresherDebug';

class GlobalDebugConsole {
  private static instance: GlobalDebugConsole;

  static getInstance(): GlobalDebugConsole {
    if (!GlobalDebugConsole.instance) {
      GlobalDebugConsole.instance = new GlobalDebugConsole();
    }
    return GlobalDebugConsole.instance;
  }

  /**
   * 显示所有可用的调试命令
   */
  help() {
    console.log(
      "==================================================\n" +
      "           Visualization Debug Console\n" +
      "==================================================\n\n" +
      "Basic Debug Commands:\n" +
      "--------------------------------------------------\n" +
      "• debug.help()                    - Show this help\n" +
      "• debug.status()                  - Quick status check\n" +
      "• debug.fix()                     - One-click smart fix\n" +
      "• debug.analyze()                 - Detailed state analysis\n" +
      "• debug.lookAtPage()              - AI view page state\n\n" +
      "Professional Debug Commands:\n" +
      "--------------------------------------------------\n" +
      "• debug.fullTest()                - Run full diagnostic test\n" +
      "• debug.refreshActions()          - Force re-extract Action relations\n" +
      "• debug.createEntities()          - Create default entity nodes\n" +
      "• debug.resetRefresher()          - Reset VisualRefresher\n\n" +
      "Report Generation Commands:\n" +
      "--------------------------------------------------\n" +
      "• debug.report()                  - Generate state report\n" +
      "• debug.textReport()              - Generate text report\n" +
      "• debug.pageReport()              - Generate page state report\n\n" +
      "Quick Fix Commands:\n" +
      "--------------------------------------------------\n" +
      "• debug.quickFix()                - Quick fix empty modules\n" +
      "• debug.emergency()               - Emergency fix mode\n\n" +
      "API Diagnostic Commands:\n" +
      "--------------------------------------------------\n" +
      "• debug.apiStatus()               - Check API usage status\n" +
      "• debug.apiFix()                  - Fix API usage issues\n" +
      "• debug.syncApiKey()              - Force sync API key\n" +
      "• debug.apiReport()               - Generate API usage report\n\n" +
      "Tips:\n" +
      "• If you see \"5 empty modules\", run: debug.fix()\n" +
      "• For detailed analysis, run: debug.fullTest()\n" +
      "• To see how AI \"views\" the page, run: debug.lookAtPage()"
    );
  }

  /**
   * 快速状态检查
   */
  status() {
    console.log('🔍 执行快速状态检查...');
    const pageCapture = PageStateCapture.getInstance();
    return pageCapture.generateQuickDiagnosis();
  }

  /**
   * 一键智能修复
   */
  async fix() {
    console.log('🚀 启动一键智能修复...');
    const smartDebugger = SmartVisualizationDebugger.getInstance();
    const result = await smartDebugger.diagnoseAndFix();
    
    console.log('\n🎯 修复结果总结:');
    console.log('成功:', result.applied.length, '项');
    console.log('失败:', result.failed.length, '项');
    console.log('需手动:', result.needsManualIntervention.length, '项');
    
    // 显示最终状态
    this.status();
    
    return result;
  }

  /**
   * 详细状态分析
   */
  analyze() {
    console.log('📊 执行详细状态分析...');
    const analyzer = VisualizationStateAnalyzer.getInstance();
    return analyzer.printDiagnosticReport();
  }

  /**
   * AI查看页面状态
   */
  lookAtPage() {
    console.log('🤖 AI正在查看页面...');
    const pageCapture = PageStateCapture.getInstance();
    return pageCapture.aiLookAtPage();
  }

  /**
   * 运行完整诊断测试
   */
  async fullTest() {
    console.log('🧪 开始完整诊断测试...');
    const smartDebugger = SmartVisualizationDebugger.getInstance();
    return await smartDebugger.runComprehensiveTest();
  }

  /**
   * 快速修复空模块问题
   */
  async quickFix() {
    console.log('⚡ 快速修复空模块问题...');
    const smartDebugger = SmartVisualizationDebugger.getInstance();
    return await smartDebugger.quickFixEmptyModules();
  }

  /**
   * 紧急修复模式（重置一切）
   */
  emergency() {
    console.log('🚨 启动紧急修复模式...');
    console.log('⚠️ 这将重置所有可视化状态！');
    
    try {
      // 重置所有状态
      const { useModelStore } = require('../model/Model');
      const { VisualRefresher } = require('../model/prompts/textExtractors/VisualRefresher');
      
      useModelStore.getState().setActionEdges([]);
      useModelStore.getState().setEntityNodes([]);
      useModelStore.getState().setLocationNodes([]);
      VisualRefresher.getInstance().reset();
      
      console.log('✅ 紧急重置完成，请重新启动可视化功能');
      
      // 然后尝试智能修复
      setTimeout(async () => {
        await this.fix();
      }, 1000);
      
    } catch (error) {
      console.error('❌ 紧急修复失败:', error);
    }
  }

  /**
   * 生成状态报告
   */
  report() {
    const analyzer = VisualizationStateAnalyzer.getInstance();
    return analyzer.generateStateReport();
  }

  /**
   * 生成文本版报告
   */
  textReport() {
    const analyzer = VisualizationStateAnalyzer.getInstance();
    return analyzer.generateTextReport();
  }

  /**
   * 生成页面状态报告
   */
  pageReport() {
    const pageCapture = PageStateCapture.getInstance();
    return pageCapture.capturePageState();
  }

  /**
   * 检查API使用状态
   */
  async apiStatus() {
    console.log('🔌 检查API使用状态...');
    const apiDiag = ApiUsageDiagnostics.getInstance();
    return await apiDiag.diagnoseApiUsage();
  }

  /**
   * 修复API使用问题
   */
  async apiFix() {
    console.log('🔧 修复API使用问题...');
    const apiDiag = ApiUsageDiagnostics.getInstance();
    return await apiDiag.diagnoseAndFixApiUsage();
  }

  /**
   * 强制同步API密钥
   */
  syncApiKey() {
    console.log('🔄 强制同步API密钥...');
    try {
      const result = (window as any).apiKeySyncManager.forceSyncAll();
      console.log(`✅ API密钥同步${result ? '成功' : '失败'}");
      return result;
    } catch (error) {
      console.error('❌ API密钥同步失败:', error);
      return false;
    }
  }

  /**
   * 生成API使用报告
   */
  apiReport() {
    console.log('📊 生成API使用报告...');
    const apiDiag = ApiUsageDiagnostics.getInstance();
    const report = apiDiag.generateApiUsageReport();
    console.log(report);
    return report;
  }

  /**
   * 创建默认实体节点
   */
  createEntities() {
    console.log('👥 创建默认实体节点...');
    try {
      const { useModelStore } = require('../model/Model');
      
      const defaultEntities = [
        {
          id: 'entity_debug_1',
          position: { x: 150, y: 150 },
          data: {
            name: '调试人物A',
            emoji: '👤',
            properties: [
              { name: 'importance', value: 8 },
              { name: 'influence', value: 7 }
            ]
          }
        },
        {
          id: 'entity_debug_2', 
          position: { x: 350, y: 150 },
          data: {
            name: '调试人物B',
            emoji: '🧑',
            properties: [
              { name: 'importance', value: 6 },
              { name: 'influence', value: 5 }
            ]
          }
        }
      ];

      useModelStore.getState().setEntityNodes(defaultEntities);
      console.log('✅ 已创建调试实体节点');
    } catch (error) {
      console.error('❌ 创建实体节点失败:', error);
    }
  }

  /**
   * 重置VisualRefresher
   */
  resetRefresher() {
    console.log('🔄 重置VisualRefresher...');
    try {
      const { VisualRefresher } = require('../model/prompts/textExtractors/VisualRefresher');
      const refresher = VisualRefresher.getInstance();
      refresher.reset();
      refresher.onUpdate = () => console.log('📡 VisualRefresher更新');
      refresher.onRefreshDone = () => console.log('✅ VisualRefresher完成');
      console.log('✅ VisualRefresher已重置');
    } catch (error) {
      console.error('❌ VisualRefresher重置失败:', error);
    }
  }

  /**
   * 显示版本信息
   */
  version() {
    console.log(
      "Visualization Debug Console v1.0.0\n" +
      "==================================================\n" +
      "Features:\n" +
      "• Smart state analysis\n" +
      "• Automatic problem fixing\n" +
      "• AI page recognition\n" +
      "• One-click fix for empty modules\n" +
      "• Detailed diagnostic reports\n" +
      "=================================================="
    );
  }

  /**
   * 初始化调试控制台
   */
  init() {
    console.log(
      "Visualization Debug Console Started!\n" +
      "==================================================\n" +
      "Quick Start:\n" +
      "• See empty modules? Type: debug.fix()\n" +
      "• Need detailed analysis? Type: debug.fullTest()\n" +
      "• View all commands? Type: debug.help()\n\n" +
      "Global Access: window.debug or just debug\n" +
      "=================================================="
    );
  }
}

// 创建全局实例
const debugConsole = GlobalDebugConsole.getInstance();

// 挂载到全局对象
(window as any).debug = debugConsole;
(window as any).GlobalDebugConsole = GlobalDebugConsole;

// 自动初始化
debugConsole.init();

export default GlobalDebugConsole;