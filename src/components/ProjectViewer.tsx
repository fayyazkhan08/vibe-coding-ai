import React, { useState, useEffect } from 'react';
import { File, Folder, ChevronRight, Code, Download, Copy } from 'lucide-react';

interface ProjectViewerProps {
  projectFiles: any[];
  selectedFile: string | null;
  onFileSelect: (filePath: string) => void;
  darkMode?: boolean;
  projectId?: string;
}

export const ProjectViewer: React.FC<ProjectViewerProps> = ({
  projectFiles,
  selectedFile,
  onFileSelect,
  darkMode = true,
  projectId = 'default'
}) => {
  const [fileContent, setFileContent] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (selectedFile) {
      loadFileContent(selectedFile);
    }
  }, [selectedFile, projectId]);

  const loadFileContent = async (filePath: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/project/file?path=${encodeURIComponent(filePath)}&projectId=${encodeURIComponent(projectId)}`);
      if (response.ok) {
        const content = await response.text();
        setFileContent(content);
      } else {
        setFileContent('// Failed to load file content');
      }
    } catch (error) {
      console.error('Failed to load file content:', error);
      setFileContent('// Failed to load file content');
    } finally {
      setLoading(false);
    }
  };

  const toggleFolder = (path: string) => {
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(path)) {
        newSet.delete(path);
      } else {
        newSet.add(path);
      }
      return newSet;
    });
  };

  const copyContent = () => {
    navigator.clipboard.writeText(fileContent);
  };

  const downloadFile = () => {
    const blob = new Blob([fileContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedFile?.split('/').pop() || 'file.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderFileTree = (files: any[], level = 0) => {
    return files.map((file, index) => (
      <div key={`${file.path}-${index}`} style={{ paddingLeft: `${level * 16}px` }}>
        {file.type === 'directory' ? (
          <div
            className={`flex items-center space-x-2 py-2 px-3 rounded-lg cursor-pointer transition-colors ${
              darkMode ? 'hover:bg-gray-700/50' : 'hover:bg-gray-100'
            }`}
            onClick={() => toggleFolder(file.path)}
          >
            <ChevronRight 
              className={`w-4 h-4 transition-transform ${
                expandedFolders.has(file.path) ? 'rotate-90' : ''
              } ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} 
            />
            <Folder className="w-4 h-4 text-blue-400" />
            <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{file.name}</span>
          </div>
        ) : (
          <div
            className={`flex items-center space-x-2 py-2 px-3 rounded-lg cursor-pointer transition-colors ${
              selectedFile === file.path 
                ? 'bg-blue-500/20 border border-blue-500/30' 
                : darkMode ? 'hover:bg-gray-700/50' : 'hover:bg-gray-100'
            }`}
            onClick={() => onFileSelect(file.path)}
          >
            <div className="w-4 h-4 flex justify-center">
              <File className={`w-3 h-3 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
            </div>
            <span className={`text-sm truncate ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{file.name}</span>
            {file.modified && (
              <div className="w-2 h-2 bg-green-400 rounded-full" />
            )}
          </div>
        )}
        {file.type === 'directory' && expandedFolders.has(file.path) && file.children && (
          renderFileTree(file.children, level + 1)
        )}
      </div>
    ));
  };

  const getLanguageFromExtension = (filePath: string) => {
    const ext = filePath.split('.').pop()?.toLowerCase();
    const langMap: { [key: string]: string } = {
      'js': 'javascript',
      'jsx': 'javascript',
      'ts': 'typescript',
      'tsx': 'typescript',
      'py': 'python',
      'html': 'html',
      'css': 'css',
      'json': 'json',
      'md': 'markdown'
    };
    return langMap[ext || ''] || 'text';
  };

  const bgClass = darkMode ? 'bg-black' : 'bg-white';
  const borderClass = darkMode ? 'border-gray-700' : 'border-gray-200';
  const textClass = darkMode ? 'text-white' : 'text-gray-900';
  const mutedTextClass = darkMode ? 'text-gray-400' : 'text-gray-600';
  const cardClass = darkMode ? 'bg-gray-900/50' : 'bg-gray-50';

  return (
    <div className={`flex h-full ${bgClass}`}>
      <div className={`w-80 border-r ${borderClass} p-4 overflow-y-auto`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-lg font-semibold ${textClass}`}>Project Explorer</h3>
          <Code className={`w-5 h-5 ${mutedTextClass}`} />
        </div>
        
        <div className="space-y-1">
          {projectFiles.length > 0 ? (
            renderFileTree(projectFiles)
          ) : (
            <div className="text-center py-8">
              <Folder className={`w-12 h-12 mx-auto mb-3 ${mutedTextClass}`} />
              <p className={`text-sm ${mutedTextClass}`}>No project files loaded</p>
              <p className={`text-xs mt-1 ${mutedTextClass}`}>Upload files or create with AI</p>
            </div>
          )}
        </div>
      </div>
      
      <div className="flex-1 flex flex-col">
        {selectedFile ? (
          <>
            <div className={`border-b ${borderClass} p-4 flex items-center justify-between`}>
              <div>
                <h4 className={`font-medium ${textClass}`}>{selectedFile.split('/').pop()}</h4>
                <p className={`text-sm ${mutedTextClass}`}>{selectedFile}</p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={copyContent}
                  className={`p-2 rounded-lg transition-colors ${
                    darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'
                  }`}
                  disabled={loading}
                  title="Copy to clipboard"
                >
                  <Copy className={`w-4 h-4 ${mutedTextClass}`} />
                </button>
                <button
                  onClick={downloadFile}
                  className={`p-2 rounded-lg transition-colors ${
                    darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'
                  }`}
                  disabled={loading}
                  title="Download file"
                >
                  <Download className={`w-4 h-4 ${mutedTextClass}`} />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-auto">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <div className={`${mutedTextClass}`}>Loading file content...</div>
                </div>
              ) : (
                <pre className={`p-6 text-sm font-mono leading-relaxed ${textClass} ${cardClass} h-full`}>
                  <code className={`language-${getLanguageFromExtension(selectedFile)}`}>
                    {fileContent || '// Empty file'}
                  </code>
                </pre>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Code className={`w-16 h-16 mx-auto mb-4 ${mutedTextClass}`} />
              <h3 className={`text-lg font-medium mb-2 ${textClass}`}>Select a file to view</h3>
              <p className={`text-sm ${mutedTextClass}`}>Choose a file from the project explorer to see its contents</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};