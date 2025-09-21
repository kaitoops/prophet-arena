/**
 * 社会时事分析组件
 * 允许用户输入社会时事文本并进行分析，提取抽象概念及其原子化单元和关系
 */

import React, { useState } from 'react';
import { Button, Card, CardBody, CardHeader, Divider, Input, Textarea, Chip, Progress } from '@nextui-org/react';
import { FaBrain, FaProjectDiagram, FaLightbulb, FaPlay, FaRedo } from 'react-icons/fa';
import { socialNewsAnalysisService, SocialNewsAnalysisResult } from '../services/SocialNewsAnalysisService';
import { useModelStore } from '../model/Model';

interface SocialNewsAnalyzerProps {
  className?: string;
  onAnalysisComplete?: (result: SocialNewsAnalysisResult) => void;
}

const SocialNewsAnalyzer: React.FC<SocialNewsAnalyzerProps> = ({ className = '', onAnalysisComplete }) => {
  const [inputText, setInputText] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<SocialNewsAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const setOpenAIKey = useModelStore((state) => state.setOpenAIKey);

  // 示例文本
  const exampleTexts = [
    "极端女权主义在网络上引发了激烈争议。一些网络暴民对持不同观点的人进行了言语攻击，这种网络暴力行为体现了当代社会价值观的深层矛盾。专家认为需要理性讨论，避免极端化。",
    "社会焦虑在当代青年中普遍存在，这与网络文化的快速变化和信息过载有关。舆论操控现象使得公众难以形成独立判断，而道德绑架行为进一步加剧了社会分化。键盘侠和网络喷子的言论虽然看似微不足道，但集体行为往往产生巨大影响。",
    "人工智能技术的快速发展引发了关于就业替代的广泛讨论。一方面，自动化提高了生产效率；另一方面，也造成了部分岗位的消失。技术进步与社会稳定之间需要找到平衡点。"
  ];

  const handleAnalyze = async () => {
    if (!inputText.trim()) {
      setError('请输入要分析的文本');
      return;
    }

    try {
      setIsAnalyzing(true);
      setError(null);
      setProgress(0);
      
      // 模拟进度更新
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      // 执行分析
      const result = await socialNewsAnalysisService.processSocialNews(inputText);
      
      clearInterval(progressInterval);
      setProgress(100);
      
      setAnalysisResult(result);
      if (onAnalysisComplete) {
        onAnalysisComplete(result);
      }
    } catch (err) {
      console.error('分析失败:', err);
      setError(err instanceof Error ? err.message : '分析过程中发生错误');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExampleSelect = (text: string) => {
    setInputText(text);
  };

  const handleClear = () => {
    setInputText('');
    setAnalysisResult(null);
    setError(null);
    setProgress(0);
  };

  const handleRetry = () => {
    handleAnalyze();
  };

  return (
    <Card className={`min-w-[400px] ${className}`}>
      <CardHeader className="flex gap-3">
        <FaBrain className="text-2xl text-primary" />
        <div className="flex flex-col">
          <p className="text-md">社会时事分析</p>
          <p className="text-small text-default-500">分析抽象概念及其关系</p>
        </div>
      </CardHeader>
      
      <Divider />
      
      <CardBody>
        {/* 输入区域 */}
        <div className="space-y-4 mb-6">
          <Textarea
            label="输入社会时事文本"
            placeholder="请输入要分析的社会时事文本..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            minRows={4}
            maxRows={10}
            isDisabled={isAnalyzing}
          />
          
          {/* 示例文本 */}
          <div>
            <p className="text-small text-default-500 mb-2">示例文本:</p>
            <div className="flex flex-wrap gap-2">
              {exampleTexts.map((text, index) => (
                <Chip 
                  key={index} 
                  variant="flat" 
                  size="sm"
                  onClick={() => handleExampleSelect(text)}
                  className="cursor-pointer max-w-xs truncate"
                >
                  示例 {index + 1}
                </Chip>
              ))}
            </div>
          </div>
          
          {/* 操作按钮 */}
          <div className="flex gap-2">
            <Button
              color="primary"
              onClick={handleAnalyze}
              isLoading={isAnalyzing}
              isDisabled={!inputText.trim()}
              startContent={<FaPlay />}
            >
              开始分析
            </Button>
            
            <Button
              variant="flat"
              onClick={handleClear}
              isDisabled={isAnalyzing}
              startContent={<FaRedo />}
            >
              清除
            </Button>
          </div>
          
          {/* 进度条 */}
          {isAnalyzing && (
            <div className="space-y-2">
              <p className="text-small text-default-500">正在分析...</p>
              <Progress
                aria-label="分析进度..."
                value={progress}
                color="primary"
                showValueLabel={true}
              />
            </div>
          )}
          
          {/* 错误信息 */}
          {error && (
            <div className="bg-danger-50 border border-danger-200 rounded-lg p-3">
              <p className="text-danger text-small">错误: {error}</p>
              <Button
                size="sm"
                variant="light"
                color="danger"
                onClick={handleRetry}
                className="mt-2"
                startContent={<FaRedo />}
              >
                重试
              </Button>
            </div>
          )}
        </div>
        
        <Divider />
        
        {/* 分析结果 */}
        {analysisResult && (
          <div className="space-y-4 mt-4">
            <div className="flex items-center gap-2">
              <FaLightbulb className="text-warning" />
              <p className="text-md font-semibold">分析结果</p>
            </div>
            
            {/* 统计信息 */}
            <div className="grid grid-cols-3 gap-2">
              <Card>
                <CardBody className="p-3 text-center">
                  <p className="text-2xl font-bold text-primary">{analysisResult.summary.totalConcepts}</p>
                  <p className="text-small text-default-500">总概念</p>
                </CardBody>
              </Card>
              
              <Card>
                <CardBody className="p-3 text-center">
                  <p className="text-2xl font-bold text-secondary">{analysisResult.summary.abstractConcepts}</p>
                  <p className="text-small text-default-500">抽象概念</p>
                </CardBody>
              </Card>
              
              <Card>
                <CardBody className="p-3 text-center">
                  <p className="text-2xl font-bold text-success">{analysisResult.summary.totalRelations}</p>
                  <p className="text-small text-default-500">关系数</p>
                </CardBody>
              </Card>
            </div>
            
            {/* 关键洞察 */}
            <div>
              <h4 className="text-md font-semibold mb-2 flex items-center gap-2">
                <FaLightbulb className="text-warning" />
                关键洞察
              </h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {analysisResult.summary.keyInsights.map((insight, index) => (
                  <div key={index} className="bg-default-50 rounded-lg p-3">
                    <p className="text-small">{insight}</p>
                  </div>
                ))}
              </div>
            </div>
            
            {/* 操作按钮 */}
            <div className="flex gap-2">
              <Button
                color="secondary"
                variant="flat"
                onClick={handleClear}
                startContent={<FaRedo />}
              >
                分析新文本
              </Button>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
};

export default SocialNewsAnalyzer;