/**
 * 社会概念提取器
 * 专门用于从社会时事文本中提取抽象概念和复杂关系
 * 集成到现有的VisualStoryWriting AI提取系统架构中
 */

import { z } from "zod";
import { CreateEntityNode } from "../../../view/entityActionView/EntityNodeComponent";
import { CreateLocatioNode } from "../../../view/locationView/LocationNodeComponent";
import { ActionEdge, EntityNode, LocationNode, useModelStore } from "../../Model";
import { PromptResult } from "../utils/BasePrompt";
import { JSONExtractorPrompt } from "./JSONExtractorPrompt";
import { MarkerType } from "@xyflow/react";

// ========== Schema 定义 ==========

/**
 * 社会概念的Schema定义
 */
const SOCIAL_CONCEPT_SCHEMA = z.object({
  concepts: z.array(z.object({
    name: z.string().describe("概念名称"),
    type: z.enum(["abstract", "entity", "event", "organization", "person"]).describe("概念类型"),
    isAbstract: z.boolean().describe("是否为抽象概念"),
    atomicUnits: z.array(z.string()).optional().describe("抽象概念的原子化单元"),
    attributes: z.array(z.object({
      key: z.string(),
      value: z.string()
    })).optional().describe("概念属性"),
    context: z.string().describe("出现的上下文"),
    emoji: z.string().describe("表示该概念的emoji")
  })),
  relations: z.array(z.object({
    source: z.string().describe("源概念名称"),
    target: z.string().describe("目标概念名称"),
    type: z.enum(["causal", "temporal", "contrast", "associated", "contradiction", "support"]).describe("关系类型"),
    evidence: z.string().describe("关系的证据文本"),
    confidence: z.number().min(0).max(1).describe("置信度")
  }))
});

type SocialConceptResult = z.infer<typeof SOCIAL_CONCEPT_SCHEMA>;

// ========== 辅助函数 ==========

/**
 * 创建社会概念的实体节点
 */
export function CreateSocialConceptNode(
  concept: SocialConceptResult["concepts"][0], 
  index: number
): EntityNode {
  const properties = [
    { name: 'conceptType', value: concept.type === 'abstract' ? 10 : 5 },
    { name: 'importance', value: concept.isAbstract ? 9 : 6 },
    { name: 'complexity', value: concept.atomicUnits ? concept.atomicUnits.length : 1 }
  ];

  // 如果有原子单元，添加到属性中
  if (concept.atomicUnits && concept.atomicUnits.length > 0) {
    properties.push({
      name: 'atomicCount',
      value: concept.atomicUnits.length
    });
  }

  return CreateEntityNode({
    name: concept.name,
    emoji: concept.emoji || getDefaultEmojiForConcept(concept.type),
    properties: properties
  }, index);
}

/**
 * 创建社会关系的动作边
 */
export function CreateSocialRelationEdge(
  relation: SocialConceptResult["relations"][0],
  passage: string,
  source: EntityNode,
  target: EntityNode
): ActionEdge {
  return {
    id: `social-relation-${source.id}-${relation.type}-${target.id}`,
    type: "actionEdge",
    label: getRelationLabel(relation.type),
    sourceHandle: "b",
    targetHandle: "t",
    animated: relation.type === "causal" || relation.type === "temporal",
    markerEnd: { 
      type: MarkerType.ArrowClosed, 
      width: 25, 
      height: 25,
      color: getRelationColor(relation.type)
    },
    source: source.id,
    target: target.id,
    style: {
      stroke: getRelationColor(relation.type),
      strokeWidth: Math.max(2, relation.confidence * 5),
      strokeDasharray: relation.type === "contradiction" ? "5,5" : undefined
    },
    data: { 
      name: getRelationLabel(relation.type),
      passage: passage,
      sourceLocation: "社会环境",
      targetLocation: "社会环境",
      relationType: relation.type,
      confidence: relation.confidence,
      evidence: relation.evidence
    }
  };
}

/**
 * 获取概念类型的默认emoji
 */
function getDefaultEmojiForConcept(type: string): string {
  const emojiMap: { [key: string]: string } = {
    'abstract': '🧠',
    'entity': '🔷',
    'event': '⚡',
    'organization': '🏢',
    'person': '👤'
  };
  return emojiMap[type] || '❓';
}

/**
 * 获取关系类型的标签
 */
function getRelationLabel(type: string): string {
  const labelMap: { [key: string]: string } = {
    'causal': '导致',
    'temporal': '时序',
    'contrast': '对比',
    'associated': '关联',
    'contradiction': '矛盾',
    'support': '支持'
  };
  return labelMap[type] || type;
}

/**
 * 获取关系类型的颜色
 */
function getRelationColor(type: string): string {
  const colorMap: { [key: string]: string } = {
    'causal': '#D0021B',      // 红色 - 因果关系
    'temporal': '#4A90E2',    // 蓝色 - 时序关系
    'contrast': '#F5A623',    // 橙色 - 对比关系
    'associated': '#7ED321',  // 绿色 - 关联关系
    'contradiction': '#BD10E0', // 紫色 - 矛盾关系
    'support': '#50E3C2'      // 青色 - 支持关系
  };
  return colorMap[type] || '#9B9B9B';
}

/**
 * 将提取的社会概念转换为可视化节点
 */
export function extractedSocialConceptsToNodes(
  extractedData: SocialConceptResult
): EntityNode[] {
  return extractedData.concepts.map((concept, index) => 
    CreateSocialConceptNode(concept, index)
  );
}

/**
 * 将提取的社会关系转换为动作边
 */
export function extractedSocialRelationsToEdges(
  extractedData: SocialConceptResult, 
  passage: string, 
  entities: EntityNode[]
): ActionEdge[] {
  const edges: ActionEdge[] = [];

  // 创建实体名称到节点的映射
  const entitiesDict: { [key: string]: EntityNode } = {};
  entities.forEach((entity) => {
    entitiesDict[entity.data.name.toLowerCase()] = entity;
  });

  extractedData.relations.forEach((relation) => {
    const sourceEntity = entitiesDict[relation.source.toLowerCase()];
    const targetEntity = entitiesDict[relation.target.toLowerCase()];

    if (sourceEntity && targetEntity) {
      edges.push(CreateSocialRelationEdge(relation, passage, sourceEntity, targetEntity));
    }
  });

  return edges;
}

// ========== 主提取器类 ==========

/**
 * 社会概念提取器
 * 专门处理社会时事中的抽象概念和复杂关系
 */
export class SocialConceptExtractor extends JSONExtractorPrompt<SocialConceptResult> {
  textToAnalyze: string;
  focusArea: string;
  onUpdate: (() => void) | null = null;

  constructor(textToAnalyze: string, focusArea: string = "社会时事") {
    super();
    this.textToAnalyze = textToAnalyze;
    this.focusArea = focusArea;
  }

  getPrompt(): string {
    return `请分析以下${this.focusArea}文本，提取其中的概念和关系。特别关注抽象概念的识别和原子化分解。

文本内容：
${this.textToAnalyze}

分析要求：
1. 识别文本中的概念，包括：
   - 具体实体（人物、组织、地点）
   - 抽象概念（如"极端思想"、"网络暴力"、"社会焦虑"等）
   - 重要事件

2. 对于抽象概念，进行原子化分解：
   - 例如："极端女权" → ["女权主义", "极端思想", "性别观念"]
   - 例如："网络暴力" → ["网络行为", "言语攻击", "集体行动"]

3. 识别概念之间的关系：
   - causal: 因果关系（A导致B、A引发B）
   - temporal: 时序关系（A发生在B之前/之后）
   - contrast: 对比关系（A与B相反、A与B不同）
   - associated: 关联关系（A与B相关、A涉及B）
   - contradiction: 矛盾关系（A与B矛盾、A否定B）
   - support: 支持关系（A支持B、A证实B）

4. 为每个概念选择合适的emoji表示
5. 为每个关系提供文本证据和置信度评分

请严格按照指定的JSON Schema格式返回结果。注意区分具体实体和抽象概念，抽象概念需要进行原子化分解。`;
  }

  getJSONSchema(): z.ZodType<SocialConceptResult> {
    return SOCIAL_CONCEPT_SCHEMA;
  }

  onPartialResult(partialResult: PromptResult<SocialConceptResult>): void {
    const currentEntities = useModelStore.getState().entityNodes;
    const currentActions = useModelStore.getState().actionEdges;

    try {
      // 处理概念提取结果
      if (partialResult.result.concepts && partialResult.result.concepts.length > 0) {
        // 过滤和清理概念
        const validConcepts = partialResult.result.concepts.filter(concept => 
          concept.name && 
          concept.name.trim().length > 0 &&
          concept.name.trim().length < 20 // 避免过长的概念名
        );

        // 转换为实体节点
        const newEntityNodes = extractedSocialConceptsToNodes({
          concepts: validConcepts,
          relations: []
        });

        // 合并现有实体，避免重复
        const allEntities = [...currentEntities];
        newEntityNodes.forEach(newEntity => {
          const exists = allEntities.some(existing => 
            existing.data.name.toLowerCase() === newEntity.data.name.toLowerCase()
          );
          if (!exists) {
            allEntities.push(newEntity);
          }
        });

        useModelStore.getState().setEntityNodes(allEntities);
        console.log(`更新社会概念实体: ${newEntityNodes.length} 个新概念`);
      }

      // 处理关系提取结果
      if (partialResult.result.relations && partialResult.result.relations.length > 0) {
        // 获取更新后的实体列表
        const updatedEntities = useModelStore.getState().entityNodes;
        
        // 转换为动作边
        const newActionEdges = extractedSocialRelationsToEdges(
          partialResult.result, 
          this.textToAnalyze.substring(0, 100) + "...", 
          updatedEntities
        );

        // 合并现有关系
        const allActions = [...currentActions, ...newActionEdges];
        
        // 按置信度排序
        allActions.sort((a, b) => {
          const confidenceA = a.data?.confidence || 0.5;
          const confidenceB = b.data?.confidence || 0.5;
          return confidenceB - confidenceA;
        });

        useModelStore.getState().setActionEdges(allActions);
        console.log(`更新社会关系: ${newActionEdges.length} 个新关系`);
      }

      // 触发更新回调
      if (this.onUpdate) {
        this.onUpdate();
      }

    } catch (error) {
      console.error('处理社会概念提取结果时出错:', error);
    }
  }

  /**
   * 创建专门处理社会时事的位置节点
   */
  static createSocialContextLocations(): LocationNode[] {
    const socialLocations = [
      { name: "网络空间", emoji: "🌐" },
      { name: "社会环境", emoji: "🏛️" },
      { name: "媒体平台", emoji: "📺" },
      { name: "公共舆论", emoji: "💬" },
      { name: "法律框架", emoji: "⚖️" }
    ];

    return socialLocations.map((location, index) => 
      CreateLocatioNode(location, index)
    );
  }

  /**
   * 获取抽象概念的原子化统计
   */
  static getAtomicUnitsStatistics(entities: EntityNode[]): {
    totalAbstractConcepts: number;
    totalAtomicUnits: number;
    averageComplexity: number;
  } {
    const abstractEntities = entities.filter(entity => 
      entity.data.properties.some(prop => 
        prop.name === 'conceptType' && prop.value >= 8
      )
    );

    const totalAtomicUnits = abstractEntities.reduce((sum, entity) => {
      const atomicCountProp = entity.data.properties.find(prop => prop.name === 'atomicCount');
      return sum + (atomicCountProp ? atomicCountProp.value : 0);
    }, 0);

    return {
      totalAbstractConcepts: abstractEntities.length,
      totalAtomicUnits,
      averageComplexity: abstractEntities.length > 0 ? totalAtomicUnits / abstractEntities.length : 0
    };
  }
}

export default SocialConceptExtractor;