import request from './request';

interface Result<T> {
  code: number;
  message: string;
  data: T;
}

export const uploadKnowledgeDocument = async (file: File): Promise<Result<string>> => {
  const formData = new FormData();
  formData.append('file', file);
  
  return request.post<any, Result<string>>('/knowledge-base/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};
