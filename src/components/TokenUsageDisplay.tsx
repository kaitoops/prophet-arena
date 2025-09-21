/**
 * Token使用统计显示组件
 * 在可视化界面中显示API调用的token使用情况
 */

import React, { useState, useEffect } from 'react';
import { Card, CardBody, CardHeader, Divider, Tab, Tabs } from '@nextui-org/react';
import { FaChartBar, FaChartLine, FaChartPie } from 'react-icons/fa';
import TokenUsageTracker from '../utils/TokenUsageTracker';

interface TokenUsageDisplayProps {
  className?: string;
}

const TokenUsageDisplay: React.FC<TokenUsageDisplayProps> = ({ className = '' }) => {
  const [usageSummary, setUsageSummary] = useState<any>(null);
  const [costEstimate, setCostEstimate] = useState<Record<string, number>>({});
  const [selectedTab, setSelectedTab] = useState<string>('daily');

  useEffect(() => {
    updateUsageData();
    
    // 每30秒更新一次数据
    const interval = setInterval(updateUsageData, 30000);
    
    return () => {
      clearInterval(interval);
    };
  }, []);

  const updateUsageData = () => {
    const tracker = TokenUsageTracker.getInstance();
    const summary = tracker.getUsageSummary();
    const costs = tracker.getCostEstimate();
    
    setUsageSummary(summary);
    setCostEstimate(costs);
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(2) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatCurrency = (amount: number): string => {
    return `$${amount.toFixed(4)}`;
  };

  if (!usageSummary) {
    return (
      <Card className={`min-w-[300px] ${className}`}>
        <CardHeader className="flex gap-3">
          <FaChartBar className="text-2xl" />
          <div className="flex flex-col">
            <p className="text-md">Token使用统计</p>
            <p className="text-small text-default-500">加载中...</p>
          </div>
        </CardHeader>
      </Card>
    );
  }

  const currentData = usageSummary[selectedTab as keyof typeof usageSummary];

  return (
    <Card className={`min-w-[350px] max-w-[500px] ${className}`}>
      <CardHeader className="flex gap-3">
        <FaChartBar className="text-2xl" />
        <div className="flex flex-col">
          <p className="text-md">Token使用统计</p>
          <p className="text-small text-default-500">API调用消耗详情</p>
        </div>
      </CardHeader>
      
      <Divider />
      
      <CardBody>
        <Tabs 
          aria-label="统计周期" 
          selectedKey={selectedTab} 
          onSelectionChange={(key) => setSelectedTab(key as string)}
          className="mb-4"
        >
          <Tab key="daily" title="今日" />
          <Tab key="weekly" title="本周" />
          <Tab key="monthly" title="本月" />
          <Tab key="allTime" title="总计" />
        </Tabs>

        <div className="space-y-4">
          {/* 总token数 */}
          <div className="flex justify-between items-center">
            <span className="text-default-500">总Token数</span>
            <span className="text-lg font-bold">{formatNumber(currentData.totalTokens)}</span>
          </div>

          {/* 提示token数 */}
          <div className="flex justify-between items-center">
            <span className="text-default-500">提示Token数</span>
            <span className="text-md">{formatNumber(currentData.promptTokens)}</span>
          </div>

          {/* 完成token数 */}
          <div className="flex justify-between items-center">
            <span className="text-default-500">完成Token数</span>
            <span className="text-md">{formatNumber(currentData.completionTokens)}</span>
          </div>

          <Divider />

          {/* 成本估算 */}
          <div className="flex justify-between items-center">
            <span className="text-default-500">成本估算</span>
            <span className="text-md font-semibold">
              {formatCurrency(costEstimate[`${selectedTab}Cost`] || 0)}
            </span>
          </div>

          <Divider />

          {/* 操作类型统计 */}
          <div>
            <h4 className="text-md font-semibold mb-2">操作类型统计</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {Object.entries(currentData.operations).length > 0 ? (
                Object.entries(currentData.operations).map(([operation, tokens]) => (
                  <div key={operation} className="flex justify-between items-center">
                    <span className="text-small text-default-500 truncate mr-2">{operation}</span>
                    <span className="text-small">{formatNumber(tokens as number)}</span>
                  </div>
                ))
              ) : (
                <p className="text-small text-default-400">暂无操作记录</p>
              )}
            </div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-2 mt-4">
          <button 
            className="text-xs bg-default-100 hover:bg-default-200 px-2 py-1 rounded"
            onClick={updateUsageData}
          >
            刷新
          </button>
          <button 
            className="text-xs bg-default-100 hover:bg-default-200 px-2 py-1 rounded"
            onClick={() => TokenUsageTracker.getInstance().clearHistory()}
          >
            清除记录
          </button>
        </div>
      </CardBody>
    </Card>
  );
};

export default TokenUsageDisplay;