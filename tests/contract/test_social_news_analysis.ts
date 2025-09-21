/**
 * 社会时事分析服务合同测试
 * 验证SocialNewsAnalysisService的API合约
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

describe('SocialNewsAnalysisService Contract Tests', () => {
  let service: SocialNewsAnalysisService;

  beforeAll(() => {
    service = SocialNewsAnalysisService.getInstance();
    // Mock the API key validation to always return true for testing
    (service as any).isInitialized = true;
  });

  describe('processSocialNews', () => {
    it('should accept text input and return SocialNewsAnalysisResult', async () => {
      // Arrange
      const inputText = '这是一个测试文本，用于验证社会时事分析功能。';

      // Act & Assert
      await expect(service.processSocialNews(inputText)).resolves.toBeDefined();
    });

    it('should return result with required fields', async () => {
      // Arrange
      const inputText = '极端女权主义在网络上引发了激烈争议。';

      // Act
      const result: SocialNewsAnalysisResult = await service.processSocialNews(inputText);

      // Assert
      expect(result).toHaveProperty('concepts');
      expect(result).toHaveProperty('relations');
      expect(result).toHaveProperty('graph');
      expect(result).toHaveProperty('summary');
      expect(result).toHaveProperty('originalText');
      expect(result).toHaveProperty('processedSentences');
    });

    it('should return graph with nodes and edges arrays', async () => {
      // Arrange
      const inputText = '网络暴力行为体现了当代社会价值观的深层矛盾。';

      // Act
      const result: SocialNewsAnalysisResult = await service.processSocialNews(inputText);

      // Assert
      expect(result.graph).toHaveProperty('nodes');
      expect(Array.isArray(result.graph.nodes)).toBe(true);
      expect(result.graph).toHaveProperty('edges');
      expect(Array.isArray(result.graph.edges)).toBe(true);
    });

    it('should return summary with required statistics', async () => {
      // Arrange
      const inputText = '社会焦虑在当代青年中普遍存在。';

      // Act
      const result: SocialNewsAnalysisResult = await service.processSocialNews(inputText);

      // Assert
      expect(result.summary).toHaveProperty('totalConcepts');
      expect(typeof result.summary.totalConcepts).toBe('number');
      expect(result.summary).toHaveProperty('abstractConcepts');
      expect(typeof result.summary.abstractConcepts).toBe('number');
      expect(result.summary).toHaveProperty('totalRelations');
      expect(typeof result.summary.totalRelations).toBe('number');
      expect(result.summary).toHaveProperty('keyInsights');
      expect(Array.isArray(result.summary.keyInsights)).toBe(true);
    });

    it('should handle empty input gracefully', async () => {
      // Arrange
      const inputText = '';

      // Act & Assert
      await expect(service.processSocialNews(inputText)).resolves.toBeDefined();
    });

    it('should handle very long input text', async () => {
      // Arrange
      const inputText = '这是一个很长的测试文本。'.repeat(100);

      // Act & Assert
      await expect(service.processSocialNews(inputText)).resolves.toBeDefined();
    });
  });
});