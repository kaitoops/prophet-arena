import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
// 导入i18n国际化配置
import './i18n'

console.log('main.tsx: About to render App component');

ReactDOM.createRoot(document.getElementById('root')!).render(
    <App />
)

console.log('main.tsx: App component rendered');
