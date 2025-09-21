/**
 * 端到端测试脚本
 * 模拟完整的用户操作流程并验证修复效果
 */

// 模拟浏览器环境
const puppeteer = require('puppeteer');
const fs = require('fs');

async function runE2ETest() {
  console.log('🚀 开始端到端测试...');
  
  let browser;
  try {
    // 启动浏览器
    browser = await puppeteer.launch({
      headless: false, // 显示浏览器窗口以便观察
      slowMo: 50, // 减慢操作速度以便观察
      args: ['--start-maximized']
    });
    
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    
    // 1. 访问首页
    console.log('📍 访问首页...');
    await page.goto('http://localhost:5173');
    await page.waitForTimeout(3000);
    
    // 2. 检查页面标题
    const title = await page.title();
    console.log(`📄 页面标题: ${title}`);
    
    // 3. 模拟设置API密钥（如果需要）
    // 这里需要根据实际页面结构调整选择器
    /*
    const apiKeyInput = await page.$('input[type="password"]');
    if (apiKeyInput) {
      console.log('🔑 设置API密钥...');
      await apiKeyInput.type('sk-你的API密钥');
      const saveButton = await page.$('button:contains("保存")');
      if (saveButton) {
        await saveButton.click();
        await page.waitForTimeout(2000);
      }
    }
    */
    
    // 4. 点击时事故事化按钮
    console.log('📰 进入时事故事化...');
    // 根据实际页面结构调整选择器
    const newsButton = await page.$('button:contains("时事故事化")') || 
                      await page.$('a[href*="news"]') ||
                      await page.$('[data-testid="news-story-button"]');
    
    if (newsButton) {
      await newsButton.click();
      await page.waitForTimeout(3000);
    } else {
      console.log('⚠️ 未找到时事故事化按钮');
    }
    
    // 5. 输入测试关键词
    console.log('⌨️ 输入测试关键词...');
    const inputField = await page.$('input[type="text"]') || 
                      await page.$('textarea') ||
                      await page.$('[placeholder*="关键词"]');
    
    if (inputField) {
      await inputField.type('人工智能发展 技术创新 专家质疑');
      await page.waitForTimeout(1000);
    } else {
      console.log('⚠️ 未找到输入框');
    }
    
    // 6. 点击转换按钮
    console.log('🔄 点击转换按钮...');
    const convertButton = await page.$('button:contains("转换")') ||
                         await page.$('button:contains("生成")') ||
                         await page.$('[data-testid="convert-button"]');
    
    if (convertButton) {
      await convertButton.click();
      console.log('⏳ 等待转换完成...');
      await page.waitForTimeout(5000); // 等待转换完成
    } else {
      console.log('⚠️ 未找到转换按钮');
    }
    
    // 7. 点击进入可视化写作
    console.log('🎨 进入可视化写作...');
    const visualizeButton = await page.$('button:contains("可视化")') ||
                           await page.$('button:contains("进入")') ||
                           await page.$('a[href*="free-form"]');
    
    if (visualizeButton) {
      await visualizeButton.click();
      await page.waitForTimeout(5000); // 等待页面加载
    } else {
      console.log('⚠️ 未找到进入可视化按钮');
    }
    
    // 8. 检查可视化页面状态
    console.log('🔍 检查可视化页面状态...');
    const currentUrl = page.url();
    console.log(`🌐 当前URL: ${currentUrl}`);
    
    // 等待React组件加载
    await page.waitForTimeout(3000);
    
    // 9. 执行AI诊断
    console.log('🤖 执行AI诊断...');
    try {
      // 在页面中执行JavaScript代码
      const diagnosisResult = await page.evaluate(() => {
        if (typeof window !== 'undefined' && window.PageStateCapture) {
          const capture = window.PageStateCapture.getInstance();
          return capture.aiLookAtPage();
        }
        return '诊断系统未加载';
      });
      
      console.log('📊 AI诊断结果:');
      console.log(diagnosisResult);
      
      // 检查是否有空模块问题
      const hasEmptyModules = diagnosisResult.includes('空模块') || 
                             diagnosisResult.includes('孤立的节点');
      
      if (hasEmptyModules) {
        console.log('🎯 检测到空模块问题，尝试自动修复...');
        
        // 执行自动修复
        const fixResult = await page.evaluate(async () => {
          if (typeof window !== 'undefined' && window.SmartVisualizationDebugger) {
            const debuggerInstance = window.SmartVisualizationDebugger.getInstance();
            return await debuggerInstance.quickFixEmptyModules();
          }
          return false;
        });
        
        console.log(`🔧 修复结果: ${fixResult ? '成功' : '失败'}`);
        
        // 修复后再次检查
        await page.waitForTimeout(3000);
        const postFixResult = await page.evaluate(() => {
          if (typeof window !== 'undefined' && window.PageStateCapture) {
            const capture = window.PageStateCapture.getInstance();
            return capture.generateQuickDiagnosis();
          }
          return '诊断系统未加载';
        });
        
        console.log('📊 修复后状态:');
        console.log(postFixResult);
      } else {
        console.log('✅ 可视化状态正常');
      }
      
    } catch (error) {
      console.error('❌ AI诊断执行失败:', error);
    }
    
    // 10. 截图保存结果
    console.log('📸 保存测试截图...');
    await page.screenshot({ 
      path: 'test-result.png',
      fullPage: true
    });
    
    console.log('✅ 端到端测试完成！');
    
  } catch (error) {
    console.error('❌ 测试过程中出错:', error);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// 如果直接运行此脚本，则执行测试
if (require.main === module) {
  runE2ETest().catch(console.error);
}

module.exports = { runE2ETest };