/**
 * API Usage Diagnostics Tool
 * Specifically used to check why the API interface shows 0 usage
 */

import { useModelStore } from '../model/Model';
import { VisualRefresher } from '../model/prompts/textExtractors/VisualRefresher';
import ApiKeyStorage from '../utils/ApiKeyStorage';
import { apiKeySyncManager } from '../utils/ApiKeySyncManager';

export class ApiUsageDiagnostics {
  private static instance: ApiUsageDiagnostics;

  static getInstance(): ApiUsageDiagnostics {
    if (!ApiUsageDiagnostics.instance) {
      ApiUsageDiagnostics.instance = new ApiUsageDiagnostics();
    }
    return ApiUsageDiagnostics.instance;
  }

  /**
   * Diagnose API usage issues
   */
  async diagnoseApiUsage(): Promise<void> {
    console.log('\nStarting API Usage Diagnostics...');
    console.log('==================================================');
    
    try {
      // 1. Check API key status
      await this.checkApiKeyStatus();
      
      // 2. Check API key sync status
      await this.checkApiKeySync();
      
      // 3. Check VisualRefresher status
      await this.checkVisualRefresher();
      
      // 4. Check model state
      await this.checkModelState();
      
      // 5. Check network connectivity
      await this.checkNetworkConnectivity();
      
      // 6. Generate fix recommendations
      this.generateFixRecommendations();
      
    } catch (error) {
      console.error('Error during diagnostics:', error);
    }
    
    console.log('==================================================');
  }

  /**
   * Check API key status
   */
  private async checkApiKeyStatus(): Promise<void> {
    console.log('\nAPI Key Status Check');
    console.log('--------------------------------------------------');
    
    try {
      const currentKey = ApiKeyStorage.getApiKey();
      const isValid = currentKey && ApiKeyStorage.validateApiKey(currentKey);
      
      console.log(`Current API Key: ${currentKey ? 'Set' : 'Not Set'}`);
      console.log(`Key Validity: ${isValid ? 'Valid' : 'Invalid'}`);
      
      if (currentKey) {
        console.log(`Key Length: ${currentKey.length} characters`);
        console.log(`Key Format: ${currentKey.startsWith('sk-') ? 'Correct' : 'Incorrect'}`);
      }
      
    } catch (error) {
      console.error('API key status check failed:', error);
    }
  }

  /**
   * Check API key sync status
   */
  private async checkApiKeySync(): Promise<void> {
    console.log('\nAPI Key Sync Check');
    console.log('--------------------------------------------------');
    
    try {
      const syncStatus = apiKeySyncManager.getSyncStatus();
      
      console.log(`Sync Manager Initialized: ${syncStatus.isInitialized ? 'Yes' : 'No'}`);
      console.log(`Valid Key Exists: ${syncStatus.hasValidKey ? 'Yes' : 'No'}`);
      console.log(`Key Synced: ${syncStatus.isKeySynced ? 'Yes' : 'No'}`);
      console.log(`Service Count: ${syncStatus.serviceCount} services`);
      
      if (!syncStatus.isInitialized) {
        console.log('Warning: Sync manager not initialized');
      }
      
      if (!syncStatus.hasValidKey) {
        console.log('Warning: No valid API key');
      }
      
    } catch (error) {
      console.error('API key sync check failed:', error);
    }
  }

  /**
   * Check VisualRefresher status
   */
  private async checkVisualRefresher(): Promise<void> {
    console.log('\nVisualRefresher Status Check');
    console.log('--------------------------------------------------');
    
    try {
      const refresher = VisualRefresher.getInstance();
      const modelState = useModelStore.getState();
      
      console.log(`VisualRefresher Instance: ${refresher ? 'Exists' : 'Missing'}`);
      console.log(`PreviousText Length: ${refresher?.previousText?.length || 0} characters`);
      console.log(`Text State Length: ${modelState.text?.length || 0} characters`);
      console.log(`Entity Nodes Count: ${modelState.entityNodes?.length || 0} nodes`);
      console.log(`Location Nodes Count: ${modelState.locationNodes?.length || 0} nodes`);
      console.log(`Action Edges Count: ${modelState.actionEdges?.length || 0} edges`);
      
      // Check if there's text but no actions
      if (modelState.text && modelState.text.length > 0 && modelState.actionEdges.length === 0) {
        console.log('Issue Found: Text exists but no Action relations - API call may have failed');
      }
      
    } catch (error) {
      console.error('VisualRefresher status check failed:', error);
    }
  }

  /**
   * Check model state
   */
  private async checkModelState(): Promise<void> {
    console.log('\nModel State Check');
    console.log('--------------------------------------------------');
    
    try {
      const modelState = useModelStore.getState();
      
      console.log(`Text State: ${modelState.text ? 'Has Content' : 'No Content'}`);
      console.log(`Text Length: ${modelState.text?.length || 0} characters`);
      
      if (modelState.text) {
        // Check for sentence endings
        const hasSentenceEndings = /[.!?]/.test(modelState.text);
        console.log(`Sentence Endings: ${hasSentenceEndings ? 'Present' : 'Missing'}`);
        
        // Check text length
        if (modelState.text.length < 50) {
          console.log('Warning: Text too short, may affect Action extraction');
        }
      }
      
    } catch (error) {
      console.error('Model state check failed:', error);
    }
  }

  /**
   * Check network connectivity
   */
  private async checkNetworkConnectivity(): Promise<void> {
    console.log('\nNetwork Connectivity Check');
    console.log('--------------------------------------------------');
    
    try {
      // Check navigator.onLine
      console.log(`Browser Online Status: ${navigator.onLine ? 'Online' : 'Offline'}`);
      
      // Check for network error logs
      if (typeof window !== 'undefined' && (window as any).networkErrorLog) {
        const errorLog = (window as any).networkErrorLog;
        console.log(`Network Error Logs: ${errorLog.length} entries`);
        if (errorLog.length > 0) {
          console.log('Recent Network Error:', errorLog[errorLog.length - 1]);
        }
      } else {
        console.log('No network error logs');
      }
      
    } catch (error) {
      console.error('Network connectivity check failed:', error);
    }
  }

  /**
   * Generate fix recommendations
   */
  private generateFixRecommendations(): void {
    console.log('\nFix Recommendations');
    console.log('--------------------------------------------------');
    
    const modelState = useModelStore.getState();
    const currentKey = ApiKeyStorage.getApiKey();
    const isValidKey = currentKey && ApiKeyStorage.validateApiKey(currentKey);
    const syncStatus = apiKeySyncManager.getSyncStatus();
    
    // Check API key issues
    if (!currentKey) {
      console.log('1. Set API Key');
      console.log('   Solution: Enter your OpenAI API key on the homepage');
    } else if (!isValidKey) {
      console.log('1. Fix API Key');
      console.log('   Solution: Check if API key format is correct (should start with sk-)');
    } else if (!syncStatus.isKeySynced) {
      console.log('1. Sync API Key');
      console.log('   Solution: Run debug.syncApiKey() or refresh the page');
    }
    
    // Check text issues
    if (!modelState.text || modelState.text.length === 0) {
      console.log('2. Provide Story Text');
      console.log('   Solution: Ensure story is generated and visualization interface is entered');
    } else if (modelState.text.length < 50) {
      console.log('2. Increase Text Content');
      console.log('   Solution: Use longer story text to improve Action extraction success rate');
    }
    
    // Check entity issues
    if (modelState.entityNodes.length < 2) {
      console.log('3. Create More Entities');
      console.log('   Solution: At least 2 entities needed to generate Action relations');
    }
    
    // General fix recommendations
    console.log('4. Execute One-Click Fix');
    console.log('   Solution: Run debug.fix() to automatically diagnose and fix issues');
    
    console.log('5. Force Re-Extraction');
    console.log('   Solution: Run debug.refreshActions() to force re-extract Action relations');
  }

  /**
   * Force sync API key
   */
  async forceSyncApiKey(): Promise<boolean> {
    console.log('\nForce Sync API Key...');
    
    try {
      const result = apiKeySyncManager.forceSyncAll();
      console.log(`API key sync ${result ? 'successful' : 'failed'}`);
      return result;
    } catch (error) {
      console.error('API key sync failed:', error);
      return false;
    }
  }

  /**
   * Diagnose and fix API usage issues
   */
  async diagnoseAndFixApiUsage(): Promise<void> {
    console.log('\nStarting API Usage Issue Diagnosis and Fix...');
    
    // 1. Run full diagnostics
    await this.diagnoseApiUsage();
    
    // 2. Force sync API key
    const syncSuccess = await this.forceSyncApiKey();
    
    if (syncSuccess) {
      console.log('API key sync completed, now trying to re-extract Action relations...');
      
      // 3. Try to re-extract Action relations
      try {
        const refresher = VisualRefresher.getInstance();
        const modelState = useModelStore.getState();
        
        if (modelState.text && modelState.text.length > 0) {
          // Reset and re-extract
          refresher.reset();
          refresher.previousText = '';
          
          console.log('Starting to re-extract Action relations...');
          refresher.refreshFromText(modelState.text);
          console.log('Action relation extraction triggered');
        } else {
          console.log('No text content available for Action relation extraction');
        }
      } catch (error) {
        console.error('Failed to re-extract Action relations:', error);
      }
    } else {
      console.log('API key sync failed, cannot continue fixing');
    }
  }

  /**
   * Generate detailed API usage report
   */
  generateApiUsageReport(): string {
    let report = '\nAPI Usage Report\n';
    report += '==================================================\n';
    
    try {
      const currentKey = ApiKeyStorage.getApiKey();
      const syncStatus = apiKeySyncManager.getSyncStatus();
      const modelState = useModelStore.getState();
      const refresher = VisualRefresher.getInstance();
      
      report += `Check Time: ${new Date().toLocaleString()}\n`;
      report += `API Key Status: ${currentKey ? 'Set' : 'Not Set'}\n`;
      report += `Key Validity: ${currentKey && ApiKeyStorage.validateApiKey(currentKey) ? 'Valid' : 'Invalid'}\n`;
      report += `Sync Status: ${syncStatus.isKeySynced ? 'Synced' : 'Not Synced'}\n`;
      report += `Text Length: ${modelState.text?.length || 0} characters\n`;
      report += `Entity Count: ${modelState.entityNodes?.length || 0} nodes\n`;
      report += `Location Count: ${modelState.locationNodes?.length || 0} nodes\n`;
      report += `Action Count: ${modelState.actionEdges?.length || 0} edges\n`;
      report += `PreviousText Length: ${refresher?.previousText?.length || 0} characters\n`;
      
      if (modelState.text && modelState.actionEdges.length === 0) {
        report += '\nCritical Issue: Text exists but no Action relations\n';
        report += 'This explains why API shows 0 usage - VisualRefresher failed to call API\n';
      }
      
    } catch (error) {
      report += `Report generation failed: ${error}\n`;
    }
    
    report += '==================================================';
    return report;
  }
}

// Mount to global object
(window as any).ApiUsageDiagnostics = ApiUsageDiagnostics;
(window as any).apiDiag = ApiUsageDiagnostics.getInstance();

console.log('\nAPI Usage Diagnostics Tool Loaded!');
console.log('Usage:');
console.log('  • apiDiag.diagnoseApiUsage() - Diagnose API usage issues');
console.log('  • apiDiag.diagnoseAndFixApiUsage() - Diagnose and fix API usage issues');
console.log('  • apiDiag.generateApiUsageReport() - Generate API usage report');
console.log('  • apiDiag.forceSyncApiKey() - Force sync API key');

export default ApiUsageDiagnostics;