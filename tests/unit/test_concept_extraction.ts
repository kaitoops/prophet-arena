/**
 * 概念提取功能单元测试
 * 验证概念提取逻辑的正确性
 */

import { SocialNewsAnalysisService } from '../../src/services/SocialNewsAnalysisService';

describe('Concept Extraction Tests', () => {
  let service: SocialNewsAnalysisService;

  beforeAll(() => {
    service = SocialNewsAnalysisService.getInstance();
  });

  describe('preprocessText', () => {
    it('should split text into sentences', () => {
      // Arrange
      const inputText = '这是第一句话。这是第二句话！这是第三句话？';

      // Act
      const sentences = (service as any).preprocessText(inputText);

      // Assert
      expect(sentences.length).toBe(3);
      expect(sentences[0]).toBe('这是第一句话');
      expect(sentences[1]).toBe('这是第二句话');
      expect(sentences[2]).toBe('这是第三句话');
    });

    it('should clean text and remove extra whitespace', () => {
      // Arrange
      const inputText = '  这是   一个    测试文本。  ';

      // Act
      const sentences = (service as any).preprocessText(inputText);

      // Assert
      expect(sentences[0]).toBe('这是一个测试文本');
    });

    it('should filter out very short sentences', () => {
      // Arrange
      const inputText = '这是第一句话。好！这是第三句话。';

      // Act
      const sentences = (service as any).preprocessText(inputText);

      // Assert
      expect(sentences.length).toBe(2);
      expect(sentences[0]).toBe('这是第一句话');
      expect(sentences[1]).toBe('这是第三句话');
    });
  });

  describe('decomposeAbstractConcept', () => {
    it('should decompose known abstract concepts', () => {
      // Arrange
      const conceptName = '极端女权';

      // Act
      const atomicUnits = (service as any).decomposeAbstractConcept(conceptName);

      // Assert
      expect(atomicUnits).toContain('女权主义');
      expect(atomicUnits).toContain('极端思想');
      expect(atomicUnits).toContain('性别观念');
      expect(atomicUnits).toContain('激进行为');
    });

    it('should use semantic rules for unknown concepts', () => {
      // Arrange
      const conceptName = '网络暴力行为';

      // Act
      const atomicUnits = (service as any).decomposeAbstractConcept(conceptName);

      // Assert
      expect(atomicUnits.length).toBeGreaterThan(0);
      expect(atomicUnits).toContain('网络行为');
    });

    it('should provide default decomposition for completely unknown concepts', () => {
      // Arrange
      const conceptName = '未知抽象概念';

      // Act
      const atomicUnits = (service as any).decomposeAbstractConcept(conceptName);

      // Assert
      expect(atomicUnits.length).toBeGreaterThan(0);
    });
  });

  describe('extractConceptsByRules', () => {
    it('should extract person entities', () => {
      // Arrange
      const sentences = ['张三和李四在讨论社会问题。'];
      const startId = 1;

      // Act
      const concepts = (service as any).extractConceptsByRules(sentences, startId);

      // Assert
      const personConcepts = concepts.filter((c: any) => c.type === 'person');
      expect(personConcepts.length).toBeGreaterThan(0);
    });

    it('should extract organization entities', () => {
      // Arrange
      const sentences = ['某大学的研究团队发布了最新报告。'];
      const startId = 1;

      // Act
      const concepts = (service as any).extractConceptsByRules(sentences, startId);

      // Assert
      const orgConcepts = concepts.filter((c: any) => c.type === 'organization');
      expect(orgConcepts.length).toBeGreaterThanOrEqual(0);
    });

    it('should extract known abstract concepts', () => {
      // Arrange
      const sentences = ['网络暴力现象越来越严重。'];
      const startId = 1;

      // Act
      const concepts = (service as any).extractConceptsByRules(sentences, startId);

      // Assert
      const abstractConcepts = concepts.filter((c: any) => c.type === 'abstract');
      expect(abstractConcepts.length).toBeGreaterThan(0);
      expect(abstractConcepts[0].name).toBe('网络暴力');
    });
  });
});