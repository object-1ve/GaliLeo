import { User, Mail, Phone, MapPin, Briefcase, GraduationCap, Layout, AlertTriangle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { type ParseResult } from '../../types';

interface KeyInfoCardProps {
  keyInfo: NonNullable<ParseResult['data']['key_info']>;
}

export const KeyInfoCard = ({ keyInfo }: KeyInfoCardProps) => {
  return (
    <div className="space-y-6">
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
                <span className="font-medium">{keyInfo.basic_info.name || "没有提及"}</span>
              </div>
              <div className="flex items-center text-sm">
                <Mail className="w-4 h-4 mr-2 text-slate-400" />
                <span>{keyInfo.basic_info.email || "没有提及"}</span>
              </div>
              <div className="flex items-center text-sm">
                <Phone className="w-4 h-4 mr-2 text-slate-400" />
                <span>{keyInfo.basic_info.phone || "没有提及"}</span>
              </div>
              <div className="flex items-center text-sm">
                <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                <span className="truncate">{keyInfo.basic_info.address || "没有提及"}</span>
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
                <p className="font-medium">{keyInfo.job_info.intention || "没有提及"}</p>
              </div>
              <Separator />
              <div className="space-y-1">
                <p className="text-xs text-slate-400 uppercase tracking-wider">期望薪资</p>
                <p className="font-medium text-green-600">{keyInfo.job_info.expected_salary || "没有提及"}</p>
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
                  {keyInfo.background_info.years_of_experience || "没有提及"}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-slate-400 uppercase tracking-wider">最高学历</p>
                <p className="text-sm font-medium">{keyInfo.background_info.education || "没有提及"}</p>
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
            "{keyInfo.background_info.projects || "没有提及相关项目经验"}"
          </p>
        </CardContent>
      </Card>

      {keyInfo.error && (
        <Alert className="bg-amber-50 border-amber-200 text-amber-800">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-amber-800">提取提示</AlertTitle>
          <AlertDescription className="text-amber-700">
            {keyInfo.error}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};
