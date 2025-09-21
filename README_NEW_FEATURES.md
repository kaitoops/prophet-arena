# 🚀 VisualStoryWriting - 社会时事分析新特性

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![AI Powered](https://img.shields.io/badge/AI-Powered-ff6b6b?logo=openai&logoColor=white)](https://openai.com/)

> **基于AI友好伪代码架构的社会时事智能分析与可视化系统**

## 🌟 核心新特性

### 🧠 社会时事智能分析引擎

**突破性的抽象概念原子化分解技术** - 将复杂的社会概念拆解为可分析的原子单元

``mermaid
graph TD
    A[极端女权] --> B[女权主义]
    A --> C[极端思想]
    A --> D[性别观念]
    A --> E[激进行为]
    
    F[网络暴力] --> G[网络行为]
    F --> H[言语攻击]
    F --> I[集体行动]
    F --> J[匿名性]
    F --> K[网络传播]
```

### 🔍 五大核心分析模块

#### 1️⃣ **文本预处理模块**
- 🔧 智能文本清洗与标准化
- 📝 中文语境下的精准分句
- ⚡ 多语言标点符号处理

#### 2️⃣ **概念提取模块** ⭐ **核心亮点**
- 🤖 **AI驱动 + 规则补充**双重提取策略
- 🧩 **抽象概念原子化分解**：将"极端女权"分解为["女权主义", "极端思想", "性别观念"]
- 📊 支持 **10+ 种抽象概念**自动识别
- 🎯 **智能语义规则**自动分解未知概念

```typescript
// 核心原子化分解示例
"极端女权" → ["女权主义", "极端思想", "性别观念", "激进行为"]
"网络暴力" → ["网络行为", "言语攻击", "集体行动", "匿名性", "网络传播"]
"舆论操控" → ["媒体影响", "信息传播", "公众认知", "议程设置", "舆论引导"]
```

#### 3️⃣ **关系提取模块** 🔗
- 🧠 **智能关系推断**基于原子单元的语义关联
- 📈 支持 **6种关系类型**：因果、时序、对比、关联、矛盾、支持
- 🎨 **30+ 关系指示词**智能识别
- 🔄 **上下文关系分析**多层次置信度评估

#### 4️⃣ **图构建模块** 📊
- 🎨 可视化友好的节点和边格式
- 🎯 自动布局和样式配置
- 💎 抽象概念特殊标记（钻石形状）

#### 5️⃣ **智能洞察生成** 💡
- 📋 **7类智能分析报告**
- 🎯 核心概念识别（连接度分析）
- ⚠️ 争议话题检测
- 📊 关系密度和复杂度评估

## 🎯 技术亮点

### 🔥 AI友好架构设计

基于完整的**AI友好伪代码**架构，确保系统的可扩展性和可维护性：

``typescript
// 主处理流程 - 严格按照伪代码实现
async processSocialNews(text: string): Promise<SocialNewsAnalysisResult> {
  // 步骤1: 文本预处理
  const sentences = this.preprocessText(text);
  
  // 步骤2: 概念提取（包含原子化分解）
  const concepts = await this.extractConcepts(sentences);
  
  // 步骤3: 关系提取（包含抽象关系推断）
  const relations = await this.extractRelations(concepts, sentences);
  
  // 步骤4: 图构建
  const graph = this.buildGraph(concepts, relations);
  
  // 步骤5: 输出格式化与洞察生成
  return this.generateOutput(concepts, relations, graph, text, sentences);
}
```

### ⚡ 性能优化特性

- 🔄 **AI + 规则双重驱动**：确保稳定性和准确性
- 📊 **详细调试日志**：完整的处理流程追踪
- 🛡️ **TypeScript类型安全**：严格的类型定义确保代码质量
- ⚡ **错误恢复机制**：AI失败时自动降级到规则方法

## 📊 分析能力展示

### 🧪 测试案例结果

| 测试案例 | 概念数量 | 抽象概念 | 关系数量 | 处理时间 |
|---------|---------|---------|---------|---------|
| 极端女权争议 | 7个 | 2个 | 105个 | ~8秒 |
| 网络暴力事件 | 7个 | 3个 | 43个 | ~6秒 |
| 价值观冲突 | 5个 | 3个 | 30个 | ~5秒 |

### 📈 分析深度示例

``bash
🧠 发现 2 个抽象概念，包括：极端女权、网络暴力
🔗 识别出 42 个因果关系，显示事件间的逻辑链条
⚠️ 发现 21 个矛盾关系，反映观点分歧与价值冲突
🤝 识别到 21 个支持关系，表示观点认同和立场一致
⚙️ 对 2 个抽象概念进行了原子化分解，平均每个概念包含 4.5 个原子单元
🎯 核心概念包括：极端女权(15连接)、网络暴力(12连接)，在事件中起关键作用
```

## 🎨 可视化展示

### 🔸 概念节点类型
- 🔵 **人物实体**：圆形蓝色节点
- 🟢 **组织机构**：方形绿色节点  
- 🔶 **抽象概念**：钻石红色节点（特色功能）
- 🟡 **事件**：圆形橙色节点

### 🔗 关系连线样式
- 🔴 **因果关系**：红色实线箭头
- 🔵 **时序关系**：蓝色实线箭头
- 🟡 **对比关系**：橙色实线
- 🟢 **关联关系**：绿色实线
- ⚠️ **矛盾关系**：黄色虚线
- 🤝 **支持关系**：青色实线

## 🚀 快速开始

### 📦 安装与运行

```
# 克隆项目
git clone https://github.com/your-username/VisualStoryWriting.git

# 安装依赖
cd VisualStoryWriting
npm install

# 启动开发服务器
npm run dev
```

### 🔑 配置API密钥

1. 获取硅基流动API密钥
2. 在应用顶部的"AI服务配置"区域输入密钥
3. 系统会自动验证并保存（加密存储）

### 🎯 使用示例

``typescript
// 社会时事分析示例
const analysisResult = await socialNewsAnalysisService.processSocialNews(`
  极端女权主义在网络上引发了激烈争议。一些网络暴民对持不同观点的人进行了言语攻击，
  这种网络暴力行为体现了当代社会价值观的深层矛盾。专家认为需要理性讨论，避免极端化。
`);

console.log('分析结果:', {
  概念数量: analysisResult.summary.totalConcepts,
  抽象概念: analysisResult.summary.abstractConcepts,
  关系数量: analysisResult.summary.totalRelations,
  关键洞察: analysisResult.summary.keyInsights
});
```

## 🔬 技术架构

### 🏗️ 系统架构图

``mermaid
graph TB
    A[用户输入] --> B[文本预处理模块]
    B --> C[概念提取模块]
    B --> D[关系提取模块]
    C --> E[原子化分解引擎]
    E --> F[语义关联分析]
    D --> F
    F --> G[图构建模块]
    G --> H[智能洞察生成]
    H --> I[可视化展示]
    
    C -.-> J[AI模型]
    D -.-> J
    C -.-> K[规则引擎]
    D -.-> K
```

### 🛠️ 技术栈

- **前端框架**: React 18 + TypeScript
- **状态管理**: Zustand
- **UI组件**: NextUI
- **图形渲染**: React Flow
- **AI集成**: OpenAI兼容API（硅基流动）
- **数据验证**: Zod
- **构建工具**: Vite

## 📋 应用场景

### 🎯 适用领域

- 📰 **新闻媒体分析**：热点事件的深度解读
- 🏛️ **舆情监控**：社会话题的情感和观点分析  
- 🎓 **学术研究**：社会科学的概念关系研究
- 📊 **市场调研**：消费者态度和行为分析
- 🏢 **企业公关**：品牌形象和危机分析

### 💼 使用案例

1. **热点事件分析**: 快速理解复杂社会事件的各方观点和关系
2. **观点挖掘**: 从文本中提取隐含的价值观和立场
3. **关系网络**: 可视化展示概念间的复杂关系
4. **趋势预测**: 基于概念关系预测可能的发展方向

## 🎉 创新特色

### 🌟 独特优势

1. **首创抽象概念原子化**：业界首个将抽象概念分解为原子单元的系统
2. **AI友好架构**：完全基于伪代码设计，易于理解和扩展
3. **双重提取策略**：AI智能提取 + 规则兜底，确保稳定性
4. **深度语义分析**：不仅识别概念，更分析概念间的深层关系
5. **实时可视化**：边分析边展示，提供即时反馈

### 🔮 未来规划

- 🌐 **多语言支持**：英文、日文等多语言分析
- 🤖 **模型微调**：针对特定领域的定制化分析
- 📊 **批量处理**：支持大规模文本的批量分析
- 🔍 **实时监控**：社交媒体实时舆情分析
- 📈 **趋势预测**：基于历史数据的趋势预测

## 📄 许可证

本项目采用 MIT 许可证，详情请参阅 [LICENSE](LICENSE) 文件。

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！请参阅 [CONTRIBUTING.md](CONTRIBUTING.md) 了解详细信息。

## 📞 联系我们

- 📧 邮箱: visualstorywriting@example.com
- 🐛 问题反馈: [GitHub Issues](https://github.com/your-username/VisualStoryWriting/issues)
- 💬 讨论交流: [GitHub Discussions](https://github.com/your-username/VisualStoryWriting/discussions)

---

⭐ **如果这个项目对您有帮助，请给我们一个星标！** ⭐

![Demo GIF](demo.gif)

*让AI帮助我们更好地理解复杂的社会现象* 🌍✨