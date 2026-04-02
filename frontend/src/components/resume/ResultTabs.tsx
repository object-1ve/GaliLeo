import { FileCheck, Database } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { type ParseResult, type MatchResult } from '../../types';
import { KeyInfoCard } from './KeyInfoCard';
import { MatchAnalysis } from './MatchAnalysis';
import { StructuredSections } from './StructuredSections';
import { RawText } from './RawText';

interface ResultTabsProps {
  result: ParseResult;
  jobDescription: string;
  setJobDescription: (jd: string) => void;
  matchLoading: boolean;
  matchResult: MatchResult | null;
  handleMatch: () => void;
  clearMatchResult: () => void;
}

export const ResultTabs = ({
  result,
  jobDescription,
  setJobDescription,
  matchLoading,
  matchResult,
  handleMatch,
  clearMatchResult
}: ResultTabsProps) => {
  return (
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
          {result.data.key_info && (
            <TabsContent value="key">
              <KeyInfoCard keyInfo={result.data.key_info} />
            </TabsContent>
          )}

          <TabsContent value="match">
            <MatchAnalysis 
              jobDescription={jobDescription}
              setJobDescription={setJobDescription}
              matchLoading={matchLoading}
              matchResult={matchResult}
              handleMatch={handleMatch}
              clearMatchResult={clearMatchResult}
            />
          </TabsContent>

          <TabsContent value="structured">
            <StructuredSections sections={result.data.structured.sections} />
          </TabsContent>

          <TabsContent value="raw">
            <RawText text={result.data.cleaned_text} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};
