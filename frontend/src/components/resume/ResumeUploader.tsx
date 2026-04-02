import { useState, useRef, type ChangeEvent } from 'react';
import { Upload, Zap, RefreshCw, BookOpen } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ResumeUploaderProps {
  file: File | null;
  onFileChange: (file: File) => void;
  isAnalyzing: boolean;
  setError: (error: string | null) => void;
}

export const ResumeUploader = ({ file, onFileChange, isAnalyzing, setError }: ResumeUploaderProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        setError("仅支持 PDF 格式文件");
        return;
      }
      onFileChange(selectedFile);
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
      onFileChange(droppedFile);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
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
  );
};
