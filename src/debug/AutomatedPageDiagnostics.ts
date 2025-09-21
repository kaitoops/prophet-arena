/**
 * 自动化页面诊断系统
 * 模拟用户操作流程并自动进行智能诊断和修复
 */

import VisualizationStateAnalyzer from './VisualizationStateAnalyzer';
import SmartVisualizationDebugger from './SmartVisualizationDebugger';
import PageStateCapture from './PageStateCapture';

export class AutomatedPageDiagnostics {
  private static instance: AutomatedPageDiagnostics;
  private monitoringInterval: NodeJS.Timeout | null = null;
  private lastDiagnosisTime = 0;
  private diagnosisHistory: Array<{
    timestamp: string;
    page: string;
    issues: string[];
    fixed: boolean;
  }> = [];

  static getInstance(): AutomatedPageDiagnostics {
    if (!AutomatedPageDiagnostics.instance) {
      AutomatedPageDiagnostics.instance = new AutomatedPageDiagnostics();
    }
    return AutomatedPageDiagnostics.instance;
  }

  /**
   * 开始自动监控页面状态
   */
  startAutoMonitoring() {
    console.log('🤖 启动自动化页面诊断监控...');
    
    // 立即执行一次诊断
    this.performPageDiagnosis();
    
    // 每30秒检查一次页面状态
    this.monitoringInterval = setInterval(() => {
      this.performPageDiagnosis();
    }, 30000);
    
    // 监听页面变化事件
    this.setupPageChangeListeners();
    
    console.log('✅ 自动化监控已启动，每30秒检查一次页面状态');
  }

  /**
   * 停止自动监控
   */
  stopAutoMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
      console.log('🛑 自动化监控已停止');
    }
  }

  /**
   * 执行页面诊断
   */
  async performPageDiagnosis(): Promise<void> {
    const now = Date.now();
    
    // 防止频繁诊断
    if (now - this.lastDiagnosisTime < 10000) {
      return;
    }
    
    this.lastDiagnosisTime = now;
    
    try {
      console.log('\n🔍 执行自动化页面诊断...');
      
      // 1. 识别当前页面
      const currentPage = this.identifyCurrentPage();
      console.log(`📍 当前页面: ${currentPage}`);
      
      // 2. 根据页面类型执行相应诊断
      switch (currentPage) {
        case 'launcher':
          await this.diagnoseLauncherPage();
          break;
        case 'newsConverter':
          await this.diagnoseNewsConverterPage();
          break;
        case 'visualization':
          await this.diagnoseVisualizationPage();
          break;
        default:
          console.log('ℹ️ 未识别的页面类型，跳过诊断');
      }
      
    } catch (error) {
      console.error('❌ 页面诊断过程中出错:', error);
    }
  }

  /**
   * 识别当前页面类型
   */
  private identifyCurrentPage(): string {
    const hash = window.location.hash;
    const pathname = window.location.pathname;
    
    if (hash.includes('/free-form')) {
      return 'visualization';
    } else if (hash.includes('/') || pathname === '/') {
      // 检查是否在时事故事化界面
      const newsConverter = document.querySelector('[data-testid="news-converter"]') || 
                           document.querySelector('.news-to-story') ||
                           document.querySelector('button:contains("转换为故事")');
      if (newsConverter) {
        return 'newsConverter';
      }
      return 'launcher';
    }
    
    return 'unknown';
  }

  /**
   * 诊断启动页面
   */
  private async diagnoseLauncherPage(): Promise<void> {
    console.log('🏠 诊断启动页面...');
    
    // 检查API密钥状态
    try {
      const { ApiKeyStorage } = await import('../utils/ApiKeyStorage');
      const apiKey = ApiKeyStorage.getApiKey();
      
      if (!apiKey) {
        console.log('⚠️ 发现问题: 未设置API密钥');
        this.recordDiagnosis('launcher', ['未设置API密钥'], false);
        this.suggestUserAction('请先设置您的OpenAI API密钥');
      } else {
        console.log('✅ API密钥已设置');
      }
    } catch (error) {
      console.log('⚠️ 无法检查API密钥状态');
    }
  }

  /**
   * 诊断时事故事化页面
   */
  private async diagnoseNewsConverterPage(): Promise<void> {
    console.log('📰 诊断时事故事化页面...');
    
    const issues: string[] = [];
    
    // 检查是否有输入框
    const inputElement = document.querySelector('input[type="text"]') || 
                        document.querySelector('textarea') ||
                        document.querySelector('[placeholder*="关键词"]');
    
    if (!inputElement) {
      issues.push('未找到输入框');
    }
    
    // 检查是否有转换按钮
    const convertButton = document.querySelector('button:contains("转换")') ||
                         document.querySelector('button:contains("生成")') ||
                         document.querySelector('[data-testid="convert-button"]');
    
    if (!convertButton) {
      issues.push('未找到转换按钮');
    }
    
    if (issues.length > 0) {
      console.log('⚠️ 时事故事化页面问题:', issues);
      this.recordDiagnosis('newsConverter', issues, false);
    } else {
      console.log('✅ 时事故事化页面状态正常');
    }
  }

  /**
   * 诊断可视化页面
   */
  private async diagnoseVisualizationPage(): Promise<void> {
    console.log('🎨 诊断可视化页面...');
    
    // 等待页面加载完成
    await this.waitForPageLoad();
    
    try {
      // 使用我们的AI诊断系统
      const pageCapture = PageStateCapture.getInstance();
      const aiReport = pageCapture.aiLookAtPage();
      
      // 分析AI报告，查找问题
      const hasEmptyModules = aiReport.includes('空模块') || 
                             aiReport.includes('孤立的节点') ||
                             aiReport.includes('没有连接');
      
      const hasNoActions = aiReport.includes('Action关系: 0个') ||
                          aiReport.includes('没有Action关系');
      
      if (hasEmptyModules || hasNoActions) {
        console.log('🎯 检测到可视化问题：显示空模块或缺少Action关系');
        
        // 自动尝试修复
        const shouldFix = await this.askUserForPermission(
          '检测到可视化图显示空模块问题，是否需要自动修复？'
        );
        
        if (shouldFix) {
          await this.attemptAutoFix();
        }
      } else {
        console.log('✅ 可视化页面状态正常');
      }
      
    } catch (error) {
      console.error('❌ 可视化页面诊断失败:', error);
      this.recordDiagnosis('visualization', ['诊断系统错误'], false);
    }
  }

  /**
   * 尝试自动修复
   */
  private async attemptAutoFix(): Promise<void> {
    console.log('🔧 开始自动修复...');
    
    try {
      const smartDebugger = SmartVisualizationDebugger.getInstance();
      const result = await smartDebugger.quickFixEmptyModules();
      
      if (result) {
        console.log('🎉 自动修复成功！');
        this.recordDiagnosis('visualization', ['空模块问题'], true);
        
        // 修复后再次诊断确认
        setTimeout(() => {
          const pageCapture = PageStateCapture.getInstance();
          const postFixReport = pageCapture.generateQuickDiagnosis();
          console.log('📊 修复后状态检查:', postFixReport);
        }, 2000);
        
      } else {
        console.log('⚠️ 自动修复未完全成功');
        this.recordDiagnosis('visualization', ['自动修复失败'], false);
        this.suggestManualFix();
      }
      
    } catch (error) {
      console.error('❌ 自动修复过程中出错:', error);
      this.recordDiagnosis('visualization', ['修复过程出错'], false);
      this.suggestManualFix();
    }
  }

  /**
   * 询问用户是否需要修复
   */
  private async askUserForPermission(message: string): Promise<boolean> {
    console.log(`❓ ${message}`);
    console.log('💡 您可以在控制台输入以下命令进行操作:');
    console.log('  • autoFix.performFix() - 执行自动修复');
    console.log('  • autoFix.skipFix() - 跳过修复');
    console.log('  • debug.fix() - 手动修复');
    
    // 设置用户响应标志
    (window as any).autoFix = {
      performFix: () => {
        (window as any).userFixDecision = true;
        console.log('✅ 用户选择执行自动修复');
        return true;
      },
      skipFix: () => {
        (window as any).userFixDecision = false;
        console.log('⏭️ 用户选择跳过修复');
        return false;
      }
    };
    
    // 默认10秒后自动执行修复
    return new Promise((resolve) => {
      let countdown = 10;
      const countdownInterval = setInterval(() => {
        if ((window as any).userFixDecision !== undefined) {
          clearInterval(countdownInterval);
          const decision = (window as any).userFixDecision;
          delete (window as any).userFixDecision;
          resolve(decision);
          return;
        }
        
        if (countdown <= 0) {
          clearInterval(countdownInterval);
          console.log('⏰ 超时，自动执行修复');
          resolve(true);
          return;
        }
        
        console.log(`⏳ 将在 ${countdown} 秒后自动执行修复...`);
        countdown--;
      }, 1000);
    });
  }

  /**
   * 建议手动修复
   */
  private suggestManualFix(): void {
    console.log('\n🛠️ 建议手动修复步骤:');
    console.log('1. 在控制台输入: debug.fullTest()');
    console.log('2. 查看详细诊断报告');
    console.log('3. 根据建议执行修复操作');
    console.log('4. 或尝试: debug.emergency() 进行紧急重置');
  }

  /**
   * 建议用户操作
   */
  private suggestUserAction(message: string): void {
    console.log(`💡 建议: ${message}`);
  }

  /**
   * 等待页面加载完成
   */
  private async waitForPageLoad(): Promise<void> {
    return new Promise((resolve) => {
      if (document.readyState === 'complete') {
        setTimeout(resolve, 1000); // 额外等待1秒确保React组件加载
      } else {
        window.addEventListener('load', () => {
          setTimeout(resolve, 1000);
        });
      }
    });
  }

  /**
   * 设置页面变化监听器
   */
  private setupPageChangeListeners(): void {
    // 监听hash变化
    window.addEventListener('hashchange', () => {
      console.log('📍 页面导航变化，执行诊断...');
      setTimeout(() => {
        this.performPageDiagnosis();
      }, 2000); // 等待页面加载
    });
    
    // 监听DOM变化
    const observer = new MutationObserver((mutations) => {
      const significantChange = mutations.some(mutation => 
        mutation.type === 'childList' && mutation.addedNodes.length > 0
      );
      
      if (significantChange) {
        // 延迟诊断，避免频繁触发
        setTimeout(() => {
          this.performPageDiagnosis();
        }, 3000);
      }
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  /**
   * 记录诊断历史
   */
  private recordDiagnosis(page: string, issues: string[], fixed: boolean): void {
    this.diagnosisHistory.push({
      timestamp: new Date().toISOString(),
      page,
      issues,
      fixed
    });
    
    // 只保留最近10条记录
    if (this.diagnosisHistory.length > 10) {
      this.diagnosisHistory = this.diagnosisHistory.slice(-10);
    }
  }

  /**
   * 获取诊断历史
   */
  getDiagnosisHistory(): Array<any> {
    return this.diagnosisHistory;
  }

  /**
   * 生成诊断报告
   */
  generateReport(): string {
    let report = '\n📋 自动化诊断报告\n';
    report += '='.repeat(50) + '\n';
    
    if (this.diagnosisHistory.length === 0) {
      report += '暂无诊断记录\n';
    } else {
      this.diagnosisHistory.forEach((record, index) => {
        report += `\n${index + 1}. ${record.timestamp}\n`;
        report += `   页面: ${record.page}\n`;
        report += `   问题: ${record.issues.join(', ') || '无'}\n`;
        report += `   已修复: ${record.fixed ? '是' : '否'}\n`;
      });
    }
    
    report += '\n='.repeat(50);
    console.log(report);
    return report;
  }
}

// 挂载到全局对象
(window as any).AutomatedPageDiagnostics = AutomatedPageDiagnostics;
(window as any).autoDiag = AutomatedPageDiagnostics.getInstance();

// 自动启动监控
const autoDiag = AutomatedPageDiagnostics.getInstance();
autoDiag.startAutoMonitoring();

console.log('\n🤖 自动化页面诊断系统已启动！');
console.log('💡 使用方法:');
console.log('  • autoDiag.generateReport() - 查看诊断报告');
console.log('  • autoDiag.performPageDiagnosis() - 手动执行诊断');
console.log('  • autoDiag.stopAutoMonitoring() - 停止自动监控');

export default AutomatedPageDiagnostics;