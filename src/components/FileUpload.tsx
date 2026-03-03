import React, { useState, useCallback } from 'react';
import { Upload, FileText, Folder, Github, Link, X } from 'lucide-react';

interface FileUploadProps {
  onFileUpload: (files: FileList) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [repoUrl, setRepoUrl] = useState('');
  const [uploadMethod, setUploadMethod] = useState<'files' | 'repo'>('files');

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      setUploadedFiles(files);
      onFileUpload(e.dataTransfer.files);
    }
  }, [onFileUpload]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const files = Array.from(e.target.files);
      setUploadedFiles(files);
      onFileUpload(e.target.files);
    }
  };

  const handleRepoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl.trim()) return;

    try {
      // This would connect to your backend to clone the repository
      console.log('Cloning repository:', repoUrl);
    } catch (error) {
      console.error('Failed to clone repository:', error);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="p-6 h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-2">Upload Project Files</h2>
          <p className="text-slate-400">
            Upload your project files or connect a GitHub repository to get started with AI assistance.
          </p>
        </div>

        <div className="flex space-x-1 mb-6 bg-slate-800/50 rounded-lg p-1">
          <button
            onClick={() => setUploadMethod('files')}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-colors ${
              uploadMethod === 'files'
                ? 'bg-blue-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload Files</span>
          </button>
          <button
            onClick={() => setUploadMethod('repo')}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md transition-colors ${
              uploadMethod === 'repo'
                ? 'bg-blue-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Github className="w-4 h-4" />
            <span>GitHub Repo</span>
          </button>
        </div>

        {uploadMethod === 'files' && (
          <div className="space-y-6">
            <div
              className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                dragActive
                  ? 'border-blue-400 bg-blue-500/10'
                  : 'border-slate-600 hover:border-slate-500'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                multiple
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              
              <div className="space-y-4">
                <div className="mx-auto w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center">
                  <Upload className="w-8 h-8 text-slate-400" />
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Drop files here or click to browse
                  </h3>
                  <p className="text-slate-400">
                    Upload your project files, zip archives, or individual source files
                  </p>
                </div>
                
                <div className="flex items-center justify-center space-x-8 text-sm text-slate-500">
                  <div className="flex items-center space-x-1">
                    <FileText className="w-4 h-4" />
                    <span>Source files</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Folder className="w-4 h-4" />
                    <span>Zip archives</span>
                  </div>
                </div>
              </div>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="bg-slate-800/50 rounded-xl p-6">
                <h4 className="font-semibold text-white mb-4">Uploaded Files</h4>
                <div className="space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-5 h-5 text-slate-400" />
                        <div>
                          <p className="text-sm font-medium text-white">{file.name}</p>
                          <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFile(index)}
                        className="p-1 hover:bg-slate-600 rounded transition-colors"
                      >
                        <X className="w-4 h-4 text-slate-400" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {uploadMethod === 'repo' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 rounded-xl p-8">
              <div className="text-center mb-8">
                <div className="mx-auto w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mb-4">
                  <Github className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Connect GitHub Repository
                </h3>
                <p className="text-slate-400">
                  Enter a GitHub repository URL to clone and analyze your project
                </p>
              </div>

              <form onSubmit={handleRepoSubmit} className="space-y-4">
                <div className="relative">
                  <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/username/repository"
                    className="w-full bg-slate-700/50 border border-slate-600 rounded-xl pl-12 pr-4 py-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={!repoUrl.trim()}
                  className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl transition-colors"
                >
                  Clone Repository
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="bg-slate-800/30 rounded-lg p-4">
                <h5 className="font-medium text-white mb-2">Supported Repositories</h5>
                <ul className="text-slate-400 space-y-1">
                  <li>• Public GitHub repositories</li>
                  <li>• Private repos (with token)</li>
                  <li>• Organization repositories</li>
                </ul>
              </div>
              <div className="bg-slate-800/30 rounded-lg p-4">
                <h5 className="font-medium text-white mb-2">What happens next?</h5>
                <ul className="text-slate-400 space-y-1">
                  <li>• Repository is cloned locally</li>
                  <li>• Files are indexed for AI analysis</li>
                  <li>• Ready for coding assistance</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};