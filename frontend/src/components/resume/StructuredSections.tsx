import { useState } from 'react';
import { FileText, Copy, ClipboardCheck, Database } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SECTION_LABELS } from '../../constants';

interface StructuredSectionsProps {
  sections: Record<string, string>;
}

export const StructuredSections = ({ sections }: StructuredSectionsProps) => {
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  const handleCopyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(id);
      setTimeout(() => setCopyStatus(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="space-y-4">
      {Object.entries(sections).length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {Object.entries(sections).map(([key, content]) => {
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
    </div>
  );
};
