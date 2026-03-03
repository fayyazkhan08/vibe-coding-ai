import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import unzipper from 'unzipper';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class ProjectService {
  constructor() {
    this.workspaceRoot = path.join(__dirname, '../../project-workspace');
    this.ensureWorkspaceDirectory();
  }

  async ensureWorkspaceDirectory() {
    try {
      await fs.access(this.workspaceRoot);
    } catch {
      await fs.mkdir(this.workspaceRoot, { recursive: true });
    }
  }

  getProjectPath(projectId = 'default') {
    return path.join(this.workspaceRoot, projectId);
  }

  async getAllProjects() {
    try {
      const entries = await fs.readdir(this.workspaceRoot, { withFileTypes: true });
      const projects = [];

      for (const entry of entries) {
        if (entry.isDirectory()) {
          const projectPath = path.join(this.workspaceRoot, entry.name);
          const stats = await fs.stat(projectPath);
          
          // Check if it has a package.json to confirm it's a valid project
          try {
            await fs.access(path.join(projectPath, 'package.json'));
            projects.push({
              id: entry.name,
              name: this.getProjectDisplayName(entry.name),
              createdAt: stats.birthtime,
              modifiedAt: stats.mtime,
              path: projectPath
            });
          } catch {
            // Skip directories without package.json
          }
        }
      }

      return projects.sort((a, b) => new Date(b.modifiedAt) - new Date(a.modifiedAt));
    } catch (error) {
      console.error('Failed to get all projects:', error);
      return [];
    }
  }

  getProjectDisplayName(projectId) {
    // Convert project ID back to a readable name
    return projectId
      .split('-')
      .slice(0, -1) // Remove timestamp
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ') || 'Untitled Project';
  }

  async getProjectStructure(projectId = 'default') {
    try {
      const projectPath = this.getProjectPath(projectId);
      const structure = await this.readDirectoryStructure(projectPath);
      return structure;
    } catch (error) {
      console.error('Failed to read project structure:', error);
      return this.getMockProjectStructure();
    }
  }

  async readDirectoryStructure(dirPath, relativePath = '') {
    const items = [];
    
    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        // Skip node_modules and other build directories
        if (['node_modules', 'dist', '.git', '.vscode'].includes(entry.name)) {
          continue;
        }

        const fullPath = path.join(dirPath, entry.name);
        const relativeEntryPath = path.join(relativePath, entry.name);
        
        if (entry.isDirectory()) {
          const children = await this.readDirectoryStructure(fullPath, relativeEntryPath);
          items.push({
            name: entry.name,
            path: relativeEntryPath,
            type: 'directory',
            children
          });
        } else {
          const stats = await fs.stat(fullPath);
          items.push({
            name: entry.name,
            path: relativeEntryPath,
            type: 'file',
            size: stats.size,
            modified: stats.mtime > new Date(Date.now() - 24 * 60 * 60 * 1000) // Modified in last 24h
          });
        }
      }
    } catch (error) {
      console.error(`Failed to read directory ${dirPath}:`, error);
    }
    
    return items;
  }

  async processUploadedFiles(files, projectId = 'default') {
    const results = [];
    const projectPath = this.getProjectPath(projectId);
    
    // Ensure project directory exists
    await fs.mkdir(projectPath, { recursive: true });
    
    for (const file of files) {
      try {
        const targetPath = path.join(projectPath, file.originalname);
        
        // Handle zip files
        if (file.mimetype === 'application/zip' || file.originalname.endsWith('.zip')) {
          await this.extractZipFile(file.path, projectPath);
          results.push({
            name: file.originalname,
            status: 'extracted',
            type: 'archive'
          });
        } else {
          // Copy regular files
          await fs.copyFile(file.path, targetPath);
          results.push({
            name: file.originalname,
            status: 'uploaded',
            type: 'file',
            path: targetPath
          });
        }
        
        // Clean up uploaded file
        await fs.unlink(file.path);
      } catch (error) {
        console.error(`Failed to process file ${file.originalname}:`, error);
        results.push({
          name: file.originalname,
          status: 'failed',
          error: error.message
        });
      }
    }
    
    return { results };
  }

  async extractZipFile(zipPath, targetDir) {
    return new Promise((resolve, reject) => {
      fs.createReadStream(zipPath)
        .pipe(unzipper.Extract({ path: targetDir }))
        .on('error', reject)
        .on('close', resolve);
    });
  }

  async getFileContent(filePath, projectId = 'default') {
    try {
      const projectPath = this.getProjectPath(projectId);
      const fullPath = path.join(projectPath, filePath);
      const content = await fs.readFile(fullPath, 'utf-8');
      return content;
    } catch (error) {
      console.error(`Failed to read file ${filePath}:`, error);
      return this.getMockFileContent(filePath);
    }
  }

  async saveFileContent(filePath, content, projectId = 'default') {
    try {
      const projectPath = this.getProjectPath(projectId);
      const fullPath = path.join(projectPath, filePath);
      const dir = path.dirname(fullPath);
      
      // Ensure directory exists
      await fs.mkdir(dir, { recursive: true });
      
      // Write file
      await fs.writeFile(fullPath, content, 'utf-8');
      
      console.log(`File saved: ${filePath} in project ${projectId}`);
    } catch (error) {
      console.error(`Failed to save file ${filePath}:`, error);
      throw error;
    }
  }

  async createFile(filePath, content, projectId = 'default') {
    return this.saveFileContent(filePath, content, projectId);
  }

  async deleteFile(filePath, projectId = 'default') {
    try {
      const projectPath = this.getProjectPath(projectId);
      const fullPath = path.join(projectPath, filePath);
      await fs.unlink(fullPath);
      console.log(`File deleted: ${filePath} from project ${projectId}`);
    } catch (error) {
      console.error(`Failed to delete file ${filePath}:`, error);
      throw error;
    }
  }

  async createDirectory(dirPath, projectId = 'default') {
    try {
      const projectPath = this.getProjectPath(projectId);
      const fullPath = path.join(projectPath, dirPath);
      await fs.mkdir(fullPath, { recursive: true });
      console.log(`Directory created: ${dirPath} in project ${projectId}`);
    } catch (error) {
      console.error(`Failed to create directory ${dirPath}:`, error);
      throw error;
    }
  }

  getMockProjectStructure() {
    return [
      {
        name: 'src',
        path: 'src',
        type: 'directory',
        children: [
          {
            name: 'components',
            path: 'src/components',
            type: 'directory',
            children: [
              { name: 'App.tsx', path: 'src/components/App.tsx', type: 'file', size: 2048 },
              { name: 'Header.tsx', path: 'src/components/Header.tsx', type: 'file', size: 1024 },
              { name: 'TodoApp.tsx', path: 'src/components/TodoApp.tsx', type: 'file', size: 3072, modified: true }
            ]
          },
          {
            name: 'services',
            path: 'src/services',
            type: 'directory',
            children: [
              { name: 'ApiService.ts', path: 'src/services/ApiService.ts', type: 'file', size: 1536 },
              { name: 'AuthService.ts', path: 'src/services/AuthService.ts', type: 'file', size: 2048, modified: true }
            ]
          },
          { name: 'index.tsx', path: 'src/index.tsx', type: 'file', size: 512 },
          { name: 'App.css', path: 'src/App.css', type: 'file', size: 1024 }
        ]
      },
      {
        name: 'public',
        path: 'public',
        type: 'directory',
        children: [
          { name: 'index.html', path: 'public/index.html', type: 'file', size: 2048 },
          { name: 'favicon.ico', path: 'public/favicon.ico', type: 'file', size: 256 }
        ]
      },
      { name: 'package.json', path: 'package.json', type: 'file', size: 1024 },
      { name: 'README.md', path: 'README.md', type: 'file', size: 512, modified: true }
    ];
  }

  getMockFileContent(filePath) {
    const mockContents = {
      'src/components/App.tsx': `import React from 'react';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Fayyaz 2.0 Generated App</h1>
        <p>This content was generated by your AI coding assistant!</p>
      </header>
    </div>
  );
}

export default App;`,
      'package.json': `{
  "name": "fayyaz-generated-project",
  "version": "1.0.0",
  "description": "Project generated by Fayyaz 2.0 AI Assistant",
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^4.9.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test"
  }
}`,
      'README.md': `# AI Generated Project

This project was created by Fayyaz 2.0, your intelligent coding assistant.

## Features

- Modern React with TypeScript
- AI-generated components and logic
- Production-ready code structure
- Best practices implementation

## Getting Started

\`\`\`bash
npm install
npm start
\`\`\`

Generated with ❤️ by Fayyaz 2.0 🤖`
    };

    return mockContents[filePath] || `// File: ${filePath}\n// Generated by Fayyaz 2.0\n\n// Content would be here...`;
  }
}