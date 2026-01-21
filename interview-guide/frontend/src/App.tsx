import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  FileText, 
  LayoutDashboard, 
  MessageSquare, 
  BookOpen, 
  Menu,
  GraduationCap
} from 'lucide-react';
import UploadPage from './pages/UploadPage';
import ResumeDetailPage from './pages/ResumeDetailPage';
import KnowledgeBasePage from './pages/KnowledgeBasePage';

function Layout() {
  const location = useLocation();
  
  const isActive = (path: string) => {
    return location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
  };

  const navItems = [
    { path: '/', label: '首页', icon: <LayoutDashboard size={20} /> },
    { path: '/resume', label: '简历分析', icon: <FileText size={20} /> },
    { path: '/interview', label: '模拟面试', icon: <MessageSquare size={20} /> },
    { path: '/knowledge', label: '知识库', icon: <BookOpen size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans text-gray-900">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm fixed h-full z-10">
        <div className="p-6 flex items-center gap-3 border-b border-gray-100">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <GraduationCap size={24} />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
            sain的面试
          </h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path} 
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group
                ${isActive(item.path) 
                  ? 'bg-blue-50 text-blue-700 font-medium shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
            >
              <span className={`transition-colors duration-200 ${isActive(item.path) ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-gray-50 border border-gray-100">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
              U
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">User</p>
              <p className="text-xs text-gray-500 truncate">user@example.com</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-64">
        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 h-16 px-8 flex items-center justify-between sticky top-0 z-10 bg-opacity-90 backdrop-blur-sm">
          <h2 className="text-lg font-semibold text-gray-800">
            {navItems.find(i => isActive(i.path))?.label || 'Dashboard'}
          </h2>
          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
              <Menu size={20} />
            </button>
          </div>
        </header>

        <main className="p-8 max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={
              <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">欢迎使用 sain的面试</h2>
                <p className="text-gray-600 leading-relaxed">
                  这是一个基于 Spring AI 的智能面试辅助系统。请从左侧菜单选择功能开始：
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                  <Link to="/resume" className="group p-6 rounded-xl border border-gray-200 hover:border-blue-200 hover:shadow-md transition-all duration-300 bg-gradient-to-br from-white to-gray-50">
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <FileText size={24} />
                    </div>
                    <h3 className="font-bold text-lg mb-2 text-gray-800">简历智能分析</h3>
                    <p className="text-sm text-gray-500">上传简历，AI 自动评分并提供深度优化建议。</p>
                  </Link>
                  <div className="p-6 rounded-xl border border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed">
                    <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4">
                      <MessageSquare size={24} />
                    </div>
                    <h3 className="font-bold text-lg mb-2 text-gray-800">AI 模拟面试</h3>
                    <p className="text-sm text-gray-500">即将推出：基于简历的个性化模拟面试。</p>
                  </div>
                  <Link to="/knowledge" className="group p-6 rounded-xl border border-gray-200 hover:border-green-200 hover:shadow-md transition-all duration-300 bg-gradient-to-br from-white to-gray-50">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <BookOpen size={24} />
                    </div>
                    <h3 className="font-bold text-lg mb-2 text-gray-800">知识库问答</h3>
                    <p className="text-sm text-gray-500">RAG 增强的面试题库问答，支持文档上传与实时对话。</p>
                  </Link>
                </div>
              </div>
            } />
            <Route path="/resume" element={<UploadPage />} />
            <Route path="/resume/:id" element={<ResumeDetailPage />} />
            <Route path="/interview" element={<div className="p-8 text-center text-gray-500">模拟面试功能开发中...</div>} />
            <Route path="/knowledge" element={<KnowledgeBasePage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;
