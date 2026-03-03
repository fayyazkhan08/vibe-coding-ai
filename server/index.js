import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';
import archiver from 'archiver';
import { spawn } from 'child_process';
import { AIAgent } from './services/AIAgent.js';
import { ProjectService } from './services/ProjectService.js';
import { GitService } from './services/GitService.js';
import { ChatService } from './services/ChatService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const port = process.env.PORT || 3001;

// Store running processes
let devServerProcess = null;
let devServerPort = 5173;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(join(__dirname, '../dist')));

// File upload configuration
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// Services
const aiAgent = new AIAgent();
const projectService = new ProjectService();
const gitService = new GitService();
const chatService = new ChatService();

// Helper function to check if port is available
const isPortAvailable = (port) => {
  return new Promise((resolve) => {
    const server = require('net').createServer();
    server.listen(port, () => {
      server.once('close', () => resolve(true));
      server.close();
    });
    server.on('error', () => resolve(false));
  });
};

// Helper function to find available port
const findAvailablePort = async (startPort = 5173) => {
  let port = startPort;
  while (port < startPort + 100) {
    if (await isPortAvailable(port)) {
      return port;
    }
    port++;
  }
  throw new Error('No available ports found');
};

// API Routes

// Chat endpoints
app.get('/api/chat/history', async (req, res) => {
  try {
    const history = await chatService.getChatHistory();
    res.json(history);
  } catch (error) {
    console.error('Failed to get chat history:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/chat/save', async (req, res) => {
  try {
    const { message, response, projectId } = req.body;
    const result = await chatService.saveChatMessage(message, response, projectId);
    res.json(result);
  } catch (error) {
    console.error('Failed to save chat message:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/chat/clear', async (req, res) => {
  try {
    await chatService.clearChatHistory();
    res.json({ success: true, message: 'Chat history cleared' });
  } catch (error) {
    console.error('Failed to clear chat history:', error);
    res.status(500).json({ error: error.message });
  }
});

// Agent endpoints
app.post('/api/agent/task', upload.array('files[]'), async (req, res) => {
  try {
    const { prompt, projectContext, apiKey } = req.body;
    const files = req.files || [];

    console.log('🤖 Processing task with Groq:', prompt);
    console.log('📁 Files uploaded:', files.length);
    console.log('🔑 API Key provided:', !!apiKey);

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: 'Groq API key is required'
      });
    }

    const result = await aiAgent.processTask({
      prompt,
      files: files.map(file => ({
        originalName: file.originalname,
        path: file.path,
        mimetype: file.mimetype
      })),
      projectContext: projectContext ? JSON.parse(projectContext) : [],
      apiKey: apiKey
    });

    // Save chat message if successful
    if (result.success) {
      try {
        await chatService.saveChatMessage(prompt, result, result.projectId);
      } catch (chatError) {
        console.warn('Failed to save chat message:', chatError);
      }
    }

    // Clean up uploaded files
    for (const file of files) {
      try {
        await fs.unlink(file.path);
      } catch (error) {
        console.warn('Failed to clean up uploaded file:', file.path);
      }
    }

    console.log('✅ Task completed with Groq:', result.success);
    res.json(result);
  } catch (error) {
    console.error('❌ Task processing error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error',
      aiResponse: `Error: ${error.message}`
    });
  }
});

app.get('/api/agent/status/:taskId', async (req, res) => {
  try {
    const { taskId } = req.params;
    const status = await aiAgent.getTaskStatus(taskId);
    res.json(status);
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Project management endpoints
app.get('/api/project/files', async (req, res) => {
  try {
    const { projectId } = req.query;
    const files = await projectService.getProjectStructure(projectId);
    res.json(files);
  } catch (error) {
    console.error('Failed to get project files:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/projects', async (req, res) => {
  try {
    const projects = await projectService.getAllProjects();
    res.json(projects);
  } catch (error) {
    console.error('Failed to get projects:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/project/upload', upload.array('files[]'), async (req, res) => {
  try {
    const files = req.files || [];
    const { projectId } = req.body;
    const result = await projectService.processUploadedFiles(files, projectId);
    res.json(result);
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/project/file', async (req, res) => {
  try {
    const { path, projectId } = req.query;
    const content = await projectService.getFileContent(path, projectId);
    res.text(content);
  } catch (error) {
    console.error('Failed to get file content:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/project/file', async (req, res) => {
  try {
    const { path, content, projectId } = req.body;
    await projectService.saveFileContent(path, content, projectId);
    res.json({ success: true });
  } catch (error) {
    console.error('Failed to save file:', error);
    res.status(500).json({ error: error.message });
  }
});

// Download project as ZIP
app.get('/api/project/download', async (req, res) => {
  try {
    const { projectId } = req.query;
    const projectPath = projectService.getProjectPath(projectId);
    
    // Check if project exists
    try {
      await fs.access(projectPath);
    } catch {
      return res.status(404).json({ error: 'No project found to download' });
    }

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${projectId || 'project'}.zip"`);

    const archive = archiver('zip', {
      zlib: { level: 9 }
    });

    archive.on('error', (err) => {
      console.error('Archive error:', err);
      res.status(500).json({ error: 'Failed to create archive' });
    });

    archive.pipe(res);
    archive.directory(projectPath, false);
    await archive.finalize();

  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Project run/stop endpoints
app.post('/api/project/run', async (req, res) => {
  try {
    const { projectId } = req.body;
    const projectPath = projectService.getProjectPath(projectId);
    
    // Check if project exists
    try {
      await fs.access(projectPath);
    } catch {
      return res.status(404).json({ error: 'No project found to run. Please generate a project first.' });
    }

    // Check if package.json exists
    try {
      await fs.access(join(projectPath, 'package.json'));
    } catch {
      return res.status(404).json({ error: 'No package.json found. Please generate a complete project first.' });
    }

    // Stop existing process if running
    if (devServerProcess) {
      console.log('🛑 Stopping existing development server...');
      devServerProcess.kill('SIGTERM');
      devServerProcess = null;
      // Wait a moment for the process to fully terminate
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    // Find available port
    devServerPort = await findAvailablePort(5173);
    console.log(`🚀 Starting development server on port ${devServerPort}...`);

    // Install dependencies first
    console.log('📦 Installing dependencies...');
    const installProcess = spawn('npm', ['install'], {
      cwd: projectPath,
      stdio: 'pipe',
      shell: true
    });

    await new Promise((resolve, reject) => {
      let installOutput = '';
      let installError = '';

      installProcess.stdout.on('data', (data) => {
        installOutput += data.toString();
        console.log('Install output:', data.toString());
      });

      installProcess.stderr.on('data', (data) => {
        installError += data.toString();
        console.error('Install error:', data.toString());
      });

      installProcess.on('close', (code) => {
        if (code === 0) {
          console.log('✅ Dependencies installed successfully');
          resolve();
        } else {
          console.error('❌ Failed to install dependencies:', installError);
          reject(new Error(`Failed to install dependencies: ${installError}`));
        }
      });

      // Timeout after 60 seconds
      setTimeout(() => {
        installProcess.kill();
        reject(new Error('Installation timeout'));
      }, 60000);
    });

    // Start development server
    console.log('🚀 Starting Vite development server...');
    devServerProcess = spawn('npm', ['run', 'dev', '--', '--port', devServerPort.toString(), '--host'], {
      cwd: projectPath,
      stdio: 'pipe',
      shell: true,
      env: {
        ...process.env,
        PORT: devServerPort.toString(),
        VITE_PORT: devServerPort.toString()
      }
    });

    let serverStarted = false;
    let errorOutput = '';

    devServerProcess.stdout.on('data', (data) => {
      const output = data.toString();
      console.log('Dev server output:', output);
      
      if (output.includes('Local:') || output.includes(`localhost:${devServerPort}`) || output.includes('ready in')) {
        serverStarted = true;
      }
    });

    devServerProcess.stderr.on('data', (data) => {
      const error = data.toString();
      console.error('Dev server error:', error);
      errorOutput += error;
    });

    devServerProcess.on('error', (error) => {
      console.error('❌ Failed to start development server:', error);
    });

    devServerProcess.on('close', (code) => {
      console.log(`Development server exited with code ${code}`);
      devServerProcess = null;
    });

    // Wait for server to start with better detection
    let attempts = 0;
    const maxAttempts = 30; // 30 seconds timeout
    
    while (!serverStarted && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;
      
      // Check if server is responding
      try {
        const response = await fetch(`http://localhost:${devServerPort}`, {
          timeout: 2000
        });
        if (response.ok || response.status === 404) {
          serverStarted = true;
          break;
        }
      } catch (e) {
        // Server not ready yet
      }
    }

    if (!serverStarted) {
      if (devServerProcess) {
        devServerProcess.kill();
        devServerProcess = null;
      }
      throw new Error(`Development server failed to start within 30 seconds. Error: ${errorOutput}`);
    }

    const previewUrl = `http://localhost:${devServerPort}`;
    
    res.json({
      success: true,
      url: previewUrl,
      port: devServerPort,
      message: 'Development server started successfully'
    });

    console.log(`✅ Development server started successfully on ${previewUrl}`);

  } catch (error) {
    console.error('❌ Failed to start project:', error);
    res.status(500).json({ 
      error: error.message,
      details: 'Make sure you have generated a complete project with package.json and all necessary files.'
    });
  }
});

app.post('/api/project/stop', async (req, res) => {
  try {
    if (devServerProcess) {
      console.log('🛑 Stopping development server...');
      devServerProcess.kill('SIGTERM');
      devServerProcess = null;
      
      // Wait a moment for the process to fully terminate
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('✅ Development server stopped');
    }

    res.json({
      success: true,
      message: 'Development server stopped'
    });

  } catch (error) {
    console.error('❌ Failed to stop project:', error);
    res.status(500).json({ error: error.message });
  }
});

// Git integration endpoints
app.post('/api/git/clone', async (req, res) => {
  try {
    const { repoUrl, token, projectId } = req.body;
    const result = await gitService.cloneRepository(repoUrl, token, projectId);
    res.json(result);
  } catch (error) {
    console.error('Git clone error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/git/commit', async (req, res) => {
  try {
    const { message, branch, username, email, projectId } = req.body;
    const result = await gitService.commitChanges(message, branch, username, email, projectId);
    res.json(result);
  } catch (error) {
    console.error('Git commit error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/git/push', async (req, res) => {
  try {
    const { repoUrl, token, branch, username, email, projectId } = req.body;
    const result = await gitService.pushChanges(repoUrl, token, branch, username, email, projectId);
    res.json(result);
  } catch (error) {
    console.error('Git push error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/git/config', async (req, res) => {
  try {
    const { username, email, projectId } = req.body;
    const result = await gitService.configureGit(username, email, projectId);
    res.json(result);
  } catch (error) {
    console.error('Git config error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/git/status', async (req, res) => {
  try {
    const { projectId } = req.query;
    const result = await gitService.getStatus(projectId);
    res.json(result);
  } catch (error) {
    console.error('Git status error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, '../dist/index.html'));
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Cleanup on exit
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...');
  if (devServerProcess) {
    console.log('🛑 Stopping development server...');
    devServerProcess.kill('SIGTERM');
  }
  process.exit();
});

process.on('SIGTERM', () => {
  console.log('🛑 Received SIGTERM, shutting down gracefully...');
  if (devServerProcess) {
    devServerProcess.kill('SIGTERM');
  }
  process.exit();
});

app.listen(port, () => {
  console.log(`🚀 Fayyaz 2.0 server running on port ${port}`);
  console.log(`📊 Dashboard: http://localhost:${port}`);
  console.log(`⚡ AI Agent ready with Groq + CodeLlama!`);
  console.log(`📁 Project workspace: ${join(__dirname, '../project-workspace')}`);
  console.log(`🔗 Git integration enabled`);
  console.log(`🖥️  Preview server ready`);
  console.log(`💬 Chat storage enabled`);
});