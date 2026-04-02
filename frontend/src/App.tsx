import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

// Components
import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { Hero } from './components/resume/Hero'
import { ResumeUploader } from './components/resume/ResumeUploader'
import { ResultTabs } from './components/resume/ResultTabs'

// Hooks
import { useResume } from './hooks/useResume'

function App() {
  const {
    file,
    setFile,
    result,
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
  } = useResume();

  const onFileChange = (newFile: File) => {
    setFile(newFile);
    handleUpload(newFile);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-8">
          <Hero />

          <ResumeUploader 
            file={file} 
            onFileChange={onFileChange} 
            isAnalyzing={isAnalyzing} 
            setError={setError} 
          />

          {error && (
            <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-4 duration-300">
              <AlertCircle className="h-5 w-5" />
              <AlertTitle>解析出错</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {result && (
            <ResultTabs 
              result={result}
              jobDescription={jobDescription}
              setJobDescription={setJobDescription}
              matchLoading={matchLoading}
              matchResult={matchResult}
              handleMatch={handleMatch}
              clearMatchResult={clearMatchResult}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default App
