import { FileSearch } from 'lucide-react';

export const Navbar = () => (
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
);
