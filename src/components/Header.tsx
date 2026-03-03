import React, { useState } from 'react';
import { Bot, Settings, Download, Moon, Sun, Menu, X, Key, Play, Square } from 'lucide-react';

interface HeaderProps {
  onShowApiModal: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  onRunProject?: () => void;
  onStopProject?: () => void;
  isProjectRunning?: boolean;
  hasProject?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  onShowApiModal,
  darkMode = true,
  onToggleDarkMode,
  sidebarCollapsed = false,
  onToggleSidebar,
  onRunProject,
  onStopProject,
  isProjectRunning = false,
  hasProject = false
}) => {
  const [showDropdown, setShowDropdown] = useState(false);

  const handleDownloadProject = async () => {
    try {
      console.log('📦 Downloading project...');
      const response = await fetch('/api/project/download');
      
      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'project.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      console.log('✅ Project downloaded successfully');
    } catch (error) {
      console.error('❌ Download failed:', error);
      alert('Failed to download project. Please try again.');
    }
    setShowDropdown(false);
  };

  const bgClass = darkMode ? 'bg-gray-900/95' : 'bg-white/95';
  const borderClass = darkMode ? 'border-gray-700' : 'border-gray-200';
  const textClass = darkMode ? 'text-white' : 'text-gray-900';
  const mutedTextClass = darkMode ? 'text-gray-400' : 'text-gray-600';
  const hoverClass = darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100';
  const dropdownClass = darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';

  return (
    <header className={`${bgClass} backdrop-blur-sm border-b ${borderClass} px-6 py-4 relative`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className={`p-2 ${hoverClass} rounded-lg transition-colors lg:hidden`}
            >
              {sidebarCollapsed ? (
                <Menu className={`w-5 h-5 ${mutedTextClass}`} />
              ) : (
                <X className={`w-5 h-5 ${mutedTextClass}`} />
              )}
            </button>
          )}
          
          <div className="p-2 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-xl font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent`}>
              Fayyaz 2.0
            </h1>
            <p className={`text-sm ${mutedTextClass}`}>AI Coding Assistant • Groq + CodeLlama</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Project Run/Stop Button */}
          {hasProject && (
            <div className="flex items-center space-x-2 mr-2">
              {isProjectRunning ? (
                <button
                  onClick={onStopProject}
                  className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
                  title="Stop Project"
                >
                  <Square className="w-4 h-4" />
                  <span className="hidden sm:inline">Stop</span>
                </button>
              ) : (
                <button
                  onClick={onRunProject}
                  className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors"
                  title="Run Project"
                >
                  <Play className="w-4 h-4" />
                  <span className="hidden sm:inline">Run</span>
                </button>
              )}
            </div>
          )}

          {onToggleDarkMode && (
            <button
              onClick={onToggleDarkMode}
              className={`p-2 ${hoverClass} rounded-lg transition-colors`}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {darkMode ? (
                <Sun className={`w-5 h-5 ${mutedTextClass}`} />
              ) : (
                <Moon className={`w-5 h-5 ${mutedTextClass}`} />
              )}
            </button>
          )}
          
          <button
            onClick={handleDownloadProject}
            className={`p-2 ${hoverClass} rounded-lg transition-colors`}
            title="Download Project as ZIP"
          >
            <Download className={`w-5 h-5 ${mutedTextClass}`} />
          </button>
          
          <button
            onClick={onShowApiModal}
            className={`p-2 ${hoverClass} rounded-lg transition-colors`}
            title="Configure Groq API Key"
          >
            <Key className={`w-5 h-5 ${mutedTextClass}`} />
          </button>
          
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className={`p-2 ${hoverClass} rounded-lg transition-colors`}
              title="Settings"
            >
              <Settings className={`w-5 h-5 ${mutedTextClass}`} />
            </button>
            
            {showDropdown && (
              <div className={`absolute right-0 top-full mt-2 w-48 ${dropdownClass} border rounded-xl shadow-xl z-50`}>
                <div className="p-2">
                  <button
                    onClick={onShowApiModal}
                    className={`w-full flex items-center space-x-3 px-3 py-2 text-sm ${mutedTextClass} ${hoverClass} rounded-lg transition-colors`}
                  >
                    <Key className="w-4 h-4" />
                    <span>API Configuration</span>
                  </button>
                  
                  <button
                    onClick={handleDownloadProject}
                    className={`w-full flex items-center space-x-3 px-3 py-2 text-sm ${mutedTextClass} ${hoverClass} rounded-lg transition-colors`}
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Project</span>
                  </button>
                  
                  {onToggleDarkMode && (
                    <button
                      onClick={() => {
                        onToggleDarkMode();
                        setShowDropdown(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-3 py-2 text-sm ${mutedTextClass} ${hoverClass} rounded-lg transition-colors`}
                    >
                      {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                      <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {showDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}
        />
      )}
    </header>
  );
};