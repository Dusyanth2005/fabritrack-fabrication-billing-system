
import React from 'react';
import { Sparkles, Brain, Speaker, Image as ImageIcon, CheckCircle } from 'lucide-react';

const AISettings = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-2">Manage the workshop configurations and features.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl w-fit mb-6">
            <Sparkles className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold mb-2">AI Designer</h3>
          <p className="text-gray-500 text-sm mb-6">Using Gemini 3 Pro Image. Generates 2D/3D visual concepts for fabrication jobs from text prompts.</p>
          <div className="flex items-center gap-2 text-green-600 text-sm font-bold">
            <CheckCircle className="w-4 h-4" />
            Active
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl w-fit mb-6">
            <Speaker className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold mb-2">Voice & TTS</h3>
          <p className="text-gray-500 text-sm mb-6">Enabled with Gemini 2.5 Flash TTS. Provides hands-free feedback and read-aloud features for system notifications.</p>
          <div className="flex items-center gap-2 text-green-600 text-sm font-bold">
            <CheckCircle className="w-4 h-4" />
            Active
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-3xl shadow-xl text-white md:col-span-2">
          <h3 className="text-xl font-bold mb-4">System Status</h3>
          <div className="space-y-4">
            <div className="bg-white/10 p-4 rounded-xl">
              <p className="text-white/60 text-xs font-bold uppercase tracking-wider mb-1">Workshop Feature Usage</p>
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div className="h-full bg-white w-1/3" />
              </div>
              <p className="text-right text-xs mt-1">Normal Operating Parameters</p>
            </div>
            <p className="text-sm text-white/80 italic">The fabrication management suite is optimized for performance and reliability.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AISettings;
