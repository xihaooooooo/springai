import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import { getResumeDetail, Resume } from '../api/resume';

export default function ResumeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const pollTimer = useRef<NodeJS.Timeout | null>(null);

  const fetchResume = () => {
    if (!id) return;
    getResumeDetail(id)
      .then(res => {
        if (res && res.code === 200) {
          setResume(res.data);
          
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

  if (loading && !resume) return <div className="p-8">Loading...</div>;
  if (!resume) return <div className="p-8">Resume not found</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded shadow">
        <h1 className="text-2xl font-bold mb-4">{resume.fileName}</h1>
        <div className="flex items-center justify-between">
          <div className="text-gray-500 text-sm">
            Uploaded at: {new Date(resume.createdAt).toLocaleString()}
          </div>
          <div>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold 
              ${resume.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 
                resume.status === 'FAILED' ? 'bg-red-100 text-red-800' : 
                'bg-blue-100 text-blue-800'}`}>
              {resume.status}
            </span>
          </div>
        </div>
      </div>

      {(resume.status === 'PENDING' || resume.status === 'PROCESSING') && (
        <div className="bg-blue-50 p-8 rounded border border-blue-200 text-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-blue-700 font-medium">AI is analyzing your resume...</p>
          <p className="text-blue-500 text-sm mt-2">This may take a few seconds.</p>
        </div>
      )}

      {resume.status === 'FAILED' && (
        <div className="bg-red-50 p-6 rounded border border-red-200">
          <h3 className="text-red-800 font-bold mb-2">Analysis Failed</h3>
          <p className="text-red-600">Sorry, we encountered an error while processing your resume. Please try again later.</p>
        </div>
      )}

      {resume.status === 'COMPLETED' && (
        <>
          <div className="bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">AI Analysis Report</h2>
            <div className="prose max-w-none">
              <Markdown>{resume.analysisResult}</Markdown>
            </div>
          </div>

          <div className="bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">Original Content</h2>
            <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-4 rounded max-h-96 overflow-y-auto">
              {resume.content}
            </pre>
          </div>
        </>
      )}
    </div>
  );
}
