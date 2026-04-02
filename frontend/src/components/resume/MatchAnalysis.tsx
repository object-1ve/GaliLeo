import { Target, Zap, RefreshCw, Database, CheckCircle2, Briefcase, GraduationCap, ListChecks } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { type MatchResult } from '../../types';

interface MatchAnalysisProps {
  jobDescription: string;
  setJobDescription: (jd: string) => void;
  matchLoading: boolean;
  matchResult: MatchResult | null;
  handleMatch: () => void;
  clearMatchResult: () => void;
}

export const MatchAnalysis = ({
  jobDescription,
  setJobDescription,
  matchLoading,
  matchResult,
  handleMatch,
  clearMatchResult
}: MatchAnalysisProps) => {
  return (
    <div className="space-y-6">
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
                      <span className="flex items-center text-slate-600">
                        <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" /> 技能匹配
                      </span>
                      <span className="text-primary">{matchResult.skill_score}%</span>
                    </div>
                    <Progress value={matchResult.skill_score} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span className="flex items-center text-slate-600">
                        <Briefcase className="w-4 h-4 mr-2 text-blue-500" /> 经验相关性
                      </span>
                      <span className="text-primary">{matchResult.experience_score}%</span>
                    </div>
                    <Progress value={matchResult.experience_score} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span className="flex items-center text-slate-600">
                        <GraduationCap className="w-4 h-4 mr-2 text-purple-500" /> 学历符合度
                      </span>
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
              onClick={clearMatchResult}
              className="px-8"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              重新匹配
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
