# Data Model: Social News Analysis

**Feature**: Social News Analysis with Abstract Concept Decomposition  
**Branch**: `001-social-news-analysis`  
**Date**: 2025-09-22  

## Overview
This document defines the data entities for the social news analysis feature. The model includes concepts, relations, and visualization elements that represent the analysis results.

## Entities

### Concept
Represents an entity, abstract concept, event, organization, or person identified in the text.

**Fields**:
- `id`: string (unique identifier)
- `name`: string (concept name)
- `type`: enum ['entity', 'abstract', 'event', 'organization', 'person']
- `attributes`: Map<string, string> (additional attributes)
- `atomicUnits`: string[] (atomic components for abstract concepts, optional)
- `confidence`: number (0.0 - 1.0, confidence score)
- `source`: string (source sentence)

**Validation Rules**:
- id must be unique
- name must not be empty
- type must be one of the defined enum values
- confidence must be between 0.0 and 1.0

### Relation
Represents a relationship between two concepts.

**Fields**:
- `sourceId`: string (ID of source concept)
- `targetId`: string (ID of target concept)
- `type`: enum ['causal', 'temporal', 'contrast', 'associated', 'contradiction', 'support']
- `evidence`: string (supporting sentence)
- `confidence`: number (0.0 - 1.0, confidence score)
- `direction`: enum ['bidirectional', 'unidirectional']

**Validation Rules**:
- sourceId and targetId must reference existing concepts
- type must be one of the defined enum values
- confidence must be between 0.0 and 1.0
- direction must be one of the defined enum values

### GraphNode
Visual representation of a concept in the graph.

**Fields**:
- `id`: string (same as concept ID)
- `label`: string (display label)
- `type`: string (concept type)
- `atomicUnits`: string[] (atomic components for abstract concepts, optional)
- `position`: object { x: number, y: number } (node position, optional)
- `style`: object {
    `color`: string,
    `size`: number,
    `shape`: enum ['circle', 'square', 'diamond']
  }

### GraphEdge
Visual representation of a relation in the graph.

**Fields**:
- `source`: string (source node ID)
- `target`: string (target node ID)
- `label`: string (edge label)
- `type`: string (relation type)
- `weight`: number (relation confidence)
- `style`: object {
    `color`: string,
    `width`: number,
    `dashArray`: string (optional, for dashed lines)
  }

### SocialNewsAnalysisResult
Container for all analysis results.

**Fields**:
- `concepts`: Concept[] (all identified concepts)
- `relations`: Relation[] (all identified relations)
- `graph`: object {
    `nodes`: GraphNode[],
    `edges`: GraphEdge[]
  }
- `summary`: object {
    `totalConcepts`: number,
    `abstractConcepts`: number,
    `totalRelations`: number,
    `keyInsights`: string[]
  }
- `originalText`: string (input text)
- `processedSentences`: string[] (preprocessed sentences)

## Relationships
- Each Concept may have 0 or more Relations where it is the source
- Each Concept may have 0 or more Relations where it is the target
- Each GraphNode corresponds to exactly one Concept
- Each GraphEdge corresponds to exactly one Relation
- SocialNewsAnalysisResult contains all Concepts, Relations, and Graph elements

## State Management
The analysis results will be managed using Zustand state management:
- Concepts will be stored in an array
- Relations will be stored in an array
- Graph nodes and edges will be derived from concepts and relations
- Summary information will be computed from the analysis results

## API Contracts
The SocialNewsAnalysisService will expose the following method:
```
processSocialNews(text: string): Promise<SocialNewsAnalysisResult>
```

This method will:
1. Preprocess the text
2. Extract concepts using AI and rules
3. Extract relations using AI and rules
4. Build graph representation
5. Generate summary insights
6. Return the complete analysis result