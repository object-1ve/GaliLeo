import { useState } from 'react';
import { Copy, ClipboardCheck } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RawTextProps {
  text: string;
}

export const RawText = ({ text }: RawTextProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <Card className="shadow-lg border-slate-200">
      <CardHeader className="flex flex-row items-center justify-between border-bottom bg-slate-50">
        <div>
          <CardTitle className="text-lg">全文本内容</CardTitle>
          <CardDescription>提取出的原始文本（已清洗）</CardDescription>
        </div>
        <Button 
          variant="outline" 
          size="sm"
          onClick={handleCopy}
          className={cn(
            "transition-all",
            copied && "bg-green-50 border-green-200 text-green-600"
          )}
        >
          {copied ? (
            <><ClipboardCheck className="w-4 h-4 mr-2" /> 已复制</>
          ) : (
            <><Copy className="w-4 h-4 mr-2" /> 复制全文</>
          )}
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="p-6 bg-slate-50 rounded-b-lg border-t border-slate-100">
          <pre className="text-xs sm:text-sm text-slate-800 font-mono leading-relaxed whitespace-pre-wrap max-h-[600px] overflow-y-auto custom-scrollbar">
            {text}
          </pre>
        </div>
      </CardContent>
    </Card>
  );
};
