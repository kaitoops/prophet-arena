/**
 * 社会时事分析工作流集成测试
 * 验证完整的分析流程
 */

import { SocialNewsAnalysisService, SocialNewsAnalysisResult } from '../../src/services/SocialNewsAnalysisService';

// Mock the OpenAI client to avoid actual API calls
jest.mock('openai', () => {
  return {
    default: jest.fn().mockImplementation(() => {
      return {
        chat: {
          completions: {
            create: jest.fn().mockResolvedValue({
              choices: [{
                message: {
                  content: JSON.stringify({
                    entities: [
                      { name: "测试概念", type: "abstract", context: "测试句子", isAbstract: true }
                    ],
                    relations: [
                      { source: "测试概念", target: "测试概念", type: "associated", evidence: "测试句子", confidence: 0.8 }
                    ]
                  })
                }
              }]
            })
          }
        }
      };
    })
  };
});

describe('Social News Analysis Workflow Integration Tests', () => {
  let service: SocialNewsAnalysisService;

  beforeAll(() => {
    service = SocialNewsAnalysisService.getInstance();
    // Mock the API key validation to always return true for testing
    (service as any).isInitialized = true;
  });

  describe('Complete Analysis Workflow', () => {
    it('should process text and generate complete analysis result', async () => {
      // Arrange
      const inputText = `
        极端女权主义在网络上引发了激烈争议。一些网络暴民对持不同观点的人进行了言语攻击，
        这种网络暴力行为体现了当代社会价值观的深层矛盾。专家认为需要理性讨论，避免极端化。
      `;

      // Act
      const result: SocialNewsAnalysisResult = await service.processSocialNews(inputText);

      // Assert
      // Check that all required fields are present
      expect(result).toHaveProperty('concepts');
      expect(result).toHaveProperty('relations');
      expect(result).toHaveProperty('graph');
      expect(result).toHaveProperty('summary');
      expect(result).toHaveProperty('originalText');
      expect(result).toHaveProperty('processedSentences');

      // Check that concepts were extracted
      expect(result.concepts.length).toBeGreaterThan(0);

      // Check that abstract concepts were identified
      const abstractConcepts = result.concepts.filter(c => c.type === 'abstract');
      expect(abstractConcepts.length).toBeGreaterThan(0);

      // Check that relations were extracted
      expect(result.relations.length).toBeGreaterThanOrEqual(0);

      // Check that graph was built
      expect(result.graph.nodes.length).toBeGreaterThan(0);
      expect(result.graph.edges.length).toBeGreaterThanOrEqual(0);

      // Check that summary contains required information
      expect(result.summary.totalConcepts).toBe(result.concepts.length);
      expect(result.summary.abstractConcepts).toBe(abstractConcepts.length);
      expect(result.summary.totalRelations).toBe(result.relations.length);
      expect(result.summary.keyInsights.length).toBeGreaterThan(0);

      // Check that original text is preserved
      expect(result.originalText).toBe(inputText.trim());

      // Check that sentences were processed
      expect(result.processedSentences.length).toBeGreaterThan(0);
    });

    it('should handle complex text with multiple abstract concepts', async () => {
      // Arrange
      const inputText = `
        社会焦虑在当代青年中普遍存在，这与网络文化的快速变化和信息过载有关。
        舆论操控现象使得公众难以形成独立判断，而道德绑架行为进一步加剧了社会分化。
        键盘侠和网络喷子的言论虽然看似微不足道，但集体行为往往产生巨大影响。
      `;

      // Act
      const result: SocialNewsAnalysisResult = await service.processSocialNews(inputText);

      // Assert
      expect(result.concepts.length).toBeGreaterThan(0);
      expect(result.relations.length).toBeGreaterThanOrEqual(0);
      expect(result.graph.nodes.length).toBeGreaterThan(0);
      expect(result.summary.keyInsights.length).toBeGreaterThan(0);

      // Verify that multiple abstract concepts were identified
      const abstractConcepts = result.concepts.filter(c => c.type === 'abstract');
      expect(abstractConcepts.length).toBeGreaterThan(1);
    });

    it('should generate meaningful key insights', async () => {
      // Arrange
      const inputText = '网络暴力行为引发了社会广泛关注。';

      // Act
      const result: SocialNewsAnalysisResult = await service.processSocialNews(inputText);

      // Assert
      expect(result.summary.keyInsights.length).toBeGreaterThan(0);

      // Check that insights contain relevant information
      const insights = result.summary.keyInsights;
      const hasAbstractConceptInsight = insights.some(insight => 
        insight.includes('抽象概念') || insight.includes('概念')
      );
      
      expect(hasAbstractConceptInsight).toBe(true);
    });

    it('should maintain consistency between concepts, relations, and graph', async () => {
      // Arrange
      const inputText = '极端女权主义与网络暴力之间存在复杂关系。';

      // Act
      const result: SocialNewsAnalysisResult = await service.processSocialNews(inputText);

      // Assert
      // Check that graph nodes correspond to concepts
      const conceptIds = result.concepts.map(c => c.id);
      const graphNodeIds = result.graph.nodes.map(n => n.id);
      expect(conceptIds.sort()).toEqual(graphNodeIds.sort());

      // Check that graph edges correspond to relations
      const relationSourceTargetPairs = result.relations.map(r => `${r.sourceId}-${r.targetId}`);
      const graphEdgeSourceTargetPairs = result.graph.edges.map(e => `${e.source}-${e.target}`);
      
      // All graph edges should correspond to relations (but not necessarily vice versa)
      graphEdgeSourceTargetPairs.forEach(pair => {
        expect(relationSourceTargetPairs).toContain(pair);
      });
    });
  });

  describe('Performance and Error Handling', () => {
    it('should handle empty input gracefully', async () => {
      // Arrange
      const inputText = '';

      // Act
      const result: SocialNewsAnalysisResult = await service.processSocialNews(inputText);

      // Assert
      expect(result).toBeDefined();
      expect(result.concepts).toBeDefined();
      expect(result.relations).toBeDefined();
      expect(result.graph).toBeDefined();
      expect(result.summary).toBeDefined();
    });

    it('should handle very long input text', async () => {
      // Arrange
      const inputText = '这是一个测试句子。'.repeat(100);

      // Act
      const resultPromise = service.processSocialNews(inputText);

      // Assert
      await expect(resultPromise).resolves.toBeDefined();
    }, 15000); // Increase timeout for long text processing

    it('should provide consistent results for the same input', async () => {
      // Arrange
      const inputText = '网络暴力现象值得关注。';
      
      // Act
      const result1: SocialNewsAnalysisResult = await service.processSocialNews(inputText);
      const result2: SocialNewsAnalysisResult = await service.processSocialNews(inputText);

      // Assert
      // While exact results may vary due to AI randomness, basic structure should be similar
      expect(result1.concepts.length).toBe(result2.concepts.length);
      expect(result1.relations.length).toBe(result2.relations.length);
      expect(result1.graph.nodes.length).toBe(result2.graph.nodes.length);
      expect(result1.graph.edges.length).toBe(result2.graph.edges.length);
    });
  });
});