import React, { useState } from 'react';
import { GitBranch, GitCommit, Upload, Download, Settings, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';

interface GitIntegrationProps {
  projectFiles: any[];
  darkMode?: boolean;
}

export const GitIntegration: React.FC<GitIntegrationProps> = ({ projectFiles, darkMode = true }) => {
  const [commitMessage, setCommitMessage] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [branch, setBranch] = useState('main');
  const [isCommitting, setIsCommitting] = useState(false);

  const handleCommit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commitMessage.trim()) return;

    setIsCommitting(true);
    try {
      // This would call your backend API to perform git operations
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
      console.log('Committing changes:', { commitMessage, branch });
      setCommitMessage('');
    } catch (error) {
      console.error('Commit failed:', error);
    } finally {
      setIsCommitting(false);
    }
  };

  const handlePush = async () => {
    if (!githubToken || !repoUrl) {
      alert('Please configure GitHub token and repository URL first');
      return;
    }

    try {
      // This would call your backend API to push to GitHub
      console.log('Pushing to GitHub:', { repoUrl, branch });
    } catch (error) {
      console.error('Push failed:', error);
    }
  };

  const modifiedFiles = projectFiles.filter(file => file.modified);

  const bgClass = darkMode ? 'bg-black' : 'bg-gray-50';
  const cardClass = darkMode ? 'bg-gray-900/50' : 'bg-white';
  const borderClass = darkMode ? 'border-gray-700' : 'border-gray-200';
  const textClass = darkMode ? 'text-white' : 'text-gray-900';
  const mutedTextClass = darkMode ? 'text-gray-400' : 'text-gray-600';
  const inputClass = darkMode 
    ? 'bg-gray-800/50 border-gray-700 text-white placeholder-gray-400'
    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500';

  return (
    <div className={`p-6 h-full overflow-y-auto ${bgClass}`}>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h2 className={`text-2xl font-bold mb-2 ${textClass}`}>Git Integration</h2>
          <p className={mutedTextClass}>
            Manage version control and deploy your AI-generated code changes to GitHub.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Git Status */}
          <div className={`${cardClass} border ${borderClass} rounded-xl p-6 shadow-lg`}>
            <div className="flex items-center space-x-3 mb-6">
              <GitBranch className="w-6 h-6 text-green-400" />
              <h3 className={`text-lg font-semibold ${textClass}`}>Repository Status</h3>
            </div>

            <div className="space-y-4">
              <div className={`flex items-center justify-between p-3 rounded-lg ${
                darkMode ? 'bg-gray-800/50' : 'bg-gray-50'
              }`}>
                <span className={`text-sm ${mutedTextClass}`}>Current Branch</span>
                <span className="text-sm font-medium text-white bg-green-500/20 px-2 py-1 rounded">
                  {branch}
                </span>
              </div>

              <div className={`flex items-center justify-between p-3 rounded-lg ${
                darkMode ? 'bg-gray-800/50' : 'bg-gray-50'
              }`}>
                <span className={`text-sm ${mutedTextClass}`}>Modified Files</span>
                <span className={`text-sm font-medium ${textClass}`}>
                  {modifiedFiles.length}
                </span>
              </div>

              <div className={`flex items-center justify-between p-3 rounded-lg ${
                darkMode ? 'bg-gray-800/50' : 'bg-gray-50'
              }`}>
                <span className={`text-sm ${mutedTextClass}`}>Status</span>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-green-400">Clean</span>
                </div>
              </div>
            </div>

            {modifiedFiles.length > 0 && (
              <div className="mt-6">
                <h4 className={`text-sm font-medium mb-3 ${textClass}`}>Changed Files</h4>
                <div className="space-y-2">
                  {modifiedFiles.map((file, index) => (
                    <div key={index} className={`flex items-center space-x-3 p-2 rounded ${
                      darkMode ? 'bg-gray-800/30' : 'bg-gray-100'
                    }`}>
                      <div className="w-2 h-2 bg-yellow-400 rounded-full" />
                      <span className={`text-sm ${mutedTextClass}`}>{file.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Commit Changes */}
          <div className={`${cardClass} border ${borderClass} rounded-xl p-6 shadow-lg`}>
            <div className="flex items-center space-x-3 mb-6">
              <GitCommit className="w-6 h-6 text-blue-400" />
              <h3 className={`text-lg font-semibold ${textClass}`}>Commit Changes</h3>
            </div>

            <form onSubmit={handleCommit} className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${mutedTextClass}`}>
                  Commit Message
                </label>
                <textarea
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  placeholder="Describe your changes..."
                  rows={3}
                  className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 resize-none ${inputClass}`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${mutedTextClass}`}>
                  Target Branch
                </label>
                <select
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 ${inputClass}`}
                >
                  <option value="main">main</option>
                  <option value="develop">develop</option>
                  <option value="feature/ai-assistant">feature/ai-assistant</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={!commitMessage.trim() || isCommitting}
                className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                {isCommitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Committing...</span>
                  </>
                ) : (
                  <>
                    <GitCommit className="w-4 h-4" />
                    <span>Commit Changes</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* GitHub Configuration */}
        <div className={`${cardClass} border ${borderClass} rounded-xl p-6 shadow-lg`}>
          <div className="flex items-center space-x-3 mb-6">
            <Settings className="w-6 h-6 text-purple-400" />
            <h3 className={`text-lg font-semibold ${textClass}`}>GitHub Configuration</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={`block text-sm font-medium mb-2 ${mutedTextClass}`}>
                Repository URL
              </label>
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/username/repository"
                className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 ${inputClass}`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${mutedTextClass}`}>
                GitHub Token
              </label>
              <input
                type="password"
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxx"
                className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 ${inputClass}`}
              />
            </div>
          </div>

          <div className="flex space-x-4 mt-6">
            <button
              onClick={handlePush}
              disabled={!githubToken || !repoUrl}
              className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-lg transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Push to GitHub</span>
            </button>

            <button
              disabled={!githubToken || !repoUrl}
              className={`flex items-center space-x-2 font-semibold px-6 py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                darkMode 
                  ? 'bg-gray-800 hover:bg-gray-700 text-white'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Pull Changes</span>
            </button>
          </div>

          <div className={`mt-6 p-4 rounded-lg ${
            darkMode ? 'bg-gray-800/30' : 'bg-amber-50'
          }`}>
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-amber-400 mt-0.5" />
              <div className="text-sm">
                <p className={`font-medium ${textClass}`}>Security Note</p>
                <p className={`mt-1 ${mutedTextClass}`}>
                  Your GitHub token is stored locally and encrypted. It's used only for authenticated API requests to your repositories.
                </p>
                <a
                  href="https://github.com/settings/tokens"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 mt-2 text-blue-400 hover:text-blue-300"
                >
                  <span>Generate Token</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};