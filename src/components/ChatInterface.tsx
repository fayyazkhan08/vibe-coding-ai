import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Code, FileText, Download, Copy, CheckCircle, Zap } from 'lucide-react';

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  files?: File[];
  aiResponse?: string;
  generatedFiles?: any[];
  isComplete?: boolean;
}

interface ChatInterfaceProps {
  onTaskSubmit: (prompt: string, files?: FileList) => void;
  taskHistory: any[];
  isProcessing: boolean;
  currentTask: string | null;
  apiKey: string;
  darkMode?: boolean;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  onTaskSubmit,
  taskHistory,
  isProcessing,
  currentTask,
  apiKey,
  darkMode = true
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'assistant',
      content: 'Hello! I\'m Fayyaz 2.0, your AI coding assistant powered by Groq + CodeLlama. I can create lightning-fast React applications, components, and help you build anything you need with ultra-fast inference. What would you like me to create today?',
      timestamp: new Date().toISOString(),
      isComplete: true
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<FileList | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  useEffect(() => {
    // Update messages with completed tasks
    if (taskHistory.length > 0) {
      const latestTask = taskHistory[taskHistory.length - 1];
      if (latestTask && latestTask.result) {
        setMessages(prev => {
          const lastMessage = prev[prev.length - 1];
          if (lastMessage && lastMessage.role === 'assistant' && !lastMessage.isComplete) {
            // Update the last assistant message with results
            const updatedMessages = [...prev];
            updatedMessages[updatedMessages.length - 1] = {
              ...lastMessage,
              content: latestTask.result.summary || 'Task completed successfully!',
              aiResponse: latestTask.result.aiResponse || latestTask.result.fullResponse,
              generatedFiles: latestTask.result.generatedFiles || [],
              isComplete: true
            };
            return updatedMessages;
          }
          return prev;
        });
      }
    }
  }, [taskHistory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isProcessing) return;

    if (!apiKey) {
      alert('Please configure your Groq API key in settings first!');
      return;
    }

    const newUserMessage: ChatMessage = {
      id: Date.now(),
      role: 'user',
      content: inputValue,
      timestamp: new Date().toISOString(),
      files: attachedFiles ? Array.from(attachedFiles) : undefined,
      isComplete: true
    };

    const newAssistantMessage: ChatMessage = {
      id: Date.now() + 1,
      role: 'assistant',
      content: 'Processing your request with Groq...',
      timestamp: new Date().toISOString(),
      isComplete: false
    };

    setMessages(prev => [...prev, newUserMessage, newAssistantMessage]);
    onTaskSubmit(inputValue, attachedFiles || undefined);
    
    setInputValue('');
    setAttachedFiles(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAttachedFiles(e.target.files);
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const downloadFile = (fileName: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadAllFiles = (files: any[]) => {
    files.forEach(file => {
      downloadFile(file.name, file.content);
    });
  };

  const bgClass = darkMode ? 'bg-black' : 'bg-white';
  const borderClass = darkMode ? 'border-gray-700' : 'border-gray-200';
  const textClass = darkMode ? 'text-white' : 'text-gray-900';
  const mutedTextClass = darkMode ? 'text-gray-400' : 'text-gray-600';

  return (
    <div className={`flex flex-col h-full ${bgClass}`}>
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-4xl flex ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'} space-x-3`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                message.role === 'user' 
                  ? 'bg-blue-500' 
                  : 'bg-gradient-to-r from-orange-500 to-red-500'
              }`}>
                {message.role === 'user' ? (
                  <User className="w-4 h-4 text-white" />
                ) : (
                  <Zap className="w-4 h-4 text-white" />
                )}
              </div>
              
              <div className={`flex-1 ${message.role === 'user' ? 'mr-3' : 'ml-3'}`}>
                <div className={`p-4 rounded-2xl ${
                  message.role === 'user'
                    ? 'bg-blue-500/20 border border-blue-500/30'
                    : darkMode 
                      ? 'bg-gray-800/50 border border-gray-700/50'
                      : 'bg-gray-100 border border-gray-200'
                }`}>
                  <p className={`text-sm leading-relaxed ${textClass}`}>{message.content}</p>
                  
                  {/* Show AI Response */}
                  {message.aiResponse && (
                    <div className={`mt-4 p-4 rounded-lg ${
                      darkMode ? 'bg-gray-900/50' : 'bg-gray-50'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-semibold text-orange-400 flex items-center">
                          <Zap className="w-4 h-4 mr-2" />
                          Groq + CodeLlama Response
                        </h4>
                        <button
                          onClick={() => copyToClipboard(message.aiResponse!)}
                          className={`p-1 rounded ${
                            darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-200'
                          }`}
                        >
                          <Copy className={`w-4 h-4 ${mutedTextClass}`} />
                        </button>
                      </div>
                      <pre className={`text-xs whitespace-pre-wrap max-h-60 overflow-y-auto ${mutedTextClass}`}>
                        {message.aiResponse}
                      </pre>
                    </div>
                  )}

                  {/* Show Generated Files */}
                  {message.generatedFiles && message.generatedFiles.length > 0 && (
                    <div className="mt-4 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-semibold text-green-400 flex items-center">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Generated Files ({message.generatedFiles.length})
                        </h4>
                        <button
                          onClick={() => downloadAllFiles(message.generatedFiles!)}
                          className="flex items-center space-x-1 px-3 py-1 bg-green-500/20 hover:bg-green-500/30 rounded-lg text-xs text-green-400"
                        >
                          <Download className="w-3 h-3" />
                          <span>Download All</span>
                        </button>
                      </div>
                      <div className="space-y-2">
                        {message.generatedFiles.map((file, index) => (
                          <div key={index} className={`flex items-center justify-between p-2 rounded ${
                            darkMode ? 'bg-gray-800/30' : 'bg-gray-100'
                          }`}>
                            <div className="flex items-center space-x-2">
                              <FileText className="w-4 h-4 text-blue-400" />
                              <span className={`text-sm font-medium ${textClass}`}>{file.name}</span>
                              <span className={`text-xs ${mutedTextClass}`}>({file.size} chars)</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <button
                                onClick={() => copyToClipboard(file.content)}
                                className={`p-1 rounded ${
                                  darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'
                                }`}
                              >
                                <Copy className={`w-3 h-3 ${mutedTextClass}`} />
                              </button>
                              <button
                                onClick={() => downloadFile(file.name, file.content)}
                                className={`p-1 rounded ${
                                  darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'
                                }`}
                              >
                                <Download className={`w-3 h-3 ${mutedTextClass}`} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {message.files && message.files.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {message.files.map((file, index) => (
                        <div key={index} className={`flex items-center space-x-2 rounded-lg px-3 py-1 ${
                          darkMode ? 'bg-gray-700/50' : 'bg-gray-200'
                        }`}>
                          <FileText className={`w-4 h-4 ${mutedTextClass}`} />
                          <span className={`text-xs ${mutedTextClass}`}>{file.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <p className={`text-xs mt-1 px-2 ${mutedTextClass}`}>
                  {formatTimestamp(message.timestamp)}
                </p>
              </div>
            </div>
          </div>
        ))}
        
        {isProcessing && (
          <div className="flex justify-start">
            <div className="max-w-3xl flex space-x-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 ml-3">
                <div className={`p-4 rounded-2xl border ${
                  darkMode 
                    ? 'bg-gray-800/50 border-gray-700/50'
                    : 'bg-gray-100 border-gray-200'
                }`}>
                  <div className="flex items-center space-x-3">
                    <Loader2 className="w-5 h-5 animate-spin text-orange-400" />
                    <p className={`text-sm ${textClass}`}>
                      {currentTask ? `Creating with Groq: ${currentTask}` : 'Groq AI is generating your code...'}
                    </p>
                  </div>
                  <div className={`mt-2 text-xs ${mutedTextClass}`}>
                    Using Groq + CodeLlama • Lightning-fast inference
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      <div className={`border-t p-6 ${borderClass}`}>
        {!apiKey && (
          <div className="mb-4 p-3 bg-orange-500/20 border border-orange-500/30 rounded-lg">
            <p className="text-sm text-orange-400">
              ⚡ Please configure your FREE Groq API key in settings to start creating with lightning speed!
            </p>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {attachedFiles && attachedFiles.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {Array.from(attachedFiles).map((file, index) => (
                <div key={index} className={`flex items-center space-x-2 rounded-lg px-3 py-2 ${
                  darkMode ? 'bg-gray-800/50' : 'bg-gray-100'
                }`}>
                  <FileText className={`w-4 h-4 ${mutedTextClass}`} />
                  <span className={`text-sm ${mutedTextClass}`}>{file.name}</span>
                </div>
              ))}
            </div>
          )}
          
          <div className="flex space-x-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileAttach}
              multiple
              className="hidden"
            />
            
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`p-3 rounded-xl transition-colors ${
                darkMode 
                  ? 'bg-gray-800 hover:bg-gray-700' 
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
              disabled={isProcessing}
            >
              <FileText className={`w-5 h-5 ${mutedTextClass}`} />
            </button>
            
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={apiKey ? "Create a landing page, todo app, dashboard..." : "Configure Groq API key first..."}
                className={`w-full border rounded-xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 ${
                  darkMode 
                    ? 'bg-gray-800/50 border-gray-700 text-white placeholder-gray-400'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
                disabled={isProcessing || !apiKey}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isProcessing || !apiKey}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
              >
                {isProcessing ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <Send className="w-4 h-4 text-white" />
                )}
              </button>
            </div>
          </div>
        </form>
        
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            'Create a modern landing page',
            'Build a React todo app',
            'Create a dashboard with charts',
            'Build a blog with search',
            'Create a contact form'
          ].map((suggestion, index) => (
            <button
              key={index}
              onClick={() => setInputValue(suggestion)}
              className={`text-xs font-medium px-3 py-2 rounded-lg transition-colors ${
                darkMode 
                  ? 'bg-gray-800/30 hover:bg-gray-800/50 text-gray-300'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
              }`}
              disabled={isProcessing || !apiKey}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};