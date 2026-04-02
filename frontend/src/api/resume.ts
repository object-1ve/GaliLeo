import axios from 'axios';
import { type ParseResult, type MatchResult } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const parseResume = async (file: File): Promise<ParseResult> => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await axios.post<ParseResult>(`${API_BASE_URL}/api/v1/resumes/parse`, formData);
  return response.data;
};

export const matchResume = async (resumeData: any, jobDescription: string): Promise<MatchResult> => {
  const response = await axios.post(`${API_BASE_URL}/api/v1/resumes/match`, {
    resume_data: resumeData,
    job_description: jobDescription
  });
  
  return {
    ...response.data.data,
    cached: response.data.cached
  };
};
