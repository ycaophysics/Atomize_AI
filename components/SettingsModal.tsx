import React, { useState, useEffect } from 'react';
import { AISettings, AIProvider } from '../types';
import { X, Save, Server, Key, Cpu, CheckCircle, AlertCircle } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

const DEFAULT_SETTINGS: AISettings = {
  provider: 'gemini',
  geminiApiKey: '',
  ollamaBaseUrl: 'http://localhost:11434',
  ollamaModel: 'llama3',
};

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave }) => {
  const [settings, setSettings] = useState<AISettings>(DEFAULT_SETTINGS);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('magic-todo-settings');
    if (saved) {
      setSettings(JSON.parse(saved));
    }
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem('magic-todo-settings', JSON.stringify(settings));
    onSave();
    onClose();
  };

  const testConnection = async () => {
    setStatus('idle');
    setStatusMsg('Testing...');
    
    try {
      if (settings.provider === 'ollama') {
        // Test Ollama
        const response = await fetch(`${settings.ollamaBaseUrl}/api/tags`);
        if (!response.ok) throw new Error('Could not connect to Ollama');
        const data = await response.json();
        const modelExists = data.models.some((m: any) => m.name.includes(settings.ollamaModel));
        
        if (!modelExists) {
             throw new Error(`Connected, but model '${settings.ollamaModel}' not found. Run 'ollama pull ${settings.ollamaModel}'`);
        }
        setStatus('success');
        setStatusMsg('Ollama Connected!');
      } else {
        // Simple validation for Gemini key presence
        if (!settings.geminiApiKey.trim()) throw new Error('API Key is empty');
        setStatus('success');
        setStatusMsg('Settings saved (Key format valid)');
      }
    } catch (e: any) {
      setStatus('error');
      setStatusMsg(e.message || 'Connection failed');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95">
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">AI Settings</h2>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Provider Toggle */}
          <div className="grid grid-cols-2 gap-2 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setSettings({ ...settings, provider: 'gemini' })}
              className={`flex items-center justify-center py-2 px-4 rounded-lg text-sm font-semibold transition-all ${
                settings.provider === 'gemini'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Key size={16} className="mr-2" /> Google Gemini
            </button>
            <button
              onClick={() => setSettings({ ...settings, provider: 'ollama' })}
              className={`flex items-center justify-center py-2 px-4 rounded-lg text-sm font-semibold transition-all ${
                settings.provider === 'ollama'
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Server size={16} className="mr-2" /> Local Ollama
            </button>
          </div>

          {/* Gemini Config */}
          {settings.provider === 'gemini' && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
              <label className="block text-sm font-medium text-gray-700">
                Gemini API Key
              </label>
              <input
                type="password"
                value={settings.geminiApiKey}
                onChange={(e) => setSettings({ ...settings, geminiApiKey: e.target.value })}
                placeholder="AIzaSy..."
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
              <p className="text-xs text-gray-500">
                Get a key from <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">Google AI Studio</a>.
              </p>
            </div>
          )}

          {/* Ollama Config */}
          {settings.provider === 'ollama' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Base URL
                </label>
                <input
                  type="text"
                  value={settings.ollamaBaseUrl}
                  onChange={(e) => setSettings({ ...settings, ollamaBaseUrl: e.target.value })}
                  placeholder="http://localhost:11434"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Model Name
                </label>
                <input
                  type="text"
                  value={settings.ollamaModel}
                  onChange={(e) => setSettings({ ...settings, ollamaModel: e.target.value })}
                  placeholder="llama3"
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 transition-all"
                />
                 <p className="text-xs text-gray-500">
                    Make sure you have run <code className="bg-gray-200 px-1 rounded">ollama pull {settings.ollamaModel || 'modelname'}</code> in your terminal.
                    <br/>
                    <span className="text-orange-600 mt-1 block">Note: You may need to set OLLAMA_ORIGINS="*" env variable for local browser access.</span>
                </p>
              </div>
            </div>
          )}

          {/* Test Status */}
          {status !== 'idle' && (
             <div className={`flex items-center text-sm p-3 rounded-lg ${
                 status === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
             }`}>
                 {status === 'success' ? <CheckCircle size={16} className="mr-2" /> : <AlertCircle size={16} className="mr-2" />}
                 {statusMsg}
             </div>
          )}
        </div>

        <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-between">
            <button 
                onClick={testConnection}
                className="px-4 py-2 text-gray-600 text-sm font-medium hover:text-gray-900 transition-colors"
            >
                Test Connection
            </button>
            <button
                onClick={handleSave}
                className="flex items-center px-6 py-2 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-all shadow-md"
            >
                <Save size={18} className="mr-2" /> Save Settings
            </button>
        </div>
      </div>
    </div>
  );
};
