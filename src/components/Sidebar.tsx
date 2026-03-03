import React from 'react';
import { 
  MessageSquare, 
  FileText, 
  Upload, 
  GitBranch, 
  ChevronRight,
  File,
  Folder,
  ChevronLeft,
  Monitor
} from 'lucide-react';

interface SidebarProps {
  projectFiles: any[];
  selectedFile: string | null;
  onFileSelect: (filePath: string) => void;
  activeView: string;
  onViewChange: (view: 'chat' | 'files' | 'upload' | 'git' | 'preview') => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  darkMode?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  projectFiles,
  selectedFile,
  onFileSelect,
  activeView,
  onViewChange,
  collapsed = false,
  onToggleCollapse,
  darkMode = true
}) => {
  const [expandedFolders, setExpandedFolders] = React.useState<Set<string>>(new Set());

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

  const renderFileTree = (files: any[], level = 0) => {
    if (collapsed) return null;
    
    return files.map((file, index) => (
      <div key={`${file.path}-${index}`} className="w-full">
        {file.type === 'directory' ? (
          <div
            className={`flex items-center space-x-2 py-1 px-2 rounded cursor-pointer group transition-colors w-full ${
              darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-200'
            }`}
            style={{ paddingLeft: `${8 + level * 12}px` }}
            onClick={() => toggleFolder(file.path)}
          >
            <ChevronRight 
              className={`w-4 h-4 transition-transform flex-shrink-0 ${
                darkMode ? 'text-gray-400' : 'text-gray-600'
              } ${expandedFolders.has(file.path) ? 'rotate-90' : ''}`} 
            />
            <Folder className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span className={`text-sm group-hover:text-white truncate ${
              darkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>{file.name}</span>
          </div>
        ) : (
          <div
            className={`flex items-center space-x-2 py-1 px-2 rounded cursor-pointer group transition-colors w-full ${
              selectedFile === file.path 
                ? 'bg-blue-500/20 border-l-2 border-blue-400' 
                : darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-200'
            }`}
            style={{ paddingLeft: `${8 + level * 12}px` }}
            onClick={() => onFileSelect(file.path)}
          >
            <div className="w-4 h-4 flex justify-center flex-shrink-0">
              <File className={`w-3 h-3 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
            </div>
            <span className={`text-sm group-hover:text-white truncate flex-1 min-w-0 ${
              darkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>{file.name}</span>
            {file.modified && (
              <div className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0" />
            )}
          </div>
        )}
        {file.type === 'directory' && expandedFolders.has(file.path) && file.children && (
          <div className="w-full">
            {renderFileTree(file.children, level + 1)}
          </div>
        )}
      </div>
    ));
  };

  const navItems = [
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'files', label: 'Files', icon: FileText },
    { id: 'preview', label: 'Preview', icon: Monitor },
    { id: 'upload', label: 'Upload', icon: Upload },
    { id: 'git', label: 'Git', icon: GitBranch },
  ];

  const sidebarClass = darkMode ? 'bg-gray-900/50 border-gray-700' : 'bg-white border-gray-200';
  const textClass = darkMode ? 'text-white' : 'text-gray-900';
  const mutedTextClass = darkMode ? 'text-gray-400' : 'text-gray-600';
  const hoverClass = darkMode ? 'hover:bg-gray-800/50' : 'hover:bg-gray-100';

  return (
    <aside className={`${collapsed ? 'w-16' : 'w-80'} ${sidebarClass} border-r flex flex-col transition-all duration-300 relative min-h-0`}>
      {/* Collapse Toggle Button */}
      {onToggleCollapse && (
        <button
          onClick={onToggleCollapse}
          className={`absolute -right-3 top-6 w-6 h-6 border rounded-full flex items-center justify-center transition-colors z-10 ${
            darkMode 
              ? 'bg-gray-800 border-gray-700 hover:bg-gray-700' 
              : 'bg-white border-gray-300 hover:bg-gray-50'
          }`}
        >
          <ChevronLeft className={`w-3 h-3 transition-transform ${
            collapsed ? 'rotate-180' : ''
          } ${mutedTextClass}`} />
        </button>
      )}
      
      {/* Navigation */}
      <nav className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} flex-shrink-0`}>
        <div className={`${collapsed ? 'flex flex-col' : 'flex'} w-full`}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as any)}
              className={`${collapsed ? 'w-full' : 'flex-1'} flex items-center ${collapsed ? 'flex-col' : ''} justify-center space-x-2 py-3 px-2 text-sm font-medium transition-colors ${
                activeView === item.id
                  ? 'bg-blue-500/20 text-blue-400 border-b-2 border-blue-400'
                  : `${mutedTextClass} hover:text-white ${hoverClass}`
              }`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          ))}
        </div>
      </nav>
      
      {/* File Tree */}
      {activeView === 'files' && !collapsed && (
        <div className="flex-1 overflow-y-auto p-4 min-h-0">
          <h3 className={`text-sm font-semibold mb-3 ${textClass}`}>Project Files</h3>
          <div className="space-y-1 w-full">
            {projectFiles.length > 0 ? (
              <div className="w-full">
                {renderFileTree(projectFiles)}
              </div>
            ) : (
              <div className="text-center py-8">
                <Folder className={`w-8 h-8 mx-auto mb-2 ${mutedTextClass}`} />
                <p className={`text-sm ${mutedTextClass}`}>No files loaded</p>
                <p className={`text-xs mt-1 ${mutedTextClass}`}>Upload files or create with AI</p>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Collapsed State Info */}
      {collapsed && activeView === 'files' && (
        <div className="flex-1 flex items-center justify-center">
          <FileText className={`w-6 h-6 ${mutedTextClass}`} />
        </div>
      )}
      
      {/* Other Views Placeholder */}
      {activeView !== 'files' && !collapsed && (
        <div className="flex-1 p-4 min-h-0">
          <div className="text-center mt-8">
            <p className={`text-sm ${mutedTextClass}`}>Select files tab to view project structure</p>
          </div>
        </div>
      )}
    </aside>
  );
};