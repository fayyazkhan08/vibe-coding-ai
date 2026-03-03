import React, { useState, useEffect } from 'react';
import { Play, Square, RefreshCw, ExternalLink, Monitor, Smartphone, Tablet, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

interface PreviewTabProps {
  previewUrl: string | null;
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  darkMode?: boolean;
}

export const PreviewTab: React.FC<PreviewTabProps> = ({
  previewUrl,
  isRunning,
  onStart,
  onStop,
  darkMode = true
}) => {
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    if (previewUrl && isRunning) {
      setIsLoading(true);
      setError(null);
      setIframeLoaded(false);
      
      // Give the server time to start
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [previewUrl, isRunning]);

  const handleRefresh = () => {
    if (previewUrl) {
      setIsLoading(true);
      setError(null);
      setIframeLoaded(false);
      
      // Force iframe reload
      const iframe = document.getElementById('preview-iframe') as HTMLIFrameElement;
      if (iframe) {
        iframe.src = iframe.src;
      }
      
      setTimeout(() => setIsLoading(false), 2000);
    }
  };

  const openInNewTab = () => {
    if (previewUrl) {
      window.open(previewUrl, '_blank');
    }
  };

  const handleIframeLoad = () => {
    setIframeLoaded(true);
    setIsLoading(false);
    setError(null);
  };

  const handleIframeError = () => {
    setError('Failed to load preview. Make sure the development server is running.');
    setIsLoading(false);
    setIframeLoaded(false);
  };

  const getViewportClass = () => {
    switch (viewMode) {
      case 'mobile':
        return 'w-80 h-[600px]';
      case 'tablet':
        return 'w-[768px] h-[600px]';
      default:
        return 'w-full h-full';
    }
  };

  const bgClass = darkMode ? 'bg-black' : 'bg-gray-50';
  const cardClass = darkMode ? 'bg-gray-900/50' : 'bg-white';
  const borderClass = darkMode ? 'border-gray-700' : 'border-gray-200';
  const textClass = darkMode ? 'text-white' : 'text-gray-900';
  const mutedTextClass = darkMode ? 'text-gray-400' : 'text-gray-600';
  const buttonClass = darkMode 
    ? 'bg-gray-800 hover:bg-gray-700 text-white'
    : 'bg-gray-200 hover:bg-gray-300 text-gray-900';

  return (
    <div className={`h-full flex flex-col ${bgClass}`}>
      {/* Header Controls */}
      <div className={`border-b ${borderClass} p-4 flex-shrink-0`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4">
            <h2 className={`text-xl font-bold ${textClass}`}>Live Preview</h2>
            
            {isRunning && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-sm text-green-400">Server Running</span>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2 flex-wrap">
            {/* Viewport Controls */}
            <div className="flex items-center space-x-1 bg-gray-800/30 rounded-lg p-1">
              <button
                onClick={() => setViewMode('desktop')}
                className={`p-2 rounded transition-colors ${
                  viewMode === 'desktop' 
                    ? 'bg-blue-500 text-white' 
                    : `${buttonClass}`
                }`}
                title="Desktop View"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('tablet')}
                className={`p-2 rounded transition-colors ${
                  viewMode === 'tablet' 
                    ? 'bg-blue-500 text-white' 
                    : `${buttonClass}`
                }`}
                title="Tablet View"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('mobile')}
                className={`p-2 rounded transition-colors ${
                  viewMode === 'mobile' 
                    ? 'bg-blue-500 text-white' 
                    : `${buttonClass}`
                }`}
                title="Mobile View"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            {/* Action Controls */}
            <div className="flex items-center space-x-2">
              {previewUrl && isRunning && (
                <>
                  <button
                    onClick={handleRefresh}
                    className={`p-2 rounded-lg transition-colors ${buttonClass}`}
                    title="Refresh Preview"
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                  </button>
                  
                  <button
                    onClick={openInNewTab}
                    className={`p-2 rounded-lg transition-colors ${buttonClass}`}
                    title="Open in New Tab"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </>
              )}

              {isRunning ? (
                <button
                  onClick={onStop}
                  className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Square className="w-4 h-4" />
                  <span className="hidden sm:inline">Stop</span>
                </button>
              ) : (
                <button
                  onClick={onStart}
                  className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Play className="w-4 h-4" />
                  <span className="hidden sm:inline">Run</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* URL Bar */}
        {previewUrl && isRunning && (
          <div className="mt-4">
            <div className={`flex items-center space-x-2 p-3 rounded-lg border ${borderClass} ${cardClass}`}>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-red-400 rounded-full" />
                <div className="w-3 h-3 bg-yellow-400 rounded-full" />
                <div className="w-3 h-3 bg-green-400 rounded-full" />
              </div>
              <div className={`flex-1 px-3 py-1 rounded text-sm font-mono ${mutedTextClass} truncate`}>
                {previewUrl}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Preview Content */}
      <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
        {!isRunning && !previewUrl ? (
          <div className="text-center max-w-md">
            <div className={`w-24 h-24 mx-auto mb-6 rounded-full ${cardClass} border ${borderClass} flex items-center justify-center`}>
              <Play className={`w-12 h-12 ${mutedTextClass}`} />
            </div>
            <h3 className={`text-xl font-semibold mb-2 ${textClass}`}>Start Project Preview</h3>
            <p className={`${mutedTextClass} mb-6`}>
              Run your AI-generated project to see it live in action. The preview will show your app running in real-time with hot reload.
            </p>
            <button
              onClick={onStart}
              className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg transition-colors mx-auto"
            >
              <Play className="w-5 h-5" />
              <span>Start Preview</span>
            </button>
          </div>
        ) : isLoading || !iframeLoaded ? (
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
            </div>
            <p className={`${textClass} font-medium`}>Starting development server...</p>
            <p className={`${mutedTextClass} text-sm mt-2`}>This may take a few moments</p>
            <div className="mt-4 flex items-center justify-center space-x-2">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
            </div>
          </div>
        ) : error ? (
          <div className="text-center max-w-md">
            <div className={`w-24 h-24 mx-auto mb-6 rounded-full ${cardClass} border border-red-500/30 flex items-center justify-center`}>
              <AlertCircle className="w-12 h-12 text-red-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2 text-red-400">Preview Error</h3>
            <p className={`${mutedTextClass} mb-6`}>
              {error}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleRefresh}
                className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors"
              >
                <RefreshCw className="w-5 h-5" />
                <span>Retry</span>
              </button>
              <button
                onClick={onStart}
                className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg transition-colors"
              >
                <Play className="w-5 h-5" />
                <span>Restart Server</span>
              </button>
            </div>
          </div>
        ) : previewUrl ? (
          <div className={`${getViewportClass()} transition-all duration-300 ${viewMode !== 'desktop' ? 'mx-auto' : ''} max-w-full max-h-full`}>
            <div className={`w-full h-full rounded-lg overflow-hidden border ${borderClass} shadow-2xl bg-white`}>
              <iframe
                id="preview-iframe"
                src={previewUrl}
                className="w-full h-full"
                title="Project Preview"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
                onLoad={handleIframeLoad}
                onError={handleIframeError}
                style={{ border: 'none' }}
              />
            </div>
            
            {viewMode !== 'desktop' && (
              <div className="text-center mt-4">
                <span className={`text-sm ${mutedTextClass}`}>
                  {viewMode === 'mobile' ? 'Mobile' : 'Tablet'} Preview ({viewMode === 'mobile' ? '320px' : '768px'} width)
                </span>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Status Bar */}
      {isRunning && (
        <div className={`border-t ${borderClass} p-3 flex-shrink-0`}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span className={`text-sm ${textClass}`}>Server Active</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                <span className={`text-sm ${mutedTextClass}`}>Hot Reload</span>
              </div>
            </div>

            <div className="flex items-center space-x-2 text-sm">
              <span className={mutedTextClass}>View:</span>
              <span className={`font-medium ${textClass}`}>
                {viewMode.charAt(0).toUpperCase() + viewMode.slice(1)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};