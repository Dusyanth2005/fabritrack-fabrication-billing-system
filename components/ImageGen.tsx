
import React, { useState } from 'react';
import { X, Sparkles, Download, Loader2, ImageIcon, Zap, ShieldAlert, ExternalLink } from 'lucide-react';
import { aiService } from '../services/ai';

const ImageGen: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [modelType, setModelType] = useState<'standard' | 'pro'>('standard');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;

    // Check if key is already selected - strictly following guidelines for Pro/Veo models
    if (typeof (window as any).aistudio !== 'undefined') {
      const hasKey = await (window as any).aistudio.hasSelectedApiKey();
      if (!hasKey) {
        // Guideline: Trigger selection and proceed immediately to avoid race condition
        (window as any).aistudio.openSelectKey();
      }
    }
    
    setIsLoading(true);
    setGeneratedImage(null);
    setErrorStatus(null);

    try {
      const result = await aiService.generateDesign(prompt, { modelType, size });
      if (result) {
        setGeneratedImage(result);
      } else {
        throw new Error("No image was returned by the model.");
      }
    } catch (err: any) {
      console.error("AI Generation Error:", err);
      const errorMessage = err.message || "";
      
      if (errorMessage.includes("PERMISSION_DENIED") || errorMessage.includes("403")) {
        setErrorStatus("PERMISSION_DENIED");
      } else if (errorMessage.includes("entity was not found")) {
        setErrorStatus("NOT_FOUND");
      } else {
        setErrorStatus("GENERAL_ERROR");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `fabrication-design-${Date.now()}.png`;
    link.click();
  };

  const handleOpenBilling = () => {
    window.open('https://ai.google.dev/gemini-api/docs/billing', '_blank');
  };

  const handleSwitchToStandard = () => {
    setModelType('standard');
    setErrorStatus(null);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[110] p-6">
      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col md:flex-row h-full max-h-[850px] animate-in zoom-in-95 duration-300">
        
        {/* Left side: Preview Area */}
        <div className="flex-1 bg-slate-50 flex flex-col relative overflow-hidden">
          <div className="flex-1 flex items-center justify-center p-8">
            {generatedImage ? (
              <div className="relative group w-full h-full flex items-center justify-center">
                <img src={generatedImage} className="max-w-full max-h-full rounded-[2rem] shadow-2xl object-contain border-[12px] border-white ring-1 ring-slate-200" alt="Generated fabrication design" />
                <button 
                  onClick={handleDownload}
                  className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-xl px-8 py-4 rounded-2xl font-black flex items-center gap-3 text-indigo-600 hover:bg-white transition-all shadow-2xl scale-110"
                >
                  <Download className="w-6 h-6" /> Export Blueprint
                </button>
              </div>
            ) : errorStatus ? (
              <div className="text-center p-12 max-w-md bg-white rounded-[3rem] shadow-xl border border-red-100">
                <div className="w-20 h-20 bg-red-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-red-500">
                  <ShieldAlert className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-2">Access Restricted</h3>
                <p className="text-gray-500 text-sm leading-relaxed mb-8">
                  {errorStatus === 'PERMISSION_DENIED' 
                    ? "The 'Pro' model requires a valid API key from a project with active billing. Your current project may be restricted."
                    : "Something went wrong with the connection. This usually happens if the API key is invalid or specific regions are restricted."}
                </p>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={handleSwitchToStandard}
                    className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
                  >
                    <Zap className="w-4 h-4" /> Use Standard Mode (Fast)
                  </button>
                  <button 
                    onClick={handleOpenBilling}
                    className="w-full bg-white text-gray-500 border border-gray-200 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50"
                  >
                    <ExternalLink className="w-4 h-4" /> Check Billing Docs
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center p-12 space-y-6">
                <div className="w-32 h-32 bg-white rounded-[3rem] shadow-2xl flex items-center justify-center mx-auto text-slate-200 ring-1 ring-slate-100">
                  <ImageIcon className="w-16 h-16" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-800">Visual Designer</h3>
                  <p className="text-slate-400 font-medium max-w-xs mx-auto mt-2">Generate industrial concepts, gate designs, and technical sketches.</p>
                </div>
              </div>
            )}
          </div>

          {isLoading && (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-md flex flex-col items-center justify-center z-10">
              <div className="relative">
                <div className="w-24 h-24 border-[6px] border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 text-indigo-600 animate-pulse" />
              </div>
              <div className="mt-8 text-center px-4">
                <p className="font-black text-gray-900 tracking-tight text-xl uppercase italic">Visualizing Concept...</p>
                <p className="text-sm text-gray-400 mt-2 font-bold uppercase tracking-widest">{modelType === 'pro' ? 'Gemini 3 Pro Engine' : 'Standard Flash Engine'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right side: Controls Area */}
        <div className="w-full md:w-[400px] p-12 flex flex-col border-l border-gray-100 bg-white">
          <div className="flex-1 space-y-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-xl shadow-indigo-600/20">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-black tracking-tighter text-gray-900">AI Designer</h2>
              </div>
              <button onClick={onClose} className="text-gray-300 hover:text-gray-900 p-2 hover:bg-gray-50 rounded-2xl transition-all">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Generation Engine</label>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setModelType('standard')}
                  className={`flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-xs transition-all border ${
                    modelType === 'standard' ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-gray-50 border-transparent text-gray-400 grayscale hover:grayscale-0'
                  }`}
                >
                  <Zap className="w-4 h-4" /> Standard
                </button>
                <button 
                  onClick={() => setModelType('pro')}
                  className={`flex items-center justify-center gap-2 py-4 rounded-2xl font-black text-xs transition-all border ${
                    modelType === 'pro' ? 'bg-purple-50 border-purple-200 text-purple-600' : 'bg-gray-50 border-transparent text-gray-400 grayscale hover:grayscale-0'
                  }`}
                >
                  <Sparkles className="w-4 h-4" /> High Quality
                </button>
              </div>
              <p className="text-[10px] text-gray-400 px-1 leading-relaxed">
                {modelType === 'pro' 
                  ? "Pro Mode uses Gemini 3 Pro for higher detail, requires valid billing setup." 
                  : "Standard Mode uses Gemini 2.5 Flash for fast, widely compatible designs."}
              </p>
            </div>

            <div className="space-y-4">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Project Concept</label>
              <textarea 
                className="w-full px-6 py-5 rounded-[2rem] border border-gray-100 outline-none focus:ring-2 focus:ring-indigo-500 h-44 resize-none text-gray-800 bg-gray-50/50 font-bold placeholder:text-gray-300 shadow-inner"
                placeholder="e.g. Modern iron gate with laser-cut geometric patterns, black matte finish, 8ft height..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>

            {modelType === 'pro' && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Resolution</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['1K', '2K', '4K'] as const).map(s => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`py-3 rounded-xl font-black text-xs transition-all border ${
                        size === s 
                          ? 'bg-slate-900 text-white border-slate-900 shadow-lg' 
                          : 'bg-white text-gray-400 border-gray-100 hover:border-gray-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button 
            onClick={handleGenerate}
            disabled={!prompt.trim() || isLoading}
            className={`w-full py-6 rounded-[2rem] font-black flex items-center justify-center gap-3 transition-all text-lg mt-8 ${
              prompt.trim() && !isLoading 
                ? 'bg-slate-900 text-white shadow-2xl shadow-slate-900/40 hover:scale-[1.02] active:scale-95' 
                : 'bg-gray-100 text-gray-300 cursor-not-allowed'
            }`}
          >
            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
            Render Design
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageGen;
