import React, { useState } from 'react';
import { X, Globe, Terminal, Monitor, Apple, AlertTriangle, ExternalLink } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'intro' | 'gemini' | 'ollama'>('intro');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
             <span className="bg-blue-100 text-blue-600 p-1.5 rounded-lg mr-2">
                <Terminal size={20} />
             </span>
             Setup Guide
          </h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Layout */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-1/3 bg-gray-50 border-r border-gray-100 p-4 space-y-2">
            <button
              onClick={() => setActiveTab('intro')}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'intro' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              Welcome
            </button>
            <button
              onClick={() => setActiveTab('gemini')}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'gemini' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              Google Gemini Setup
            </button>
            <button
              onClick={() => setActiveTab('ollama')}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'ollama' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              Local Ollama Setup
            </button>
          </div>

          {/* Content */}
          <div className="w-2/3 p-6 overflow-y-auto">
            
            {activeTab === 'intro' && (
              <div className="space-y-4 animate-in slide-in-from-right-4">
                <h3 className="text-xl font-bold text-gray-900">How Atomize Works</h3>
                <p className="text-gray-600 leading-relaxed">
                  Atomize uses AI to break down complex tasks into tiny, manageable steps. 
                  You can choose between two AI providers:
                </p>
                <div className="grid gap-4 mt-4">
                    <div className="border border-blue-100 bg-blue-50/50 p-4 rounded-xl">
                        <h4 className="font-semibold text-blue-800 mb-1">Google Gemini (Cloud)</h4>
                        <p className="text-sm text-blue-700">
                            Fastest and easiest. Requires an API key (free tier available). 
                            Best for most users.
                        </p>
                    </div>
                    <div className="border border-orange-100 bg-orange-50/50 p-4 rounded-xl">
                        <h4 className="font-semibold text-orange-800 mb-1">Ollama (Local Privacy)</h4>
                        <p className="text-sm text-orange-700">
                            Runs entirely on your computer. Private and free, but requires installing software and uses your computer's resources.
                        </p>
                    </div>
                </div>
              </div>
            )}

            {activeTab === 'gemini' && (
              <div className="space-y-4 animate-in slide-in-from-right-4">
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                    <Globe size={20} className="mr-2 text-blue-500" /> Google Gemini
                </h3>
                <ol className="list-decimal pl-5 space-y-3 text-gray-600">
                    <li>
                        Go to <a href="https://aistudio.google.com/" target="_blank" className="text-blue-600 hover:underline inline-flex items-center">Google AI Studio <ExternalLink size={12} className="ml-1"/></a>.
                    </li>
                    <li>
                        Click <strong>"Get API Key"</strong> in the top left.
                    </li>
                    <li>
                        Copy your key.
                    </li>
                    <li>
                        In Atomize, click <strong>Config</strong> (Gear icon), select Gemini, and paste your key.
                    </li>
                </ol>
                <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100 text-sm text-yellow-800 flex items-start">
                    <AlertTriangle size={16} className="mr-2 mt-0.5 shrink-0" />
                    <span>Your key is stored locally in your browser. It is never sent to our servers, only directly to Google.</span>
                </div>
              </div>
            )}

            {activeTab === 'ollama' && (
              <div className="space-y-6 animate-in slide-in-from-right-4">
                 <div>
                    <h3 className="text-xl font-bold text-gray-900 flex items-center mb-2">
                        <Monitor size={20} className="mr-2 text-orange-500" /> 1. Install Ollama
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">
                        Download and install Ollama from <a href="https://ollama.com" target="_blank" className="text-blue-600 underline">ollama.com</a>.
                    </p>
                    <p className="text-sm text-gray-600">
                        Once installed, run this command in your terminal to get a model:
                    </p>
                    <div className="bg-gray-900 text-gray-100 p-2 rounded-lg mt-2 font-mono text-xs">
                        ollama pull llama3
                    </div>
                 </div>

                 <div>
                    <h3 className="text-xl font-bold text-gray-900 flex items-center mb-2">
                        <AlertTriangle size={20} className="mr-2 text-red-500" /> 2. Fix Connection (CORS)
                    </h3>
                    <p className="text-sm text-gray-600 mb-3">
                        By default, browsers block access to local servers. You must set an environment variable to allow Atomize to talk to Ollama.
                    </p>

                    <div className="space-y-4">
                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
                            <h4 className="font-semibold text-gray-800 flex items-center mb-2">
                                <Monitor size={16} className="mr-2" /> Windows (PowerShell)
                            </h4>
                            <p className="text-xs text-gray-500 mb-2">1. Quit Ollama from the taskbar.</p>
                            <p className="text-xs text-gray-500 mb-2">2. Run this in PowerShell:</p>
                            <div className="bg-gray-900 text-green-400 p-2 rounded-lg font-mono text-xs overflow-x-auto whitespace-nowrap">
                                [Environment]::SetEnvironmentVariable('OLLAMA_ORIGINS', '*', 'User')
                            </div>
                            <p className="text-xs text-gray-500 mt-2">3. Restart Ollama.</p>
                        </div>

                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
                            <h4 className="font-semibold text-gray-800 flex items-center mb-2">
                                <Apple size={16} className="mr-2" /> macOS (Terminal)
                            </h4>
                            <p className="text-xs text-gray-500 mb-2">1. Quit Ollama (Icon in top bar).</p>
                            <p className="text-xs text-gray-500 mb-2">2. Run this in Terminal:</p>
                            <div className="bg-gray-900 text-green-400 p-2 rounded-lg font-mono text-xs overflow-x-auto whitespace-nowrap">
                                launchctl setenv OLLAMA_ORIGINS "*"
                            </div>
                            <p className="text-xs text-gray-500 mt-2">3. Restart Ollama application.</p>
                        </div>
                    </div>
                 </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};
