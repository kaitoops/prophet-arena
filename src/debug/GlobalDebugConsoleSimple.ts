/**
 * Global Debug Console
 * Simplified version to avoid character encoding issues
 */

import VisualizationStateAnalyzer from './VisualizationStateAnalyzer';
import SmartVisualizationDebugger from './SmartVisualizationDebugger';
import PageStateCapture from './PageStateCapture';
import ApiUsageDiagnostics from './ApiUsageDiagnostics';
import FixVisualizationIssues from './FixVisualizationIssues';

class GlobalDebugConsole {
  private static instance: GlobalDebugConsole;

  static getInstance(): GlobalDebugConsole {
    if (!GlobalDebugConsole.instance) {
      GlobalDebugConsole.instance = new GlobalDebugConsole();
    }
    return GlobalDebugConsole.instance;
  }

  /**
   * Show help
   */
  help() {
    console.log("==================================================");
    console.log("           Visualization Debug Console");
    console.log("==================================================");
    console.log("");
    console.log("Basic Debug Commands:");
    console.log("--------------------------------------------------");
    console.log("• debug.help()                    - Show this help");
    console.log("• debug.status()                  - Quick status check");
    console.log("• debug.fix()                     - One-click smart fix");
    console.log("• debug.analyze()                 - Detailed state analysis");
    console.log("• debug.lookAtPage()              - AI view page state");
    console.log("");
    console.log("Professional Debug Commands:");
    console.log("--------------------------------------------------");
    console.log("• debug.fullTest()                - Run full diagnostic test");
    console.log("• debug.refreshActions()          - Force re-extract Action relations");
    console.log("• debug.createEntities()          - Create default entity nodes");
    console.log("• debug.resetRefresher()          - Reset VisualRefresher");
    console.log("• debug.fixVisualization()        - Fix visualization issues");
    console.log("");
    console.log("Report Generation Commands:");
    console.log("--------------------------------------------------");
    console.log("• debug.report()                  - Generate state report");
    console.log("• debug.textReport()              - Generate text report");
    console.log("• debug.pageReport()              - Generate page state report");
    console.log("");
    console.log("Quick Fix Commands:");
    console.log("--------------------------------------------------");
    console.log("• debug.quickFix()                - Quick fix empty modules");
    console.log("• debug.emergency()               - Emergency fix mode");
    console.log("");
    console.log("API Diagnostic Commands:");
    console.log("--------------------------------------------------");
    console.log("• debug.apiStatus()               - Check API usage status");
    console.log("• debug.apiFix()                  - Fix API usage issues");
    console.log("• debug.syncApiKey()              - Force sync API key");
    console.log("• debug.apiReport()               - Generate API usage report");
    console.log("");
    console.log("Tips:");
    console.log("• If you see \"5 empty modules\", run: debug.fix()");
    console.log("• For detailed analysis, run: debug.fullTest()");
    console.log("• To see how AI \"views\" the page, run: debug.lookAtPage()");
  }

  /**
   * Quick status check
   */
  status() {
    console.log("Quick status check...");
    const pageCapture = PageStateCapture.getInstance();
    return pageCapture.generateQuickDiagnosis();
  }

  /**
   * One-click smart fix
   */
  async fix() {
    console.log("Starting one-click smart fix...");
    const smartDebugger = SmartVisualizationDebugger.getInstance();
    const result = await smartDebugger.diagnoseAndFix();
    
    console.log("Fix result summary:");
    console.log("Success:", result.applied.length, "items");
    console.log("Failed:", result.failed.length, "items");
    console.log("Manual intervention needed:", result.needsManualIntervention.length, "items");
    
    // Show final status
    this.status();
    
    return result;
  }

  /**
   * Detailed state analysis
   */
  analyze() {
    console.log("Performing detailed state analysis...");
    const analyzer = VisualizationStateAnalyzer.getInstance();
    return analyzer.printDiagnosticReport();
  }

  /**
   * AI view page state
   */
  lookAtPage() {
    console.log("AI is viewing the page...");
    const pageCapture = PageStateCapture.getInstance();
    return pageCapture.aiLookAtPage();
  }

  /**
   * Run full diagnostic test
   */
  async fullTest() {
    console.log("Starting full diagnostic test...");
    const smartDebugger = SmartVisualizationDebugger.getInstance();
    return await smartDebugger.runComprehensiveTest();
  }

  /**
   * Quick fix empty modules
   */
  async quickFix() {
    console.log("Quick fix for empty modules...");
    const smartDebugger = SmartVisualizationDebugger.getInstance();
    return await smartDebugger.quickFixEmptyModules();
  }

  /**
   * Emergency fix mode
   */
  emergency() {
    console.log("Starting emergency fix mode...");
    console.log("This will reset all visualization states!");
    
    try {
      // Reset all states
      const { useModelStore } = require('../model/Model');
      const { VisualRefresher } = require('../model/prompts/textExtractors/VisualRefresher');
      
      useModelStore.getState().setActionEdges([]);
      useModelStore.getState().setEntityNodes([]);
      useModelStore.getState().setLocationNodes([]);
      VisualRefresher.getInstance().reset();
      
      console.log("Emergency reset completed, please restart visualization function");
      
      // Then try smart fix
      setTimeout(async () => {
        await this.fix();
      }, 1000);
      
    } catch (error) {
      console.error("Emergency fix failed:", error);
    }
  }

  /**
   * Generate state report
   */
  report() {
    const analyzer = VisualizationStateAnalyzer.getInstance();
    return analyzer.generateStateReport();
  }

  /**
   * Generate text report
   */
  textReport() {
    const analyzer = VisualizationStateAnalyzer.getInstance();
    return analyzer.generateTextReport();
  }

  /**
   * Generate page state report
   */
  pageReport() {
    const pageCapture = PageStateCapture.getInstance();
    return pageCapture.capturePageState();
  }

  /**
   * Check API usage status
   */
  async apiStatus() {
    console.log("Checking API usage status...");
    const apiDiag = ApiUsageDiagnostics.getInstance();
    return await apiDiag.diagnoseApiUsage();
  }

  /**
   * Fix API usage issues
   */
  async apiFix() {
    console.log("Fixing API usage issues...");
    const apiDiag = ApiUsageDiagnostics.getInstance();
    return await apiDiag.diagnoseAndFixApiUsage();
  }

  /**
   * Force sync API key
   */
  syncApiKey() {
    console.log("Force syncing API key...");
    try {
      const result = (window as any).apiKeySyncManager.forceSyncAll();
      console.log("API key sync " + (result ? "successful" : "failed"));
      return result;
    } catch (error) {
      console.error("API key sync failed:", error);
      return false;
    }
  }

  /**
   * Generate API usage report
   */
  apiReport() {
    console.log("Generating API usage report...");
    const apiDiag = ApiUsageDiagnostics.getInstance();
    const report = apiDiag.generateApiUsageReport();
    console.log(report);
    return report;
  }

  /**
   * Create default entity nodes
   */
  createEntities() {
    console.log("Creating default entity nodes...");
    try {
      const { useModelStore } = require('../model/Model');
      
      const defaultEntities = [
        {
          id: 'entity_debug_1',
          position: { x: 150, y: 150 },
          data: {
            name: 'Debug Person A',
            emoji: '👤',
            properties: [
              { name: 'importance', value: 8 },
              { name: 'influence', value: 7 }
            ]
          }
        },
        {
          id: 'entity_debug_2', 
          position: { x: 350, y: 150 },
          data: {
            name: 'Debug Person B',
            emoji: '🧑',
            properties: [
              { name: 'importance', value: 6 },
              { name: 'influence', value: 5 }
            ]
          }
        }
      ];

      useModelStore.getState().setEntityNodes(defaultEntities);
      console.log("Debug entity nodes created");
    } catch (error) {
      console.error("Failed to create entity nodes:", error);
    }
  }

  /**
   * Reset VisualRefresher
   */
  resetRefresher() {
    console.log("Resetting VisualRefresher...");
    try {
      const { VisualRefresher } = require('../model/prompts/textExtractors/VisualRefresher');
      const refresher = VisualRefresher.getInstance();
      refresher.reset();
      refresher.onUpdate = () => console.log("VisualRefresher update");
      refresher.onRefreshDone = () => console.log("VisualRefresher done");
      console.log("VisualRefresher reset completed");
    } catch (error) {
      console.error("Failed to reset VisualRefresher:", error);
    }
  }

  /**
   * Fix visualization issues
   */
  async fixVisualization() {
    console.log("Starting visualization fix...");
    const fixer = FixVisualizationIssues;
    return await fixer.diagnoseAndFix();
  }

  /**
   * Show version info
   */
  version() {
    console.log("Visualization Debug Console v1.0.0");
    console.log("==================================================");
    console.log("Features:");
    console.log("• Smart state analysis");
    console.log("• Automatic problem fixing");
    console.log("• AI page recognition");
    console.log("• One-click fix for empty modules");
    console.log("• Detailed diagnostic reports");
    console.log("==================================================");
  }

  /**
   * Initialize debug console
   */
  init() {
    console.log("Visualization Debug Console Started!");
    console.log("==================================================");
    console.log("Quick Start:");
    console.log("• See empty modules? Type: debug.fix()");
    console.log("• Need detailed analysis? Type: debug.fullTest()");
    console.log("• View all commands? Type: debug.help()");
    console.log("");
    console.log("Global Access: window.debug or just debug");
    console.log("==================================================");
  }
}

// Create global instance
const debugConsole = GlobalDebugConsole.getInstance();

// Mount to global object
(window as any).debug = debugConsole;
(window as any).GlobalDebugConsole = GlobalDebugConsole;

// Auto initialize
debugConsole.init();

export default GlobalDebugConsole;