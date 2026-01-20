import axios from 'axios';

const request = axios.create({
  baseURL: '/api',
  timeout: 120000, // Extended to 120s for AI processing
});

request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export default request;
