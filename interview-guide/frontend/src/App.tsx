import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import UploadPage from './pages/UploadPage';
import ResumeDetailPage from './pages/ResumeDetailPage';

function Layout() {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <div className="w-64 bg-white border-r p-4">
        <h1 className="text-xl font-bold mb-8">Interview Guide</h1>
        <nav className="flex flex-col gap-2">
          <Link to="/" className="p-2 hover:bg-gray-100 rounded">Home</Link>
          <Link to="/resume" className="p-2 hover:bg-gray-100 rounded">Resume Analysis</Link>
          <Link to="/interview" className="p-2 hover:bg-gray-100 rounded">Mock Interview</Link>
          <Link to="/knowledge" className="p-2 hover:bg-gray-100 rounded">Knowledge Base</Link>
        </nav>
      </div>
      <div className="flex-1 p-8">
        <Routes>
          <Route path="/" element={<div>Welcome to Interview Guide</div>} />
          <Route path="/resume" element={<UploadPage />} />
          <Route path="/resume/:id" element={<ResumeDetailPage />} />
          <Route path="/interview" element={<div>Interview Page</div>} />
          <Route path="/knowledge" element={<div>Knowledge Base Page</div>} />
        </Routes>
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
