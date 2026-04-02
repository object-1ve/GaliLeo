import { useState, useEffect } from 'react';
import { type ParseResult, type MatchResult } from '../types';
import { parseResume, matchResume } from '../api/resume';

export const useResume = () => {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ParseResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Matching states
  const [jobDescription, setJobDescription] = useState(() => localStorage.getItem('jobDescription') || "");
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(() => {
    const saved = localStorage.getItem('matchResult');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    localStorage.setItem('jobDescription', jobDescription);
  }, [jobDescription]);

  const handleUpload = async (targetFile: File) => {
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    setMatchResult(null);
    localStorage.removeItem('matchResult');

    try {
      const data = await parseResume(targetFile);
      setResult(data);
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(err.response?.data?.detail || "上传或解析失败，请检查后端服务是否启动。");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleMatch = async () => {
    if (!result) return;
    if (!jobDescription.trim()) {
      setError("请先输入岗位需求描述");
      return;
    }

    setMatchLoading(true);
    setError(null);

    try {
      const data = await matchResume(result.data, jobDescription);
      setMatchResult(data);
      localStorage.setItem('matchResult', JSON.stringify(data));
    } catch (err: any) {
      console.error("Match error:", err);
      setError(err.response?.data?.detail || "岗位匹配分析失败，请稍后重试。");
    } finally {
      setMatchLoading(false);
    }
  };

  const clearMatchResult = () => {
    setMatchResult(null);
    localStorage.removeItem('matchResult');
  };

  return {
    file,
    setFile,
    result,
    setResult,
    error,
    setError,
    isAnalyzing,
    jobDescription,
    setJobDescription,
    matchLoading,
    matchResult,
    handleUpload,
    handleMatch,
    clearMatchResult
  };
};
