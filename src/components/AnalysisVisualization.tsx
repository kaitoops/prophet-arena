/**
 * 分析结果可视化组件
 * 显示社会时事分析结果的图形化表示
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Node,
  Edge,
  Connection,
  NodeTypes,
  Panel
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Card, CardBody, CardHeader, Divider, Button, Chip } from '@nextui-org/react';
import { FaProjectDiagram, FaInfoCircle, FaRedo } from 'react-icons/fa';
import { SocialNewsAnalysisResult } from '../services/SocialNewsAnalysisService';

interface AnalysisVisualizationProps {
  className?: string;
  analysisResult: SocialNewsAnalysisResult | null;
  onNodeClick?: (nodeId: string) => void;
}

// 自定义节点组件
const CustomNode = ({ data }: { data: any }) => {
  const { label, type, atomicUnits, confidence } = data;
  
  // 根据节点类型设置样式
  const getNodeStyle = () => {
    switch (type) {
      case 'abstract':
        return {
          background: '#D0021B',
          color: 'white',
          shape: 'diamond'
        };
      case 'person':
        return {
          background: '#4A90E2',
          color: 'white',
          shape: 'circle'
        };
      case 'organization':
        return {
          background: '#7ED321',
          color: 'white',
          shape: 'square'
        };
      case 'event':
        return {
          background: '#F5A623',
          color: 'white',
          shape: 'circle'
        };
      default:
        return {
          background: '#9013FE',
          color: 'white',
          shape: 'circle'
        };
    }
  };

  const style = getNodeStyle();

  return (
    <div 
      className={`px-3 py-2 rounded shadow-md text-center min-w-[100px] ${
        type === 'abstract' ? 'transform rotate-45 origin-center' : ''
      }`}
      style={{ 
        backgroundColor: style.background, 
        color: style.color,
        width: type === 'abstract' ? '120px' : 'auto'
      }}
    >
      <div className={type === 'abstract' ? 'transform -rotate-45' : ''}>
        <div className="font-bold text-sm truncate">{label}</div>
        {confidence && (
          <div className="text-xs opacity-80 mt-1">
            {(confidence * 100).toFixed(0)}%
          </div>
        )}
        {atomicUnits && atomicUnits.length > 0 && (
          <div className="text-xs opacity-80 mt-1">
            {atomicUnits.length} 个原子单元
          </div>
        )}
      </div>
    </div>
  );
};

// 自定义边组件
const CustomEdge = ({ id, source, target, data }: { id: string; source: string; target: string; data: any }) => {
  const { label, type, weight } = data;
  
  // 根据关系类型设置样式
  const getEdgeStyle = () => {
    switch (type) {
      case 'causal':
        return { stroke: '#D0021B', strokeWidth: 2 + weight * 3 };
      case 'temporal':
        return { stroke: '#4A90E2', strokeWidth: 2 + weight * 3 };
      case 'contrast':
        return { stroke: '#F5A623', strokeWidth: 2 + weight * 3 };
      case 'associated':
        return { stroke: '#7ED321', strokeWidth: 2 + weight * 3 };
      case 'contradiction':
        return { stroke: '#B8E986', strokeWidth: 2 + weight * 3, strokeDasharray: '5,5' };
      case 'support':
        return { stroke: '#50E3C2', strokeWidth: 2 + weight * 3 };
      default:
        return { stroke: '#9B9B9B', strokeWidth: 2 };
    }
  };

  const style = getEdgeStyle();

  return (
    <g>
      <path
        id={id}
        className="react-flow__edge-path"
        d={`M ${source.x} ${source.y} L ${target.x} ${target.y}`}
        style={style}
      />
      {label && (
        <text>
          <textPath
            href={`#${id}`}
            style={{ fontSize: 12 }}
            startOffset="50%"
            textAnchor="middle"
          >
            {label}
          </textPath>
        </text>
      )}
    </g>
  );
};

const nodeTypes: NodeTypes = {
  custom: CustomNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

const AnalysisVisualization: React.FC<AnalysisVisualizationProps> = ({ 
  className = '', 
  analysisResult,
  onNodeClick 
}) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [nodeDetails, setNodeDetails] = useState<any>(null);

  // 处理节点点击
  const handleNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node.id);
    if (onNodeClick) {
      onNodeClick(node.id);
    }
    
    // 查找节点详细信息
    if (analysisResult) {
      const concept = analysisResult.concepts.find(c => c.id === node.id);
      setNodeDetails(concept);
    }
  }, [analysisResult, onNodeClick]);

  // 处理连接
  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge(params, eds));
  }, [setEdges]);

  // 重置视图
  const handleResetView = useCallback(() => {
    setSelectedNode(null);
    setNodeDetails(null);
  }, []);

  // 当分析结果更新时，重新构建图形
  useEffect(() => {
    if (!analysisResult) {
      setNodes([]);
      setEdges([]);
      return;
    }

    // 转换节点
    const newNodes: Node[] = analysisResult.graph.nodes.map(node => ({
      id: node.id,
      type: 'custom',
      position: node.position || { x: 0, y: 0 },
      data: {
        label: node.label,
        type: node.type,
        atomicUnits: node.atomicUnits,
        confidence: analysisResult.concepts.find(c => c.id === node.id)?.confidence || 0
      }
    }));

    // 转换边
    const newEdges: Edge[] = analysisResult.graph.edges.map(edge => ({
      id: `edge-${edge.source}-${edge.target}`,
      source: edge.source,
      target: edge.target,
      type: 'custom',
      data: {
        label: edge.label,
        type: edge.type,
        weight: edge.weight
      },
      animated: edge.type === 'causal' || edge.type === 'temporal'
    }));

    setNodes(newNodes);
    setEdges(newEdges);
  }, [analysisResult, setNodes, setEdges]);

  return (
    <Card className={`w-full h-full ${className}`}>
      <CardHeader className="flex gap-3">
        <FaProjectDiagram className="text-2xl text-primary" />
        <div className="flex flex-col">
          <p className="text-md">分析结果可视化</p>
          <p className="text-small text-default-500">概念关系图谱</p>
        </div>
      </CardHeader>
      
      <Divider />
      
      <CardBody className="p-0">
        <div className="h-[500px] w-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={handleNodeClick}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            fitView
          >
            <Controls />
            <MiniMap />
            <Background variant="dots" gap={12} size={1} />
            
            <Panel position="top-right">
              <Button
                size="sm"
                variant="flat"
                onClick={handleResetView}
                startContent={<FaRedo />}
              >
                重置视图
              </Button>
            </Panel>
            
            {/* 节点详情面板 */}
            {nodeDetails && (
              <Panel position="bottom-left" className="bg-white p-4 rounded-lg shadow-lg max-w-md">
                <div className="flex items-center gap-2 mb-2">
                  <FaInfoCircle className="text-info" />
                  <h3 className="font-bold">节点详情</h3>
                </div>
                
                <div className="space-y-2">
                  <div>
                    <p className="text-small text-default-500">名称</p>
                    <p className="font-semibold">{nodeDetails.name}</p>
                  </div>
                  
                  <div>
                    <p className="text-small text-default-500">类型</p>
                    <Chip size="sm" variant="flat">
                      {nodeDetails.type}
                    </Chip>
                  </div>
                  
                  <div>
                    <p className="text-small text-default-500">置信度</p>
                    <p>{(nodeDetails.confidence * 100).toFixed(1)}%</p>
                  </div>
                  
                  {nodeDetails.atomicUnits && nodeDetails.atomicUnits.length > 0 && (
                    <div>
                      <p className="text-small text-default-500">原子单元</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {nodeDetails.atomicUnits.map((unit: string, index: number) => (
                          <Chip key={index} size="sm" variant="flat" color="primary">
                            {unit}
                          </Chip>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <p className="text-small text-default-500">来源句子</p>
                    <p className="text-small bg-default-100 p-2 rounded">{nodeDetails.source}</p>
                  </div>
                </div>
              </Panel>
            )}
          </ReactFlow>
        </div>
      </CardBody>
    </Card>
  );
};

export default AnalysisVisualization;