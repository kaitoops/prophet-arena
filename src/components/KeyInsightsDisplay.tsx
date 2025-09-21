/**
 * 关键洞察显示组件
 * 展示社会时事分析生成的关键洞察
 */

import React from 'react';
import { Card, CardBody, CardHeader, Divider, Chip } from '@nextui-org/react';
import { FaLightbulb, FaChartBar, FaBrain } from 'react-icons/fa';
import { SocialNewsAnalysisResult } from '../services/SocialNewsAnalysisService';

interface KeyInsightsDisplayProps {
  className?: string;
  analysisResult: SocialNewsAnalysisResult | null;
}

const KeyInsightsDisplay: React.FC<KeyInsightsDisplayProps> = ({ className = '', analysisResult }) => {
  if (!analysisResult) {
    return (
      <Card className={className}>
        <CardHeader className="flex gap-3">
          <FaLightbulb className="text-2xl text-warning" />
          <div className="flex flex-col">
            <p className="text-md">关键洞察</p>
            <p className="text-small text-default-500">分析结果洞察</p>
          </div>
        </CardHeader>
        <Divider />
        <CardBody>
          <p className="text-default-500 text-center py-4">暂无分析结果</p>
        </CardBody>
      </Card>
    );
  }

  // 统计不同类型的洞察
  const insightCategories = {
    concept: analysisResult.summary.keyInsights.filter(insight => 
      insight.includes('概念') || insight.includes('抽象') || insight.includes('实体')
    ).length,
    relation: analysisResult.summary.keyInsights.filter(insight => 
      insight.includes('关系') || insight.includes('因果') || insight.includes('关联')
    ).length,
    quality: analysisResult.summary.keyInsights.filter(insight => 
      insight.includes('质量') || insight.includes('置信度') || insight.includes('准确')
    ).length,
    text: analysisResult.summary.keyInsights.filter(insight => 
      insight.includes('文本') || insight.includes('句子') || insight.includes('长度')
    ).length
  };

  return (
    <Card className={className}>
      <CardHeader className="flex gap-3">
        <FaLightbulb className="text-2xl text-warning" />
        <div className="flex flex-col">
          <p className="text-md">关键洞察</p>
          <p className="text-small text-default-500">分析结果洞察</p>
        </div>
      </CardHeader>
      
      <Divider />
      
      <CardBody>
        {/* 洞察统计 */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          <div className="text-center">
            <div className="text-xl font-bold text-primary">{insightCategories.concept}</div>
            <div className="text-xs text-default-500">概念洞察</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-secondary">{insightCategories.relation}</div>
            <div className="text-xs text-default-500">关系洞察</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-success">{insightCategories.quality}</div>
            <div className="text-xs text-default-500">质量洞察</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-warning">{insightCategories.text}</div>
            <div className="text-xs text-default-500">文本洞察</div>
          </div>
        </div>
        
        <Divider />
        
        {/* 洞察列表 */}
        <div className="space-y-3 mt-4 max-h-96 overflow-y-auto">
          {analysisResult.summary.keyInsights.map((insight, index) => (
            <div 
              key={index} 
              className="bg-default-50 rounded-lg p-3 hover:bg-default-100 transition-colors"
            >
              <div className="flex items-start gap-2">
                <FaBrain className="text-warning mt-0.5 flex-shrink-0" />
                <p className="text-small">{insight}</p>
              </div>
            </div>
          ))}
        </div>
        
        {/* 概念和关系统计 */}
        <div className="mt-4 p-3 bg-default-50 rounded-lg">
          <h4 className="text-md font-semibold mb-2 flex items-center gap-2">
            <FaChartBar className="text-info" />
            数据统计
          </h4>
          <div className="grid grid-cols-2 gap-2">
            <div className="text-center p-2 bg-white rounded">
              <div className="text-lg font-bold text-primary">{analysisResult.summary.totalConcepts}</div>
              <div className="text-xs text-default-500">总概念数</div>
            </div>
            <div className="text-center p-2 bg-white rounded">
              <div className="text-lg font-bold text-secondary">{analysisResult.summary.abstractConcepts}</div>
              <div className="text-xs text-default-500">抽象概念数</div>
            </div>
            <div className="text-center p-2 bg-white rounded">
              <div className="text-lg font-bold text-success">{analysisResult.summary.totalRelations}</div>
              <div className="text-xs text-default-500">关系数</div>
            </div>
            <div className="text-center p-2 bg-white rounded">
              <div className="text-lg font-bold text-warning">
                {analysisResult.concepts.length > 0 
                  ? (analysisResult.summary.abstractConcepts / analysisResult.concepts.length * 100).toFixed(1) 
                  : '0'}%
              </div>
              <div className="text-xs text-default-500">抽象概念占比</div>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

export default KeyInsightsDisplay;