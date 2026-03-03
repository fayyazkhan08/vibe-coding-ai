import React, { useState } from 'react';
import { X, Key, Eye, EyeOff, ExternalLink, Zap } from 'lucide-react';

interface ApiKeyModalProps {
  onSave: (apiKey: string) => void;
  onClose: () => void;
  currentApiKey: string;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  onSave,
  onClose,
  currentApiKey
}) => {
  const [apiKey, setApiKey] = useState(currentApiKey);
  const [showKey, setShowKey] = useState(false);

  const handleSave = () => {
    if (apiKey.trim()) {
      onSave(apiKey.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <Zap className="w-5 h-5 text-orange-400" />
            </div>
            <h2 className="text-xl font-bold text-white">API Configuration</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Groq API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your Groq API key..."
                className="w-full bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 pr-12 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-700 rounded"
              >
                {showKey ? (
                  <EyeOff className="w-4 h-4 text-gray-400" />
                ) : (
                  <Eye className="w-4 h-4 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Zap className="w-4 h-4 text-orange-400" />
              <h3 className="text-sm font-medium text-white">Powered by Groq + CodeLlama</h3>
            </div>
            <p className="text-sm text-gray-400 mb-3">
              Ultra-fast AI inference with Llama3-70B model for superior code generation.
            </p>
            <div className="text-xs text-gray-500 space-y-1">
              <p>• Lightning-fast response times</p>
              <p>• Advanced code understanding</p>
              <p>• Production-ready outputs</p>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-xl p-4">
            <h3 className="text-sm font-medium text-white mb-2">How to get your FREE Groq API key:</h3>
            <ol className="text-sm text-gray-400 space-y-1">
              <li>1. Visit Groq Console</li>
              <li>2. Sign up with your email</li>
              <li>3. Navigate to API Keys</li>
              <li>4. Create new API key</li>
              <li>5. Copy and paste it here</li>
            </ol>
            <a
              href="https://console.groq.com/keys"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1 mt-3 text-orange-400 hover:text-orange-300 text-sm"
            >
              <span>Get FREE API Key</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-medium py-3 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!apiKey.trim()}
              className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition-colors"
            >
              Save API Key
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};