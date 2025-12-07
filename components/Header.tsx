import React from 'react';
import { Bell, BrainCircuit } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Bell className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">
            Mindful<span className="text-indigo-600">Remind</span>
          </h1>
        </div>
        <div className="flex items-center space-x-2 text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
          <BrainCircuit className="w-3 h-3 text-indigo-500 mr-1" />
          <span>Powered by Gemini 2.5</span>
        </div>
      </div>
    </header>
  );
};

export default Header;