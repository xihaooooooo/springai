import { useState, useRef } from 'react';
import { UploadCloud, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { uploadKnowledgeDocument } from '../api/knowledge';

export default function KnowledgeBasePage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setSuccessMsg(null);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setSuccessMsg(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setSuccessMsg(null);
    try {
      const res = await uploadKnowledgeDocument(file);
      if (res && res.code === 200) {
        setSuccessMsg("文档已成功解析并存入知识库！");
        setFile(null); // Clear file after success
      } else {
        alert('Upload failed: ' + (res?.message || 'Unknown error'));
      }
    } catch (e) {
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8 border-b border-gray-100">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">知识库管理</h2>
          <p className="text-gray-500">上传面试题库、技术标准或公司文档，AI 分析简历时将自动参考这些内容。</p>
        </div>

        <div className="p-8">
          {successMsg && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3 text-green-800">
              <CheckCircle size={20} className="text-green-600" />
              <span className="font-medium">{successMsg}</span>
            </div>
          )}

          <div 
            className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 cursor-pointer
              ${dragActive 
                ? 'border-blue-500 bg-blue-50 scale-[1.02]' 
                : 'border-gray-200 hover:border-blue-400 hover:bg-gray-50'
              }
              ${file ? 'bg-blue-50 border-blue-200' : ''}
            `}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input 
              ref={inputRef}
              type="file" 
              accept=".pdf,.doc,.docx,.txt,.md"
              onChange={handleChange} 
              className="hidden"
            />
            
            <div className="flex flex-col items-center justify-center">
              {file ? (
                <>
                  <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                    <FileText size={32} />
                  </div>
                  <p className="text-lg font-medium text-gray-900 mb-1">{file.name}</p>
                  <p className="text-sm text-gray-500 mb-4">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    className="text-sm text-red-500 hover:text-red-600 font-medium"
                  >
                    更换文件
                  </button>
                </>
              ) : (
                <>
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors
                    ${dragActive ? 'bg-blue-200 text-blue-700' : 'bg-gray-100 text-gray-400'}
                  `}>
                    <UploadCloud size={32} />
                  </div>
                  <p className="text-lg font-medium text-gray-900 mb-2">
                    点击或拖拽文件到此处
                  </p>
                  <p className="text-sm text-gray-400">
                    支持 PDF, Word, Markdown 等格式
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <AlertCircle size={16} />
              <span>文档内容将转为向量存储</span>
            </div>
            <button 
              onClick={handleUpload}
              disabled={!file || uploading}
              className={`px-6 py-3 rounded-lg font-medium text-white shadow-lg shadow-blue-500/30 transition-all duration-300
                ${!file || uploading 
                  ? 'bg-gray-300 cursor-not-allowed shadow-none' 
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-105 hover:shadow-xl'
                }
              `}
            >
              {uploading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>处理中...</span>
                </div>
              ) : '上传到知识库'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}