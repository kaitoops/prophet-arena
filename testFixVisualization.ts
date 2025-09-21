/**
 * 测试修复可视化问题的脚本
 */

// 模拟浏览器环境
declare const window: any;

async function runTest() {
  console.log('🧪 开始测试可视化修复...');
  
  try {
    // 检查必要的对象是否存在
    if (typeof window.FixVisualizationIssues === 'undefined') {
      console.error('❌ FixVisualizationIssues 未定义');
      return;
    }
    
    // 运行诊断和修复
    console.log('🔍 运行诊断和修复...');
    const result = await window.FixVisualizationIssues.diagnoseAndFix();
    
    console.log('📊 修复结果:', result);
    
    if (result.success) {
      console.log('✅ 测试通过！');
    } else {
      console.log('❌ 测试失败:', result.message);
    }
  } catch (error) {
    console.error('❌ 测试过程中出错:', error);
  }
}

// 如果直接运行此脚本，则执行测试
if (typeof window !== 'undefined') {
  // 在浏览器环境中，直接运行
  runTest();
} else if (require.main === module) {
  // 在Node.js环境中，需要模拟浏览器环境
  console.log('⚠️  此测试需要在浏览器环境中运行');
}

export { runTest };