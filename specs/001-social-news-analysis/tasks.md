# Tasks: Social News Analysis with Abstract Concept Decomposition

**Input**: Design documents from `/specs/001-social-news-analysis/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root
- **Web app**: `backend/src/`, `frontend/src/`
- **Mobile**: `api/src/`, `ios/src/` or `android/src/`
- Paths shown below assume single project - adjust based on plan.md structure

## Phase 3.1: Setup
- [ ] T001 Create project structure per implementation plan
- [ ] T002 Verify SiliconFlow API integration in existing codebase
- [ ] T003 [P] Configure linting and formatting tools for new files

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T004 [P] Contract test for SocialNewsAnalysisService.processSocialNews in tests/contract/test_social_news_analysis.ts
- [ ] T005 [P] Unit test for concept extraction in tests/unit/test_concept_extraction.ts
- [ ] T006 [P] Unit test for relationship extraction in tests/unit/test_relationship_extraction.ts
- [ ] T007 [P] Unit test for abstract concept decomposition in tests/unit/test_abstract_decomposition.ts
- [ ] T008 [P] Integration test for complete analysis workflow in tests/integration/test_analysis_workflow.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T009 [P] Implement Concept interface in src/types/InformationSource.ts
- [ ] T010 [P] Implement Relation interface in src/types/InformationSource.ts
- [ ] T011 [P] Implement GraphNode interface in src/types/InformationSource.ts
- [ ] T012 [P] Implement GraphEdge interface in src/types/InformationSource.ts
- [ ] T013 Implement SocialNewsAnalysisService class in src/services/SocialNewsAnalysisService.ts
- [ ] T014 [P] Implement concept extraction logic in src/services/SocialNewsAnalysisService.ts
- [ ] T015 [P] Implement relationship extraction logic in src/services/SocialNewsAnalysisService.ts
- [ ] T016 [P] Implement abstract concept decomposition logic in src/services/SocialNewsAnalysisService.ts
- [ ] T017 [P] Implement graph building logic in src/services/SocialNewsAnalysisService.ts
- [ ] T018 [P] Implement key insights generation in src/services/SocialNewsAnalysisService.ts
- [ ] T019 Implement processSocialNews method in src/services/SocialNewsAnalysisService.ts

## Phase 3.4: Integration
- [ ] T020 Integrate SocialNewsAnalysisService with existing model store in src/model/Model.tsx
- [ ] T021 Add social news analysis state to useModelStore in src/model/Model.tsx
- [ ] T022 Create visualization components for abstract concepts in src/view/entityActionView/
- [ ] T023 Extend React Flow configuration for new node types in src/view/entityActionView/EntitiesEditor.tsx
- [ ] T024 Add styling for different concept types in src/view/entityActionView/EntityNodeComponent.tsx
- [ ] T025 Add styling for different relationship types in src/view/entityActionView/ActionEdgeComponent.tsx

## Phase 3.5: UI Components
- [ ] T026 Create social news analysis input component in src/components/SocialNewsAnalyzer.tsx
- [ ] T027 Create visualization display component in src/components/AnalysisVisualization.tsx
- [ ] T028 Create key insights display component in src/components/KeyInsightsDisplay.tsx
- [ ] T029 Integrate social news analysis components into main interface in src/view/VisualWritingInterface.tsx
- [ ] T030 Add social news analysis tab to launcher interface in src/view/Launcher.tsx

## Phase 3.6: Polish
- [ ] T031 [P] Add unit tests for edge cases in tests/unit/test_edge_cases.ts
- [ ] T032 [P] Add performance tests for large texts in tests/performance/test_large_texts.ts
- [ ] T033 [P] Update documentation in README_NEW_FEATURES.md
- [ ] T034 Add error handling and user feedback
- [ ] T035 Optimize visualization rendering performance
- [ ] T036 Run manual testing with example texts

## Dependencies
- Tests (T004-T008) before implementation (T009-T019)
- Core implementation (T009-T019) before integration (T020-T025)
- Integration (T020-T025) before UI components (T026-T030)
- UI components (T026-T030) before polish (T031-T036)
- T009-T012 block T013
- T013 blocks T014-T019
- T014-T019 block T020-T025

## Parallel Example
```
# Launch T004-T008 together:
Task: "Contract test for SocialNewsAnalysisService.processSocialNews in tests/contract/test_social_news_analysis.ts"
Task: "Unit test for concept extraction in tests/unit/test_concept_extraction.ts"
Task: "Unit test for relationship extraction in tests/unit/test_relationship_extraction.ts"
Task: "Unit test for abstract concept decomposition in tests/unit/test_abstract_decomposition.ts"
Task: "Integration test for complete analysis workflow in tests/integration/test_analysis_workflow.ts"

# Launch T009-T012 together:
Task: "Implement Concept interface in src/types/InformationSource.ts"
Task: "Implement Relation interface in src/types/InformationSource.ts"
Task: "Implement GraphNode interface in src/types/InformationSource.ts"
Task: "Implement GraphEdge interface in src/types/InformationSource.ts"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Avoid: vague tasks, same file conflicts

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - Each contract file → contract test task [P]
   - Each endpoint → implementation task
   
2. **From Data Model**:
   - Each entity → model creation task [P]
   - Relationships → service layer tasks
   
3. **From User Stories**:
   - Each story → integration test [P]
   - Quickstart scenarios → validation tasks

4. **Ordering**:
   - Setup → Tests → Models → Services → Endpoints → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [x] All contracts have corresponding tests
- [x] All entities have model tasks
- [x] All tests come before implementation
- [x] Parallel tasks truly independent
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task