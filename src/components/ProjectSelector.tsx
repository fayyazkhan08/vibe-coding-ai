import React, { useState } from 'react';
import { ChevronDown, Plus, Folder, Calendar } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  createdAt: string;
  modifiedAt: string;
}

interface ProjectSelectorProps {
  projects: Project[];
  currentProjectId: string;
  onProjectChange: (projectId: string) => void;
  darkMode?: boolean;
}

export const ProjectSelector: React.FC<ProjectSelectorProps> = ({
  projects,
  currentProjectId,
  onProjectChange,
  darkMode = true
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const currentProject = projects.find(p => p.id === currentProjectId);
  
  const handleProjectSelect = (projectId: string) => {
    onProjectChange(projectId);
    setIsOpen(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const bgClass = darkMode ? 'bg-gray-900/50' : 'bg-white';
  const borderClass = darkMode ? 'border-gray-700' : 'border-gray-200';
  const textClass = darkMode ? 'text-white' : 'text-gray-900';
  const mutedTextClass = darkMode ? 'text-gray-400' : 'text-gray-600';
  const hoverClass = darkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50';
  const dropdownClass = darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';

  return (
    <div className={`border-b ${borderClass} p-4 flex-shrink-0`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Folder className={`w-5 h-5 ${mutedTextClass}`} />
          <span className={`text-sm font-medium ${mutedTextClass}`}>Current Project:</span>
        </div>

        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`flex items-center space-x-3 px-4 py-2 rounded-lg border ${borderClass} ${bgClass} ${hoverClass} transition-colors min-w-[200px]`}
          >
            <div className="flex-1 text-left">
              <div className={`font-medium ${textClass} truncate`}>
                {currentProject?.name || 'Default Project'}
              </div>
              {currentProject && (
                <div className={`text-xs ${mutedTextClass} flex items-center space-x-1`}>
                  <Calendar className="w-3 h-3" />
                  <span>{formatDate(currentProject.modifiedAt)}</span>
                </div>
              )}
            </div>
            <ChevronDown className={`w-4 h-4 ${mutedTextClass} transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>

          {isOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsOpen(false)}
              />
              <div className={`absolute right-0 top-full mt-2 w-80 ${dropdownClass} border rounded-xl shadow-xl z-20 max-h-64 overflow-y-auto`}>
                <div className="p-2">
                  <div className={`px-3 py-2 text-sm font-medium ${mutedTextClass} border-b ${borderClass} mb-2`}>
                    Select Project
                  </div>

                  {projects.length === 0 ? (
                    <div className="text-center py-8">
                      <Folder className={`w-8 h-8 mx-auto mb-2 ${mutedTextClass}`} />
                      <p className={`text-sm ${mutedTextClass}`}>No projects yet</p>
                      <p className={`text-xs ${mutedTextClass} mt-1`}>Create one by chatting with AI</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {projects.map((project) => (
                        <button
                          key={project.id}
                          onClick={() => handleProjectSelect(project.id)}
                          className={`w-full text-left px-3 py-3 rounded-lg transition-colors ${
                            project.id === currentProjectId
                              ? 'bg-blue-500/20 border border-blue-500/30'
                              : hoverClass
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <div className={`font-medium ${textClass} truncate`}>
                                {project.name}
                              </div>
                              <div className={`text-xs ${mutedTextClass} mt-1 flex items-center space-x-3`}>
                                <span className="flex items-center space-x-1">
                                  <Calendar className="w-3 h-3" />
                                  <span>Created {formatDate(project.createdAt)}</span>
                                </span>
                              </div>
                              <div className={`text-xs ${mutedTextClass} mt-1`}>
                                ID: {project.id.substring(0, 20)}...
                              </div>
                            </div>
                            {project.id === currentProjectId && (
                              <div className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0 mt-2" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className={`border-t ${borderClass} mt-2 pt-2`}>
                    <div className={`px-3 py-2 text-xs ${mutedTextClass} flex items-center space-x-2`}>
                      <Plus className="w-3 h-3" />
                      <span>New projects are created automatically when you chat with AI</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};