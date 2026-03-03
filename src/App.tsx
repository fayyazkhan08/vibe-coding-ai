import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ChatInterface } from './components/ChatInterface';
import { ProjectViewer } from './components/ProjectViewer';
import { TaskProcessor } from './services/TaskProcessor';
import { ProjectManager } from './services/ProjectManager';
import { FileUpload } from './components/FileUpload';
import { StatusMonitor } from './components/StatusMonitor';
import { GitIntegration } from './components/GitIntegration';
import { ApiKeyModal } from './components/ApiKeyModal';
import { PreviewTab } from './components/PreviewTab';
import { ProjectSelector } from './components/ProjectSelector';

function App() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [projectFiles, setProjectFiles] = useState<any[]>([]);
  const [currentTask, setCurrentTask] = useState<string | null>(null);
  const [taskHistory, setTaskHistory] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeView, setActiveView] = useState<'chat' | 'files' | 'upload' | 'git' | 'preview'>('chat');
  const [showApiModal, setShowApiModal] = useState(false);
  const [apiKey, setApiKey] = useState<string>('');
  const [darkMode, setDarkMode] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProjectRunning, setIsProjectRunning] = useState(false);
  const [currentProjectId, setCurrentProjectId] = useState<string>('default');
  const [projects, setProjects] = useState<any[]>([]);
  const [chatHistory, setChatHistory] = useState<any[]>([]);

  const taskProcessor = new TaskProcessor();
  const projectManager = new ProjectManager();

  useEffect(() => {
    // Load saved preferences
    const savedApiKey = localStorage.getItem('groq_api_key');
    const savedDarkMode = localStorage.getItem('dark_mode');
    const savedSidebarState = localStorage.getItem('sidebar_collapsed');
    const savedProjectId = localStorage.getItem('current_project_id');
    
    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
    if (savedDarkMode !== null) {
      setDarkMode(savedDarkMode === 'true');
    }
    if (savedSidebarState !== null) {
      setSidebarCollapsed(savedSidebarState === 'true');
    }
    if (savedProjectId) {
      setCurrentProjectId(savedProjectId);
    }
    
    // Initialize app state
    loadProjects();
    loadChatHistory();
    loadProjectFiles();
  }, []);

  useEffect(() => {
    // Load project files when project changes
    loadProjectFiles();
    localStorage.setItem('current_project_id', currentProjectId);
  }, [currentProjectId]);

  const loadProjects = async () => {
    try {
      const projectList = await projectManager.getAllProjects();
      setProjects(projectList);
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };

  const loadChatHistory = async () => {
    try {
      const response = await fetch('/api/chat/history');
      if (response.ok) {
        const history = await response.json();
        setChatHistory(history);
        
        // Convert to task history format for compatibility
        const tasks = history.map(entry => ({
          id: entry.id,
          prompt: entry.message,
          result: entry.response,
          timestamp: entry.timestamp
        }));
        setTaskHistory(tasks);
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  const loadProjectFiles = async () => {
    try {
      const files = await projectManager.getProjectStructure(currentProjectId);
      setProjectFiles(files);
    } catch (error) {
      console.error('Failed to load project files:', error);
    }
  };

  const handleTaskSubmit = async (prompt: string, files?: FileList) => {
    if (!apiKey) {
      alert('Please configure your Groq API key first!');
      setShowApiModal(true);
      return;
    }

    setIsProcessing(true);
    setCurrentTask(prompt);

    try {
      console.log('🚀 Starting task with Groq:', prompt);
      
      const result = await taskProcessor.processTask({
        prompt,
        files: files ? Array.from(files) : undefined,
        projectContext: projectFiles,
        apiKey: apiKey
      });

      console.log('✅ Task completed:', result);

      // Update current project ID if a new project was created
      if (result.projectId) {
        setCurrentProjectId(result.projectId);
      }

      const newTask = {
        id: Date.now(),
        prompt,
        result,
        timestamp: new Date().toISOString()
      };

      setTaskHistory(prev => [...prev, newTask]);

      // Save to chat history
      try {
        await fetch('/api/chat/save', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: prompt,
            response: result,
            projectId: result.projectId || currentProjectId
          }),
        });
      } catch (chatError) {
        console.warn('Failed to save chat message:', chatError);
      }

      // Refresh project files and projects list
      await loadProjectFiles();
      await loadProjects();
    } catch (error) {
      console.error('❌ Task processing failed:', error);
      setTaskHistory(prev => [...prev, {
        id: Date.now(),
        prompt,
        result: {
          success: false,
          error: error.message,
          aiResponse: `Error: ${error.message}`
        },
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsProcessing(false);
      setCurrentTask(null);
    }
  };

  const handleFileSelect = (filePath: string) => {
    setSelectedFile(filePath);
    setActiveView('files');
  };

  const handleFileUpload = async (files: FileList) => {
    try {
      await projectManager.uploadFiles(files, currentProjectId);
      await loadProjectFiles();
    } catch (error) {
      console.error('File upload failed:', error);
    }
  };

  const handleApiKeySave = (newApiKey: string) => {
    setApiKey(newApiKey);
    localStorage.setItem('groq_api_key', newApiKey);
    setShowApiModal(false);
  };

  const handleToggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('dark_mode', newDarkMode.toString());
  };

  const handleToggleSidebar = () => {
    const newCollapsed = !sidebarCollapsed;
    setSidebarCollapsed(newCollapsed);
    localStorage.setItem('sidebar_collapsed', newCollapsed.toString());
  };

  const handleRunProject = async () => {
    try {
      setIsProjectRunning(true);
      console.log('🚀 Starting project preview...');
      
      // Start the development server
      const response = await fetch('/api/project/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId: currentProjectId
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to start project');
      }

      const result = await response.json();
      setPreviewUrl(result.url);
      setActiveView('preview');
      
      console.log('✅ Project started successfully');
    } catch (error) {
      console.error('❌ Failed to start project:', error);
      alert(`Failed to start project preview: ${error.message}`);
      setIsProjectRunning(false);
    }
  };

  const handleStopProject = async () => {
    try {
      console.log('🛑 Stopping project preview...');
      
      const response = await fetch('/api/project/stop', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to stop project');
      }

      setPreviewUrl(null);
      setIsProjectRunning(false);
      
      console.log('✅ Project stopped successfully');
    } catch (error) {
      console.error('❌ Failed to stop project:', error);
    }
  };

  const handleProjectChange = (projectId: string) => {
    setCurrentProjectId(projectId);
    setSelectedFile(null);
    
    // Stop running project if switching
    if (isProjectRunning) {
      handleStopProject();
    }
  };

  const themeClasses = darkMode 
    ? "h-screen bg-black text-white flex flex-col"
    : "h-screen bg-gray-50 text-gray-900 flex flex-col";

  return (
    <div className={themeClasses}>
      <Header 
        onShowApiModal={() => setShowApiModal(true)}
        darkMode={darkMode}
        onToggleDarkMode={handleToggleDarkMode}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={handleToggleSidebar}
        onRunProject={handleRunProject}
        onStopProject={handleStopProject}
        isProjectRunning={isProjectRunning}
        hasProject={projectFiles.length > 0}
      />
      
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          projectFiles={projectFiles}
          selectedFile={selectedFile}
          onFileSelect={handleFileSelect}
          activeView={activeView}
          onViewChange={setActiveView}
          collapsed={sidebarCollapsed}
          onToggleCollapse={handleToggleSidebar}
          darkMode={darkMode}
        />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Project Selector */}
          <ProjectSelector
            projects={projects}
            currentProjectId={currentProjectId}
            onProjectChange={handleProjectChange}
            darkMode={darkMode}
          />

          {activeView === 'chat' && (
            <div className="flex-1 flex">
              <div className="flex-1">
                <ChatInterface
                  onTaskSubmit={handleTaskSubmit}
                  taskHistory={taskHistory}
                  isProcessing={isProcessing}
                  currentTask={currentTask}
                  apiKey={apiKey}
                  darkMode={darkMode}
                />
              </div>
              {isProcessing && (
                <div className={`w-80 border-l ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <StatusMonitor currentTask={currentTask} darkMode={darkMode} />
                </div>
              )}
            </div>
          )}
          
          {activeView === 'files' && (
            <ProjectViewer
              projectFiles={projectFiles}
              selectedFile={selectedFile}
              onFileSelect={handleFileSelect}
              darkMode={darkMode}
              projectId={currentProjectId}
            />
          )}
          
          {activeView === 'upload' && (
            <FileUpload onFileUpload={handleFileUpload} darkMode={darkMode} />
          )}
          
          {activeView === 'git' && (
            <GitIntegration 
              projectFiles={projectFiles} 
              darkMode={darkMode}
              projectId={currentProjectId}
            />
          )}

          {activeView === 'preview' && (
            <PreviewTab 
              previewUrl={previewUrl}
              isRunning={isProjectRunning}
              onStart={handleRunProject}
              onStop={handleStopProject}
              darkMode={darkMode}
            />
          )}
        </main>
      </div>

      {showApiModal && (
        <ApiKeyModal
          onSave={handleApiKeySave}
          onClose={() => setShowApiModal(false)}
          currentApiKey={apiKey}
        />
      )}
    </div>
  );
}

export default App;