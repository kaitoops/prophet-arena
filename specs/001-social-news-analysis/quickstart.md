# Quickstart: Social News Analysis

**Feature**: Social News Analysis with Abstract Concept Decomposition  
**Branch**: `001-social-news-analysis`  
**Date**: 2025-09-22  

## Overview
This quickstart guide demonstrates how to use the social news analysis feature to analyze complex social phenomena and visualize the results.

## Prerequisites
1. Valid SiliconFlow API key configured in the application
2. Text content about social issues with abstract concepts
3. Modern web browser (Chrome or Firefox recommended)

## Quick Validation Scenarios

### Scenario 1: Basic Concept Analysis
**Given** a text about social issues:
```
极端女权主义在网络上引发了激烈争议。一些网络暴民对持不同观点的人进行了言语攻击，
这种网络暴力行为体现了当代社会价值观的深层矛盾。专家认为需要理性讨论，避免极端化。
```

**When** I process the text using the social news analysis feature:

**Then** I should see:
1. Abstract concepts identified: "极端女权主义", "网络暴力"
2. Atomic decomposition of concepts:
   - "极端女权主义" → ["女权主义", "极端思想", "性别观念", "激进行为"]
   - "网络暴力" → ["网络行为", "言语攻击", "集体行动", "匿名性", "网络传播"]
3. Relationships extracted between concepts
4. Visual graph representation with appropriate styling
5. Key insights summary

### Scenario 2: Complex Relationship Analysis
**Given** a more complex text:
```
社会焦虑在当代青年中普遍存在，这与网络文化的快速变化和信息过载有关。
舆论操控现象使得公众难以形成独立判断，而道德绑架行为进一步加剧了社会分化。
键盘侠和网络喷子的言论虽然看似微不足道，但集体行为往往产生巨大影响。
```

**When** I process this text:

**Then** I should see:
1. Multiple abstract concepts identified
2. Various relationship types (causal, associated, support, contradiction)
3. Proper visualization with different edge styles
4. Detailed key insights about the text content

### Scenario 3: Visualization Interaction
**Given** a processed text with visualization:

**When** I interact with the graph:
- Click on abstract concept nodes
- Hover over relationship edges
- Select multiple concepts

**Then** I should see:
1. Atomic units displayed when clicking abstract concepts
2. Relationship details shown on hover
3. Visual highlighting of selected elements
4. Smooth graph navigation

## API Usage Example
```typescript
// Import the service
import { socialNewsAnalysisService } from '../services/SocialNewsAnalysisService';

// Process social news text
const analysisResult = await socialNewsAnalysisService.processSocialNews(`
  极端女权主义在网络上引发了激烈争议。一些网络暴民对持不同观点的人进行了言语攻击，
  这种网络暴力行为体现了当代社会价值观的深层矛盾。专家认为需要理性讨论，避免极端化。
`);

console.log('Analysis Results:', {
  concepts: analysisResult.concepts,
  relations: analysisResult.relations,
  graph: analysisResult.graph,
  summary: analysisResult.summary
});
```

## Expected Performance
- Text processing time: < 10 seconds for typical texts (< 2000 characters)
- Graph rendering: Smooth interaction with up to 50 nodes
- Memory usage: < 50MB during processing
- Visualization update time: < 1 second after processing

## Troubleshooting
1. **API Key Issues**: 
   - Ensure API key is correctly configured
   - Check network connectivity to SiliconFlow API
   - Verify API key has sufficient quota

2. **Processing Failures**:
   - Check browser console for error messages
   - Verify text content is not empty
   - Try with shorter text if processing times out

3. **Visualization Problems**:
   - Refresh the page to reset visualization state
   - Check browser compatibility (Chrome/Firefox recommended)
   - Clear browser cache if graphs don't render properly

## Success Criteria
✅ All abstract concepts correctly identified  
✅ Atomic decomposition accurate for known concept patterns  
✅ Multiple relationship types properly extracted  
✅ Visualization renders without errors  
✅ Key insights provide meaningful analysis  
✅ Performance within expected time limits  
✅ No errors in browser console during normal operation