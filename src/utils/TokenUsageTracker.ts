/**
 * Token使用统计管理器
 * 用于跟踪和统计API调用的token使用情况
 */

export interface TokenUsageRecord {
  timestamp: number; // Unix timestamp
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  operation: string; // 操作类型，如"action_extraction", "entity_extraction"等
}

export interface TokenUsageSummary {
  daily: {
    date: string;
    totalTokens: number;
    promptTokens: number;
    completionTokens: number;
    operations: Record<string, number>;
  };
  weekly: {
    startDate: string;
    endDate: string;
    totalTokens: number;
    promptTokens: number;
    completionTokens: number;
    operations: Record<string, number>;
  };
  monthly: {
    month: string;
    totalTokens: number;
    promptTokens: number;
    completionTokens: number;
    operations: Record<string, number>;
  };
  allTime: {
    totalTokens: number;
    promptTokens: number;
    completionTokens: number;
    operations: Record<string, number>;
  };
}

class TokenUsageTracker {
  private static instance: TokenUsageTracker;
  private storageKey = 'vsw_token_usage_records';
  private records: TokenUsageRecord[] = [];

  private constructor() {
    this.loadRecords();
  }

  static getInstance(): TokenUsageTracker {
    if (!TokenUsageTracker.instance) {
      TokenUsageTracker.instance = new TokenUsageTracker();
    }
    return TokenUsageTracker.instance;
  }

  /**
   * 记录一次token使用
   */
  recordUsage(record: Omit<TokenUsageRecord, 'timestamp'>): void {
    const usageRecord: TokenUsageRecord = {
      ...record,
      timestamp: Date.now()
    };

    this.records.push(usageRecord);
    this.saveRecords();
    
    console.log(`📝 Token使用记录: ${record.operation} - ${record.totalTokens} tokens`);
  }

  /**
   * 获取使用统计摘要
   */
  getUsageSummary(): TokenUsageSummary {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const oneWeekAgo = new Date(today);
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const oneMonthAgo = new Date(today);
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    // 今日统计
    const dailyRecords = this.records.filter(record => 
      new Date(record.timestamp) >= today
    );

    const dailySummary = this.calculateSummary(dailyRecords, today.toISOString().split('T')[0]);

    // 本周统计
    const weeklyRecords = this.records.filter(record => 
      new Date(record.timestamp) >= oneWeekAgo
    );

    const weeklySummary = this.calculateSummary(weeklyRecords, `${oneWeekAgo.toISOString().split('T')[0]} to ${today.toISOString().split('T')[0]}`);

    // 本月统计
    const monthlyRecords = this.records.filter(record => 
      new Date(record.timestamp) >= oneMonthAgo
    );

    const monthName = oneMonthAgo.toLocaleString('default', { month: 'long', year: 'numeric' });
    const monthlySummary = this.calculateSummary(monthlyRecords, monthName);

    // 全部统计
    const allTimeSummary = this.calculateSummary(this.records, 'All Time');

    return {
      daily: dailySummary,
      weekly: weeklySummary,
      monthly: monthlySummary,
      allTime: allTimeSummary
    };
  }

  /**
   * 计算统计摘要
   */
  private calculateSummary(records: TokenUsageRecord[], period: string): any {
    const totalTokens = records.reduce((sum, record) => sum + record.totalTokens, 0);
    const promptTokens = records.reduce((sum, record) => sum + record.promptTokens, 0);
    const completionTokens = records.reduce((sum, record) => sum + record.completionTokens, 0);

    // 按操作类型统计
    const operations: Record<string, number> = {};
    records.forEach(record => {
      if (!operations[record.operation]) {
        operations[record.operation] = 0;
      }
      operations[record.operation] += record.totalTokens;
    });

    return {
      period,
      totalTokens,
      promptTokens,
      completionTokens,
      operations
    };
  }

  /**
   * 清除历史记录
   */
  clearHistory(): void {
    this.records = [];
    this.saveRecords();
    console.log('🗑️ Token使用记录已清除');
  }

  /**
   * 获取所有记录
   */
  getAllRecords(): TokenUsageRecord[] {
    return [...this.records];
  }

  /**
   * 获取指定时间段的记录
   */
  getRecordsByTimeRange(startTime: number, endTime: number): TokenUsageRecord[] {
    return this.records.filter(record => 
      record.timestamp >= startTime && record.timestamp <= endTime
    );
  }

  /**
   * 加载记录
   */
  private loadRecords(): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        this.records = JSON.parse(stored);
        console.log(`📊 已加载 ${this.records.length} 条Token使用记录`);
      }
    } catch (error) {
      console.error('❌ 加载Token使用记录失败:', error);
      this.records = [];
    }
  }

  /**
   * 保存记录
   */
  private saveRecords(): void {
    try {
      // 只保存最近1000条记录以避免localStorage过载
      const recordsToSave = this.records.slice(-1000);
      localStorage.setItem(this.storageKey, JSON.stringify(recordsToSave));
    } catch (error) {
      console.error('❌ 保存Token使用记录失败:', error);
    }
  }

  /**
   * 导出统计数据
   */
  exportData(): string {
    const summary = this.getUsageSummary();
    return JSON.stringify(summary, null, 2);
  }

  /**
   * 获取成本估算（基于OpenAI定价）
   */
  getCostEstimate(): Record<string, number> {
    const summary = this.getUsageSummary();
    
    // 基于gpt-4o pricing (示例价格，实际价格可能不同)
    // $5.00 / 1M prompt tokens, $15.00 / 1M completion tokens
    const promptCostPerMillion = 5.0;
    const completionCostPerMillion = 15.0;

    return {
      dailyCost: (summary.daily.promptTokens / 1000000) * promptCostPerMillion + 
                 (summary.daily.completionTokens / 1000000) * completionCostPerMillion,
      weeklyCost: (summary.weekly.promptTokens / 1000000) * promptCostPerMillion + 
                  (summary.weekly.completionTokens / 1000000) * completionCostPerMillion,
      monthlyCost: (summary.monthly.promptTokens / 1000000) * promptCostPerMillion + 
                   (summary.monthly.completionTokens / 1000000) * completionCostPerMillion,
      allTimeCost: (summary.allTime.promptTokens / 1000000) * promptCostPerMillion + 
                   (summary.allTime.completionTokens / 1000000) * completionCostPerMillion
    };
  }
}

// 挂载到全局对象
(window as any).TokenUsageTracker = TokenUsageTracker;

export default TokenUsageTracker;