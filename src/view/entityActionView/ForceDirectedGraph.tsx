import { Background, BackgroundVariant, Controls, ReactFlow, useReactFlow } from '@xyflow/react';
import { useEffect, useMemo } from 'react';
import { forceCollide, forceLink, forceManyBody } from 'd3-force';

import '@xyflow/react/dist/style.css';
import { ActionEdge, useModelStore } from '../../model/Model';
import ActionEdgeComponent from './ActionEdgeComponent';
import EntityNodeComponent from './EntityNodeComponent';

export default function ForceDirectedGraph() {
  const entityNodes = useModelStore(state => state.entityNodes);
  const actionEdges = useModelStore(state => state.actionEdges);
  const getFilteredActionEdges = useModelStore(state => state.getFilteredActionEdges);
  const setEntityNodes = useModelStore(state => state.setEntityNodes);
  const filteredActionsSegment = useModelStore(state => state.filteredActionsSegment);
  const highlightedActionsSegment = useModelStore(state => state.highlightedActionsSegment);
  const highlightedEntities = useModelStore(state => state.highlightedEntities);
  const selectedNodes = useModelStore(state => state.selectedNodes);

  const { fitView } = useReactFlow();

  // 节点类型配置
  const nodeTypes = useMemo(() => ({
    entityNode: EntityNodeComponent
  }), []);

  // 边类型配置
  const edgeTypes = useMemo(() => ({
    actionEdge: ActionEdgeComponent
  }), []);

  // 过滤边
  const actionsFilter = highlightedActionsSegment ? highlightedActionsSegment : filteredActionsSegment;
  let filteredEdges = getFilteredActionEdges(actionsFilter);

  if (highlightedEntities.length > 0 || selectedNodes.length > 0) {
    const entitiesToConsider = highlightedEntities.concat(selectedNodes);
    filteredEdges = filteredEdges.filter(edge => 
      entitiesToConsider.includes(edge.source) || entitiesToConsider.includes(edge.target)
    );
  }

  // 力导向布局效果
  useEffect(() => {
    if (entityNodes.length === 0) return;

    // 手动更新节点位置（简化实现）
    let animationFrameId: number;
    
    const updatePositions = () => {
      // 创建节点副本用于计算
      const updatedNodes = entityNodes.map(node => ({ ...node }));
      
      // 简化的力导向算法
      for (let i = 0; i < updatedNodes.length; i++) {
        const node = updatedNodes[i];
        
        // 添加中心吸引力
        const centerX = 300;
        const centerY = 200;
        const centerForce = 0.01;
        
        node.position.x += (centerX - node.position.x) * centerForce;
        node.position.y += (centerY - node.position.y) * centerForce;
        
        // 添加节点间排斥力
        for (let j = 0; j < updatedNodes.length; j++) {
          if (i !== j) {
            const otherNode = updatedNodes[j];
            const dx = node.position.x - otherNode.position.x;
            const dy = node.position.y - otherNode.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0) {
              const force = 1000 / (distance * distance);
              node.position.x += (dx / distance) * force;
              node.position.y += (dy / distance) * force;
            }
          }
        }
        
        // 添加边的吸引力
        actionEdges.forEach(edge => {
          const sourceNode = updatedNodes.find(n => n.id === edge.source);
          const targetNode = updatedNodes.find(n => n.id === edge.target);
          
          if (sourceNode && targetNode) {
            const dx = sourceNode.position.x - targetNode.position.x;
            const dy = sourceNode.position.y - targetNode.position.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 100) { // 如果距离太远，添加吸引力
              const force = (distance - 100) * 0.01;
              sourceNode.position.x -= (dx / distance) * force;
              sourceNode.position.y -= (dy / distance) * force;
              targetNode.position.x += (dx / distance) * force;
              targetNode.position.y += (dy / distance) * force;
            }
          }
        });
      }
      
      // 更新节点位置
      setEntityNodes(updatedNodes);
      
      // 继续动画循环
      animationFrameId = requestAnimationFrame(updatePositions);
    };
    
    // 启动动画
    animationFrameId = requestAnimationFrame(updatePositions);
    
    // 3秒后停止动画并适应视图
    const timer = setTimeout(() => {
      cancelAnimationFrame(animationFrameId);
      setTimeout(() => fitView({ duration: 200 }), 100);
    }, 3000);

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(timer);
    };
  }, [entityNodes, actionEdges, setEntityNodes, fitView]);

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={entityNodes}
        edges={filteredEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ duration: 200 }}
        zoomOnDoubleClick={false}
        nodesDraggable={true}
        nodesConnectable={false}
        elementsSelectable={true}
      >
        <Controls />
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
      </ReactFlow>
    </div>
  );
}