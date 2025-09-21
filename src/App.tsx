import { useEffect } from 'react';
import Launcher from './view/Launcher';
import { apiKeySyncManager } from './utils/ApiKeySyncManager';

function App() {
  // 初始化API密钥同步管理器
  useEffect(() => {
    apiKeySyncManager.initialize();
    
    // 清理函数
    return () => {
      apiKeySyncManager.cleanup();
    };
  }, []);

  return (
    <div style={{ 
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
    }}>
      <Launcher />
    </div>
  );
}

export default App;