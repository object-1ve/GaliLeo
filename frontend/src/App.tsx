import { useState, type ChangeEvent, useRef, useEffect } from 'react'
import axios from 'axios'
import { 
  Upload, 
  FileText, 
  Layout, 
  Database, 
  Copy, 
  AlertCircle, 
  Phone, 
  Mail, 
  MapPin, 
  User, 
  Briefcase, 
  GraduationCap,
  FileCheck,
  AlertTriangle,
  ClipboardCheck,
  FileSearch,
  BookOpen,
  Trophy,
  Smile,
  Zap,
  Target,
  CheckCircle2,
  ListChecks,
  RefreshCw
} from 'lucide-react'

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface MatchResult {
  overall_score: number;
  skill_score: number;
  experience_score: number;
  education_score: number;
  match_details: {
    job_keywords: string[];
    match_summary: string;
  };
  error?: string;
  cached?: boolean;
}

interface ParseResult {
  message: string;
  cached?: boolean;
  data: {
    filename: string;
    pages: number;
    raw_text_length: number;
    cleaned_text_length: number;
    cleaned_text: string;
    structured: {
      paragraphs: string[];
      sections: Record<string, string>;
    };
    key_info?: {
      basic_info: {
        name: string;
        phone: string;
        email: string;
        address: string;
      };
      job_info: {
        intention: string;
        expected_salary: string;
      };
      background_info: {
        years_of_experience: string;
        education: string;
        projects: string;
      };
      error?: string;
    };
  };
}

const SECTION_LABELS: Record<string, { label: string; icon: any }> = {
  basic_info: { label: "基本信息", icon: User },
  education: { label: "教育背景", icon: GraduationCap },
  work_experience: { label: "工作经历", icon: Briefcase },
  projects: { label: "项目经验", icon: Layout },
  skills: { label: "技能清单", icon: Database },
  certificates: { label: "证书荣誉", icon: Trophy },
  self_evaluation: { label: "自我评价", icon: Smile },
};

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ParseResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        setError("仅支持 PDF 格式文件");
        return;
      }
      setFile(selectedFile);
      setError(null);
      // 自动触发解析
      handleUpload(selectedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type !== 'application/pdf') {
        setError("仅支持 PDF 格式文件");
        return;
      }
      setFile(droppedFile);
      setError(null);
      // 自动触发解析
      handleUpload(droppedFile);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleCopyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(id);
      setTimeout(() => setCopyStatus(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleUpload = async (targetFile?: File) => {
    const fileToUpload = targetFile || file;
    if (!fileToUpload) {
      setError("请先选择一个 PDF 文件");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    setMatchResult(null);
    localStorage.removeItem('matchResult');

    const formData = new FormData();
    formData.append('file', fileToUpload);

    try {
      const response = await axios.post<ParseResult>('http://localhost:8000/api/v1/resumes/parse', formData);
      setResult(response.data);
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
      const response = await axios.post('http://localhost:8000/api/v1/resumes/match', {
        resume_data: result.data,
        job_description: jobDescription
      });
      const resultData = {
        ...response.data.data,
        cached: response.data.cached
      };
      setMatchResult(resultData);
      localStorage.setItem('matchResult', JSON.stringify(resultData));
    } catch (err: any) {
      console.error("Match error:", err);
      setError(err.response?.data?.detail || "岗位匹配分析失败，请稍后重试。");
    } finally {
      setMatchLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-primary/10 rounded-lg">
                <FileSearch className="w-6 h-6 text-primary" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                GaliLeo <span className="text-primary">AI</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-4 mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
              智能简历 <span className="text-primary">深度解析</span>
            </h1>
            <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
              基于先进的 AI 模型，秒级提取简历关键信息，提供精准的岗位匹配度评分与优化建议。
            </p>
          </div>

        {/* Upload Section */}
        <Card 
          className={cn(
            "border-2 border-dashed transition-all duration-300 relative overflow-hidden",
            isDragging 
              ? "border-primary bg-primary/5 scale-[1.01]" 
              : "border-slate-200 bg-white/50 backdrop-blur-sm",
            isAnalyzing && "opacity-60 pointer-events-none"
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={triggerFileSelect}
        >
          {isAnalyzing && (
            <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center">
              <div className="relative">
                <RefreshCw className="w-12 h-12 text-primary animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-primary animate-pulse" />
                </div>
              </div>
              <p className="mt-4 text-lg font-bold text-primary animate-pulse">
                AI 正在深度解析简历...
              </p>
              <p className="text-sm text-slate-500">这可能需要几秒钟时间</p>
            </div>
          )}
          
          <CardContent className="pt-10 pb-10">
            <div className="flex flex-col items-center justify-center space-y-6">
              <div className="w-full max-w-md space-y-4 text-center">
                <div className="flex flex-col items-center space-y-2 mb-4">
                  <div className={cn(
                    "p-4 rounded-full transition-colors",
                    isDragging ? "bg-primary/20" : "bg-slate-100"
                  )}>
                    <Upload className={cn(
                      "w-8 h-8 transition-colors",
                      isDragging ? "text-primary" : "text-slate-400"
                    )} />
                  </div>
                  <p className="text-lg font-medium text-slate-700">
                    {file ? file.name : "将 PDF 简历拖拽至此"}
                  </p>
                  <p className="text-sm text-slate-400">{file ? "点击或拖拽可更换文件" : "或者点击区域选择文件"}</p>
                </div>
                
                <input 
                  type="file" 
                  accept=".pdf" 
                  onChange={handleFileChange}
                  className="hidden"
                  ref={fileInputRef}
                />
              </div>
              {!file && (
                <p className="text-sm text-slate-400 flex items-center">
                  <BookOpen className="w-4 h-4 mr-1" />
                  支持标准 PDF 格式简历
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-4 duration-300">
            <AlertCircle className="h-5 w-5" />
            <AlertTitle>解析出错</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Results Section */}
        {result && (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-slate-900 flex items-center">
                  <FileCheck className="w-6 h-6 mr-2 text-green-500" />
                  {result.data.filename}
                </h2>
                <div className="flex items-center gap-3 text-sm text-slate-500">
                  <Badge variant="outline" className="bg-white">
                    {result.data.pages} 页
                  </Badge>
                  <Badge variant="outline" className="bg-white">
                    {result.data.cleaned_text_length} 字符
                  </Badge>
                  {result.cached && (
                    <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200">
                      <Database className="w-3 h-3 mr-1" />
                      来自缓存
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            <Tabs defaultValue={result.data.key_info ? "key" : "structured"} className="w-full">
              <TabsList className="grid w-full grid-cols-4 h-12 bg-slate-100 p-1">
                {result.data.key_info && (
                  <TabsTrigger value="key" className="text-sm font-medium">
                    关键信息 (AI)
                  </TabsTrigger>
                )}
                <TabsTrigger value="match" className="text-sm font-medium">
                  岗位匹配 (AI)
                </TabsTrigger>
                <TabsTrigger value="structured" className="text-sm font-medium">
                  详细分段
                </TabsTrigger>
                <TabsTrigger value="raw" className="text-sm font-medium">
                  原始文本
                </TabsTrigger>
              </TabsList>

              <div className="mt-6">
                {/* Key Info Tab */}
                {result.data.key_info && (
                  <TabsContent value="key" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <Card className="shadow-md border-t-4 border-t-blue-500">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-lg flex items-center text-blue-600">
                            <User className="w-5 h-5 mr-2" />
                            基本信息
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="space-y-3">
                            <div className="flex items-center text-sm">
                              <span className="w-12 text-slate-400">姓名</span>
                              <span className="font-medium">{result.data.key_info.basic_info.name || "没有提及"}</span>
                            </div>
                            <div className="flex items-center text-sm">
                              <Mail className="w-4 h-4 mr-2 text-slate-400" />
                              <span>{result.data.key_info.basic_info.email || "没有提及"}</span>
                            </div>
                            <div className="flex items-center text-sm">
                              <Phone className="w-4 h-4 mr-2 text-slate-400" />
                              <span>{result.data.key_info.basic_info.phone || "没有提及"}</span>
                            </div>
                            <div className="flex items-center text-sm">
                              <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                              <span className="truncate">{result.data.key_info.basic_info.address || "没有提及"}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="shadow-md border-t-4 border-t-purple-500">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-lg flex items-center text-purple-600">
                            <Briefcase className="w-5 h-5 mr-2" />
                            求职意向
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="space-y-3">
                            <div className="space-y-1">
                              <p className="text-xs text-slate-400 uppercase tracking-wider">意向岗位</p>
                              <p className="font-medium">{result.data.key_info.job_info.intention || "没有提及"}</p>
                            </div>
                            <Separator />
                            <div className="space-y-1">
                              <p className="text-xs text-slate-400 uppercase tracking-wider">期望薪资</p>
                              <p className="font-medium text-green-600">{result.data.key_info.job_info.expected_salary || "没有提及"}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="shadow-md border-t-4 border-t-orange-500">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-lg flex items-center text-orange-600">
                            <GraduationCap className="w-5 h-5 mr-2" />
                            背景概览
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="space-y-3">
                            <div className="space-y-1">
                              <p className="text-xs text-slate-400 uppercase tracking-wider">工作年限</p>
                              <Badge variant="secondary" className="bg-orange-50 text-orange-700 hover:bg-orange-50">
                                {result.data.key_info.background_info.years_of_experience || "没有提及"}
                              </Badge>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-slate-400 uppercase tracking-wider">最高学历</p>
                              <p className="text-sm font-medium">{result.data.key_info.background_info.education || "没有提及"}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    <Card className="shadow-sm bg-slate-50 border-slate-200">
                      <CardHeader className="py-4">
                        <CardTitle className="text-md flex items-center text-slate-700">
                          <Layout className="w-4 h-4 mr-2" />
                          项目经验总结
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm leading-relaxed text-slate-600 italic whitespace-pre-wrap break-words">
                          "{result.data.key_info.background_info.projects || "没有提及相关项目经验"}"
                        </p>
                      </CardContent>
                    </Card>

                    {result.data.key_info.error && (
                      <Alert className="bg-amber-50 border-amber-200 text-amber-800">
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        <AlertTitle className="text-amber-800">提取提示</AlertTitle>
                        <AlertDescription className="text-amber-700">
                          {result.data.key_info.error}
                        </AlertDescription>
                      </Alert>
                    )}
                  </TabsContent>
                )}

                {/* Matching Tab */}
                <TabsContent value="match" className="space-y-6">
                  {!matchResult ? (
                    <Card className="border-2 border-primary/20 bg-primary/5">
                      <CardHeader>
                        <CardTitle className="flex items-center text-primary">
                          <Target className="w-5 h-5 mr-2" />
                          岗位匹配分析
                        </CardTitle>
                        <CardDescription>
                          输入岗位需求描述（JD），AI 将自动分析简历与岗位的匹配程度。
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <Textarea 
                          placeholder="例如：招聘高级后端开发工程师，要求 5 年以上 Python 经验，熟悉 FastAPI 和微服务架构..."
                          className="min-h-[200px] bg-white"
                          value={jobDescription}
                          onChange={(e) => setJobDescription(e.target.value)}
                        />
                        <Button 
                          onClick={handleMatch} 
                          disabled={matchLoading || !jobDescription.trim()}
                          className="w-full h-12 text-lg font-bold"
                        >
                          {matchLoading ? (
                            <>
                              <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                              正在深度分析匹配度...
                            </>
                          ) : (
                            <>
                              <Zap className="mr-2 h-5 w-5" />
                              开始 AI 匹配
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card className="md:col-span-1 flex flex-col items-center justify-center p-6 bg-slate-900 text-white border-none shadow-xl">
                          <div className="relative flex items-center justify-center w-32 h-32 mb-4">
                            <svg className="w-full h-full transform -rotate-90">
                              <circle
                                cx="64"
                                cy="64"
                                r="58"
                                stroke="currentColor"
                                strokeWidth="8"
                                fill="transparent"
                                className="text-slate-800"
                              />
                              <circle
                                cx="64"
                                cy="64"
                                r="58"
                                stroke="currentColor"
                                strokeWidth="8"
                                fill="transparent"
                                strokeDasharray={364.4}
                                strokeDashoffset={364.4 * (1 - matchResult.overall_score / 100)}
                                className="text-primary transition-all duration-1000 ease-out"
                              />
                            </svg>
                            <span className="absolute text-3xl font-black">{matchResult.overall_score}</span>
                          </div>
                          <p className="text-slate-400 text-sm font-medium uppercase tracking-widest">总体匹配度</p>
                          {matchResult.cached && (
                            <Badge variant="secondary" className="mt-4 bg-green-500/20 text-green-400 border-none">
                              <Database className="w-3 h-3 mr-1" />
                              来自缓存
                            </Badge>
                          )}
                        </Card>

                        <div className="md:col-span-3 grid grid-cols-1 gap-4">
                          <Card className="p-6">
                            <div className="space-y-6">
                              <div className="space-y-2">
                                <div className="flex justify-between text-sm font-medium">
                                  <span className="flex items-center text-slate-600"><CheckCircle2 className="w-4 h-4 mr-2 text-green-500" /> 技能匹配</span>
                                  <span className="text-primary">{matchResult.skill_score}%</span>
                                </div>
                                <Progress value={matchResult.skill_score} className="h-2" />
                              </div>
                              <div className="space-y-2">
                                <div className="flex justify-between text-sm font-medium">
                                  <span className="flex items-center text-slate-600"><Briefcase className="w-4 h-4 mr-2 text-blue-500" /> 经验相关性</span>
                                  <span className="text-primary">{matchResult.experience_score}%</span>
                                </div>
                                <Progress value={matchResult.experience_score} className="h-2" />
                              </div>
                              <div className="space-y-2">
                                <div className="flex justify-between text-sm font-medium">
                                  <span className="flex items-center text-slate-600"><GraduationCap className="w-4 h-4 mr-2 text-purple-500" /> 学历符合度</span>
                                  <span className="text-primary">{matchResult.education_score}%</span>
                                </div>
                                <Progress value={matchResult.education_score} className="h-2" />
                              </div>
                            </div>
                          </Card>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-6">
                        <Card className="shadow-sm">
                          <CardHeader className="bg-slate-50/50">
                            <CardTitle className="text-md flex items-center">
                              <ListChecks className="w-5 h-5 mr-2 text-primary" />
                              匹配详情分析
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="pt-6 space-y-4">
                            <div className="flex flex-wrap gap-2">
                              {matchResult.match_details.job_keywords.map((kw, i) => (
                                <Badge key={i} variant="secondary" className="bg-slate-100 text-slate-700">
                                  {kw}
                                </Badge>
                              ))}
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed italic whitespace-pre-wrap break-words">
                              "{matchResult.match_details.match_summary}"
                            </p>
                          </CardContent>
                        </Card>
                      </div>

                      <div className="flex justify-center">
                        <Button 
                          variant="outline" 
                          onClick={() => {
                            setMatchResult(null);
                            localStorage.removeItem('matchResult');
                          }}
                          className="px-8"
                        >
                          <RefreshCw className="w-4 h-4 mr-2" />
                          重新匹配
                        </Button>
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* Structured Sections Tab */}
                <TabsContent value="structured" className="space-y-4">
                  {Object.entries(result.data.structured.sections).length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                      {Object.entries(result.data.structured.sections).map(([key, content]) => {
                        const Icon = SECTION_LABELS[key]?.icon || FileText;
                        const label = SECTION_LABELS[key]?.label || key;
                        return (
                          <Card key={key} className="group hover:border-primary/50 transition-colors duration-300 shadow-sm hover:shadow-md">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 py-4 px-6 bg-slate-50/50 group-hover:bg-primary/5">
                              <CardTitle className="text-sm font-bold flex items-center text-slate-700 group-hover:text-primary transition-colors">
                                <Icon className="w-4 h-4 mr-2" />
                                {label}
                              </CardTitle>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 px-2 text-slate-400 hover:text-primary"
                                onClick={() => handleCopyText(content, key)}
                              >
                                {copyStatus === key ? (
                                  <ClipboardCheck className="w-4 h-4 text-green-500" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}
                              </Button>
                            </CardHeader>
                            <CardContent className="p-6">
                              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                                {content}
                              </p>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-20 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                      <Database className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500 font-medium">未识别到明确的分段内容</p>
                      <p className="text-sm text-slate-400 mt-1">您可以查看原始文本以获取全部信息</p>
                    </div>
                  )}
                </TabsContent>

                {/* Raw Text Tab */}
                <TabsContent value="raw">
                  <Card className="shadow-lg border-slate-200">
                    <CardHeader className="flex flex-row items-center justify-between border-bottom bg-slate-50">
                      <div>
                        <CardTitle className="text-lg">全文本内容</CardTitle>
                        <CardDescription>提取出的原始文本（已清洗）</CardDescription>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleCopyText(result.data.cleaned_text, 'raw')}
                        className={cn(
                          "transition-all",
                          copyStatus === 'raw' && "bg-green-50 border-green-200 text-green-600"
                        )}
                      >
                        {copyStatus === 'raw' ? (
                          <><ClipboardCheck className="w-4 h-4 mr-2" /> 已复制</>
                        ) : (
                          <><Copy className="w-4 h-4 mr-2" /> 复制全文</>
                        )}
                      </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="p-6 bg-slate-50 rounded-b-lg border-t border-slate-100">
                        <pre className="text-xs sm:text-sm text-slate-800 font-mono leading-relaxed whitespace-pre-wrap max-h-[600px] overflow-y-auto custom-scrollbar">
                          {result.data.cleaned_text}
                        </pre>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        )}
      </div>
    </main>

    {/* Footer */}
    <footer className="border-t bg-white py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          <FileSearch className="w-5 h-5 text-slate-400" />
          <span className="text-sm font-semibold text-slate-500">GaliLeo AI</span>
        </div>
        <p className="text-sm text-slate-400">
          © 2026 GaliLeo AI. All rights reserved. 助力每一位求职者。
        </p>
        <div className="flex gap-6">
          <a href="#" className="text-sm text-slate-400 hover:text-primary transition-colors">隐私政策</a>
          <a href="#" className="text-sm text-slate-400 hover:text-primary transition-colors">服务条款</a>
        </div>
      </div>
    </footer>
  </div>
)
}

export default App
