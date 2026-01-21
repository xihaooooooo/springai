import { useState, useRef, useEffect } from 'react';
import { UploadCloud, FileText, AlertCircle, CheckCircle, Send, User, Bot, Loader2 } from 'lucide-react';
import { uploadKnowledgeDocument } from '../api/knowledge';
import Markdown from 'react-markdown';

interface Message {
  role: 'user' | 'ai';
  content: string;
}

export default function KnowledgeBasePage() {
  // Upload State
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Chat State
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: '你好！我是你的知识库助手。你可以问我关于已上传文档的任何问题。' }
  ]);
  const [query, setQuery] = useState('');
  const [streaming, setStreaming] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // --- Upload Handlers ---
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
        setFile(null);
      } else {
        alert('Upload failed: ' + (res?.message || 'Unknown error'));
      }
    } catch (e) {
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  // --- Chat Handlers ---
  const handleSendMessage = async () => {
    if (!query.trim() || streaming) return;

    const userQuery = query.trim();
    setQuery('');
    setMessages(prev => [...prev, { role: 'user', content: userQuery }]);
    setStreaming(true);

    try {
      // Create a new AI message placeholder
      setMessages(prev => [...prev, { role: 'ai', content: '' }]);

      const response = await fetch('/api/rag/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: userQuery }),
      });

      if (!response.ok || !response.body) {
        throw new Error('Network response was not ok');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiContent = '';
      let buffer = ''; // Buffer for incomplete lines

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        // Append new chunk to buffer
        buffer += text;
        
        // Process buffer line by line
        const lines = buffer.split('\n');
        
        // The last line might be incomplete, so we keep it in the buffer
        // unless the stream is done (handled by loop exit, but for safety in loop we check)
        // Actually, split will put the incomplete part in the last element if no newline at end
        buffer = lines.pop() || ''; 

        for (const line of lines) {
          if (line.trim().startsWith('data:')) {
            const content = line.trim().substring(5); // Remove "data:"
            aiContent += content;
          }
        }

        // Update UI with accumulated content
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].content = aiContent;
          return newMessages;
        });
      }
      
      // Process any remaining buffer content after stream ends
      if (buffer.trim().startsWith('data:')) {
          aiContent += buffer.trim().substring(5);
          setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].content = aiContent;
            return newMessages;
          });
      }

    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'ai', content: '抱歉，遇到了一些错误，请稍后重试。' }]);
    } finally {
      setStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-120px)]">
      
      {/* Left Column: Upload (Compact) */}
      <div className="lg:col-span-1 space-y-6 overflow-y-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <UploadCloud className="text-blue-600" />
            上传知识库
          </h2>
          
          {successMsg && (
            <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-2 text-green-800 text-sm">
              <CheckCircle size={16} className="text-green-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <div 
            className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 cursor-pointer
              ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-400 hover:bg-gray-50'}
              ${file ? 'bg-blue-50 border-blue-200' : ''}
            `}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input ref={inputRef} type="file" accept=".pdf,.doc,.docx,.txt,.md" onChange={handleChange} className="hidden" />
            
            <div className="flex flex-col items-center justify-center">
              {file ? (
                <>
                  <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-2">
                    <FileText size={20} />
                  </div>
                  <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{file.name}</p>
                  <button onClick={(e) => { e.stopPropagation(); setFile(null); }} className="text-xs text-red-500 hover:text-red-600 mt-2">
                    移除
                  </button>
                </>
              ) : (
                <>
                  <UploadCloud size={24} className="text-gray-400 mb-2" />
                  <p className="text-sm text-gray-500">点击或拖拽上传</p>
                </>
              )}
            </div>
          </div>

          <button 
            onClick={handleUpload}
            disabled={!file || uploading}
            className={`w-full mt-4 py-2.5 rounded-lg font-medium text-white text-sm transition-all
              ${!file || uploading ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-md'}
            `}
          >
            {uploading ? '处理中...' : '开始上传'}
          </button>
        </div>
        
        <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
          <h3 className="font-bold text-blue-800 mb-2 text-sm">使用说明</h3>
          <ul className="text-sm text-blue-700 space-y-2 list-disc pl-4">
            <li>上传 PDF、Word 或 Markdown 文档。</li>
            <li>系统会自动提取文本并存入向量数据库。</li>
            <li>在右侧聊天框提问，AI 会基于文档回答。</li>
          </ul>
        </div>
      </div>

      {/* Right Column: Chat Interface */}
      <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden h-full">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <h2 className="font-bold text-gray-800">知识库问答助手</h2>
          </div>
          <span className="text-xs text-gray-400">Powered by Aliyun DashScope</span>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/30">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0
                ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'}
              `}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              
              <div className={`max-w-[85%] rounded-2xl px-5 py-3.5 shadow-sm text-sm leading-relaxed
                ${msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none prose prose-sm max-w-none'
                }
              `}>
                {msg.role === 'user' ? (
                  msg.content
                ) : (
                  <Markdown>{msg.content}</Markdown>
                )}
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-gray-100 bg-white">
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="请输入您的问题..."
              disabled={streaming}
              className="w-full pl-4 pr-12 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
            />
            <button
              onClick={handleSendMessage}
              disabled={!query.trim() || streaming}
              className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all
                ${!query.trim() || streaming 
                  ? 'text-gray-400 bg-gray-100' 
                  : 'text-white bg-blue-600 hover:bg-blue-700 shadow-sm'
                }
              `}
            >
              {streaming ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </div>
          <div className="text-center mt-2">
            <span className="text-xs text-gray-400">AI 内容仅供参考，请以原始文档为准</span>
          </div>
        </div>
      </div>

    </div>
  );
}
