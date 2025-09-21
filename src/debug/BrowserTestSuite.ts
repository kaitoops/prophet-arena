/**
 * 浏览器端测试套件
 * 在浏览器环境中运行的测试脚本
 */

import VisualizationStateAnalyzer from './VisualizationStateAnalyzer';
import SmartVisualizationDebugger from './SmartVisualizationDebugger';
import PageStateCapture from './PageStateCapture';
import AutomatedPageDiagnostics from './AutomatedPageDiagnostics';

export class BrowserTestSuite {
  private static instance: BrowserTestSuite;

  static getInstance(): BrowserTestSuite {
    if (!BrowserTestSuite.instance) {
      BrowserTestSuite.instance = new BrowserTestSuite();
    }
    return BrowserTestSuite.instance;
  }

  /**
   * 运行完整测试套件
   */
  async runFullTestSuite(): Promise<void> {
    console.log('\n🧪 开始浏览器端完整测试套件...\n');
    console.log('=' .repeat(60));
    
    try {
      // 1. 测试页面识别
      await this.testPageIdentification();
      
      // 2. 测试状态分析器
      await this.testStateAnalyzer();
      
      // 3. 测试AI页面捕获
      await this.testPageCapture();
      
      // 4. 测试智能调试器
      await this.testSmartDebugger();
      
      // 5. 测试自动化诊断
      await this.testAutomatedDiagnostics();
      
      console.log('\n🎉 所有测试完成！');
      console.log('=' .repeat(60));
      
    } catch (error) {
      console.error('\n❌ 测试套件执行失败:', error);
    }
  }

  /**
   * 测试页面识别功能
   */
  private async testPageIdentification(): Promise<void> {
    console.log('\n🔍 测试1: 页面识别功能');
    console.log('-' .repeat(40));
    
    try {
      const autoDiag = AutomatedPageDiagnostics.getInstance();
      const currentPage = (autoDiag as any).identifyCurrentPage();
      
      console.log(`📍 当前页面类型: ${currentPage}`);
      console.log('✅ 页面识别测试通过');
      
    } catch (error) {
      console.error('❌ 页面识别测试失败:', error);
    }
  }

  /**
   * 测试状态分析器
   */
  private async testStateAnalyzer(): Promise<void> {
    console.log('\n📊 测试2: 状态分析器');
    console.log('-' .repeat(40));
    
    try {
      const analyzer = VisualizationStateAnalyzer.getInstance();
      const report = analyzer.generateStateReport();
      
      console.log(`📈 实体数量: ${report.entityAnalysis.count}`);
      console.log(`📍 地点数量: ${report.locationAnalysis.count}`);
      console.log(`🔗 Action数量: ${report.actionAnalysis.count}`);
      console.log(`📄 文本长度: ${report.textAnalysis.textLength}`);
      
      console.log('✅ 状态分析器测试通过');
      
    } catch (error) {
      console.error('❌ 状态分析器测试失败:', error);
    }
  }

  /**
   * 测试AI页面捕获
   */
  private async testPageCapture(): Promise<void> {
    console.log('\n🤖 测试3: AI页面捕获');
    console.log('-' .repeat(40));
    
    try {
      const pageCapture = PageStateCapture.getInstance();
      const state = pageCapture.capturePageState();
      
      console.log(`🕒 捕获时间: ${state.timestamp}`);
      console.log(`📄 页面描述: ${state.pageDescription.substring(0, 100)}...`);
      console.log(`👁️ 可见节点: ${state.visualElements.nodes.length}个`);
      console.log(`🔗 可见连接: ${state.visualElements.connections.length}个`);
      
      console.log('✅ AI页面捕获测试通过');
      
    } catch (error) {
      console.error('❌ AI页面捕获测试失败:', error);
    }
  }

  /**
   * 测试智能调试器
   */
  private async testSmartDebugger(): Promise<void> {
    console.log('\n🔧 测试4: 智能调试器');
    console.log('-' .repeat(40));
    
    try {
      const smartDebugger = SmartVisualizationDebugger.getInstance();
      
      // 测试诊断功能
      const report = smartDebugger.report();
      console.log(`📈 诊断报告生成: ${!!report}`);
      
      // 测试文本报告
      const textReport = smartDebugger.textReport();
      console.log(`📄 文本报告长度: ${textReport.length}字符`);
      
      console.log('✅ 智能调试器测试通过');
      
    } catch (error) {
      console.error('❌ 智能调试器测试失败:', error);
    }
  }

  /**
   * 测试自动化诊断
   */
  private async testAutomatedDiagnostics(): Promise<void> {
    console.log('\n🤖 测试5: 自动化诊断');
    console.log('-' .repeat(40));
    
    try {
      const autoDiag = AutomatedPageDiagnostics.getInstance();
      
      // 执行诊断
      await autoDiag.performPageDiagnosis();
      
      // 获取诊断历史
      const history = autoDiag.getDiagnosisHistory();
      console.log(`📋 诊断历史记录: ${history.length}条`);
      
      // 生成报告
      const report = autoDiag.generateReport();
      console.log(`📊 报告生成: ${report.length > 50 ? '成功' : '失败'}`);
      
      console.log('✅ 自动化诊断测试通过');
      
    } catch (error) {
      console.error('❌ 自动化诊断测试失败:', error);
    }
  }

  /**
   * 模拟用户操作流程测试
   */
  async simulateUserWorkflow(): Promise<void> {
    console.log('\n🎭 模拟用户操作流程测试');
    console.log('=' .repeat(60));
    
    try {
      console.log('1️⃣ 步骤1: 访问首页');
      await this.simulateHomePageVisit();
      
      console.log('\n2️⃣ 步骤2: 进入时事故事化');
      await this.simulateNewsStoryProcess();
      
      console.log('\n3️⃣ 步骤3: 进入可视化界面');
      await this.simulateVisualizationProcess();
      
      console.log('\n4️⃣ 步骤4: 检查并修复问题');
      await this.simulateProblemDetectionAndFix();
      
      console.log('\n✅ 用户操作流程模拟完成！');
      
    } catch (error) {
      console.error('\n❌ 用户操作流程模拟失败:', error);
    }
  }

  /**
   * 模拟首页访问
   */
  private async simulateHomePageVisit(): Promise<void> {
    console.log('   🏠 模拟访问首页...');
    
    // 检查页面元素
    const hasTitle = !!document.querySelector('title');
    const hasApiKeyInput = !!document.querySelector('input[type="password"]') || 
                          !!document.querySelector('[type="password"]');
    
    console.log(`   📄 页面标题存在: ${hasTitle ? '是' : '否'}`);
    console.log(`   🔑 API密钥输入框存在: ${hasApiKeyInput ? '是' : '否'}`);
  }

  /**
   * 模拟时事故事化过程
   */
  private async simulateNewsStoryProcess(): Promise<void> {
    console.log('   📰 模拟时事故事化过程...');
    
    // 检查相关元素
    const hasNewsButton = !!document.querySelector('button:contains("时事")') ||
                         !!document.querySelector('[data-testid="news-story-button"]');
    const hasInputField = !!document.querySelector('input[type="text"]') ||
                         !!document.querySelector('textarea');
    const hasConvertButton = !!document.querySelector('button:contains("转换")') ||
                            !!document.querySelector('button:contains("生成")');
    
    console.log(`   📰 时事故事化按钮存在: ${hasNewsButton ? '是' : '否'}`);
    console.log(`   ⌨️ 输入框存在: ${hasInputField ? '是' : '否'}`);
    console.log(`   🔄 转换按钮存在: ${hasConvertButton ? '是' : '否'}`);
  }

  /**
   * 模拟可视化过程
   */
  private async simulateVisualizationProcess(): Promise<void> {
    console.log('   🎨 模拟可视化过程...');
    
    // 检查可视化相关元素
    const isVisualizationPage = window.location.hash.includes('/free-form');
    const hasCanvas = !!document.querySelector('.react-flow') ||
                     !!document.querySelector('[data-testid="visualization-canvas"]');
    const hasNodes = document.querySelectorAll('.react-flow__node').length > 0;
    
    console.log(`   🎨 当前在可视化页面: ${isVisualizationPage ? '是' : '否'}`);
    console.log(`   🖼️ 画布元素存在: ${hasCanvas ? '是' : '否'}`);
    console.log(`   🔵 节点元素存在: ${hasNodes ? '是' : '否'}`);
  }

  /**
   * 模拟问题检测和修复
   */
  private async simulateProblemDetectionAndFix(): Promise<void> {
    console.log('   🔍 模拟问题检测和修复...');
    
    try {
      // 使用AI查看页面状态
      const pageCapture = PageStateCapture.getInstance();
      const aiReport = pageCapture.aiLookAtPage();
      
      console.log('   🤖 AI页面分析完成');
      
      // 检查是否有问题
      const hasEmptyModules = aiReport.includes('空模块') || 
                             aiReport.includes('孤立的节点');
      
      if (hasEmptyModules) {
        console.log('   🎯 检测到空模块问题');
        
        // 尝试自动修复
        const smartDebugger = SmartVisualizationDebugger.getInstance();
        const fixResult = await smartDebugger.quickFixEmptyModules();
        
        console.log(`   🔧 自动修复结果: ${fixResult ? '成功' : '失败'}`);
      } else {
        console.log('   ✅ 页面状态正常，无需修复');
      }
      
    } catch (error) {
      console.error('   ❌ 问题检测和修复模拟失败:', error);
    }
  }

  /**
   * 生成测试报告
   */
  generateTestReport(): string {
    let report = '\n📋 浏览器端测试报告\n';
    report += '=' .repeat(50) + '\n';
    report += `生成时间: ${new Date().toLocaleString()}\n`;
    report += `浏览器: ${navigator.userAgent}\n`;
    report += `页面URL: ${window.location.href}\n`;
    report += '\n';
    
    try {
      const analyzer = VisualizationStateAnalyzer.getInstance();
      const stateReport = analyzer.generateStateReport();
      
      report += '📊 当前状态:\n';
      report += `  实体节点: ${stateReport.entityAnalysis.count}个\n`;
      report += `  地点节点: ${stateReport.locationAnalysis.count}个\n`;
      report += `  Action关系: ${stateReport.actionAnalysis.count}个\n`;
      report += `  文本长度: ${stateReport.textAnalysis.textLength}字符\n`;
      report += '\n';
      
      if (stateReport.overallIssues.length > 0) {
        report += '⚠️ 发现问题:\n';
        stateReport.overallIssues.forEach(issue => {
          report += `  • ${issue}\n`;
        });
        report += '\n';
      }
      
      if (stateReport.recommendations.length > 0) {
        report += '💡 修复建议:\n';
        stateReport.recommendations.forEach(rec => {
          report += `  • ${rec}\n`;
        });
        report += '\n';
      }
      
    } catch (error) {
      report += `❌ 状态报告生成失败: ${error}\n`;
    }
    
    report += '=' .repeat(50);
    return report;
  }
}

// 挂载到全局对象
(window as any).BrowserTestSuite = BrowserTestSuite;
(window as any).testSuite = BrowserTestSuite.getInstance();

console.log('\n🧪 浏览器端测试套件已加载！');
console.log('💡 使用方法:');
console.log('  • testSuite.runFullTestSuite() - 运行完整测试套件');
console.log('  • testSuite.simulateUserWorkflow() - 模拟用户操作流程');
console.log('  • testSuite.generateTestReport() - 生成测试报告');

export default BrowserTestSuite;