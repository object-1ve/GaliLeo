import { FileSearch } from 'lucide-react';

export const Footer = () => (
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
);
