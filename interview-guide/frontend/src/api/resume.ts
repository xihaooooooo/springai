import request from './request';

export interface Resume {
  id: number;
  fileName: string;
  fileUrl: string;
  content: string;
  analysisResult: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  createdAt: string;
}

export const uploadResume = (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  return request.post<any, { code: number; message: string; data: number }>('/resume/upload', formData);
};

export const getResumeDetail = (id: string) => {
  return request.get<any, { code: number; message: string; data: Resume }>(`/resume/${id}`);
};
