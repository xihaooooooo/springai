import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import { getResumeDetail, Resume } from '../api/resume';

// Define types for the structured analysis result
interface ScoreDetail {
  projectScore: number;
  skillMatchScore: number;
  contentScore: number;
  structureScore: number;
  expressionScore: number;
}

interface Suggestion {
  category: string;
  priority: string;
  issue: string;
  recommendation: string;
}

interface AnalysisReport {
  overallScore: number;
  scoreDetail: ScoreDetail;
  summary: string;
  strengths: string[];
  suggestions: Suggestion[];
}

export default function ResumeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const pollTimer = useRef<NodeJS.Timeout | null>(null);

  const fetchResume = () => {
    if (!id) return;
    getResumeDetail(id)
      .then(res => {
        if (res && res.code === 200) {
          setResume(res.data);
          
          // Try to parse JSON report if completed
          if (res.data.status === 'COMPLETED' && res.data.analysisResult) {
            try {
              // Handle potential markdown code block wrapping
              let jsonStr = res.data.analysisResult;
              if (jsonStr.startsWith('```json')) {
                jsonStr = jsonStr.replace(/^```json\s*/, '').replace(/\s*```$/, '');
              } else if (jsonStr.startsWith('```')) {
                jsonStr = jsonStr.replace(/^```\s*/, '').replace(/\s*```$/, '');
              }
              const parsedReport = JSON.parse(jsonStr);
              setReport(parsedReport);
            } catch (e) {
              console.warn('Failed to parse analysis result as JSON, falling back to Markdown mode');
            }
          }

          // Stop polling if completed or failed
          if (res.data.status === 'COMPLETED' || res.data.status === 'FAILED') {
            if (pollTimer.current) {
              clearInterval(pollTimer.current);
              pollTimer.current = null;
            }
          }
        } else {
          console.error('Failed to load resume:', res);
        }
      })
      .catch(err => console.error('Error loading resume:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchResume();

    // Start polling
    pollTimer.current = setInterval(fetchResume, 3000);

    return () => {
      if (pollTimer.current) clearInterval(pollTimer.current);
    };
  }, [id]);

  const renderScoreBar = (label: string, score: number, max: number) => (
    <div className="mb-2">
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="text-gray-500">{score}/{max}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div 
          className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" 
          style={{ width: `${(score / max) * 100}%` }}
        ></div>
      </div>
    </div>
  );

  if (loading && !resume) return <div className="p-8">Loading...</div>;
  if (!resume) return <div className="p-8">Resume not found</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded shadow">
        <h1 className="text-2xl font-bold mb-4">{resume.fileName}</h1>
        <div className="flex items-center justify-between">
          <div className="text-gray-500 text-sm">
            上传时间: {new Date(resume.createdAt).toLocaleString()}
          </div>
          <div>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold 
              ${resume.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 
                resume.status === 'FAILED' ? 'bg-red-100 text-red-800' : 
                'bg-blue-100 text-blue-800'}`}>
              {resume.status === 'COMPLETED' ? '已完成' : 
               resume.status === 'FAILED' ? '失败' : 
               resume.status === 'PROCESSING' ? '处理中' : '等待中'}
            </span>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {(resume.status === 'PENDING' || resume.status === 'PROCESSING') && (
        <div className="bg-blue-50 p-8 rounded border border-blue-200 text-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-blue-700 font-medium">AI 正在分析您的简历...</p>
          <p className="text-blue-500 text-sm mt-2">这可能需要几秒钟。</p>
        </div>
      )}

      {/* Failed State */}
      {resume.status === 'FAILED' && (
        <div className="bg-red-50 p-6 rounded border border-red-200">
          <h3 className="text-red-800 font-bold mb-2">分析失败</h3>
          <p className="text-red-600">抱歉，处理您的简历时遇到错误。请稍后重试。</p>
        </div>
      )}

      {/* Completed State - Structured Report */}
      {resume.status === 'COMPLETED' && report && (
        <>
          {/* 1. Score Overview */}
          <div className="bg-white p-6 rounded shadow grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center md:border-r border-gray-100 flex flex-col justify-center">
              <div className="text-gray-500 mb-2">综合得分</div>
              <div className={`text-6xl font-bold ${
                report.overallScore >= 80 ? 'text-green-600' : 
                report.overallScore >= 60 ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {report.overallScore}
              </div>
            </div>
            <div className="col-span-2">
              <h3 className="font-bold text-gray-800 mb-4">评分详情</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
                {renderScoreBar("项目深度", report.scoreDetail.projectScore, 40)}
                {renderScoreBar("技能匹配", report.scoreDetail.skillMatchScore, 20)}
                {renderScoreBar("内容完整性", report.scoreDetail.contentScore, 15)}
                {renderScoreBar("结构清晰度", report.scoreDetail.structureScore, 15)}
                {renderScoreBar("表达专业性", report.scoreDetail.expressionScore, 10)}
              </div>
            </div>
          </div>

          {/* 2. Summary & Strengths */}
          <div className="bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">执行摘要</h2>
            <p className="text-gray-700 mb-6 text-lg leading-relaxed">{report.summary}</p>
            
            <h3 className="font-bold text-gray-800 mb-3">核心优势</h3>
            <div className="flex flex-wrap gap-2">
              {report.strengths.map((str, idx) => (
                <span key={idx} className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm border border-green-100">
                  ✓ {str}
                </span>
              ))}
            </div>
          </div>

          {/* 3. Improvement Suggestions */}
          <div className="bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-6 border-b pb-2">优化建议</h2>
            <div className="space-y-6">
              {report.suggestions.map((item, idx) => (
                <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className={`px-4 py-2 flex justify-between items-center ${
                    item.priority === 'High' ? 'bg-red-50 border-b border-red-100' :
                    item.priority === 'Medium' ? 'bg-yellow-50 border-b border-yellow-100' :
                    'bg-blue-50 border-b border-blue-100'
                  }`}>
                    <span className="font-bold text-gray-700">{item.category}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${
                       item.priority === 'High' ? 'bg-red-200 text-red-800' :
                       item.priority === 'Medium' ? 'bg-yellow-200 text-yellow-800' :
                       'bg-blue-200 text-blue-800'
                    }`}>
                      {item.priority} 优先级
                    </span>
                  </div>
                  <div className="p-4 grid md:grid-cols-2 gap-6">
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-bold mb-1">原问题</div>
                      <div className="text-gray-700 bg-gray-50 p-3 rounded text-sm">{item.issue}</div>
                    </div>
                    <div>
                      <div className="text-xs text-green-600 uppercase font-bold mb-1">修改建议</div>
                      <div className="text-gray-800 bg-green-50 p-3 rounded text-sm whitespace-pre-wrap">{item.recommendation}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Fallback for Markdown Report */}
      {resume.status === 'COMPLETED' && !report && (
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-bold mb-4 border-b pb-2">AI 分析报告</h2>
          <div className="prose max-w-none">
            <Markdown>{resume.analysisResult}</Markdown>
          </div>
        </div>
      )}
      
      {/* Original Content */}
      {resume.status === 'COMPLETED' && (
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-xl font-bold mb-4 border-b pb-2">简历原始内容</h2>
          <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-4 rounded max-h-96 overflow-y-auto text-gray-600">
            {resume.content}
          </pre>
        </div>
      )}
    </div>
  );
}
