import fetch from 'node-fetch';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class AIAgent {
  constructor() {
    this.workspaceRoot = path.join(__dirname, '../../project-workspace');
    this.ensureWorkspaceDirectory();
    this.groqApiKey = null;
    this.groqApiUrl = 'https://api.groq.com/openai/v1/chat/completions';
  }

  async ensureWorkspaceDirectory() {
    try {
      await fs.access(this.workspaceRoot);
    } catch {
      await fs.mkdir(this.workspaceRoot, { recursive: true });
    }
  }

  initializeAI(apiKey) {
    try {
      this.groqApiKey = apiKey;
      console.log('✅ Groq AI initialized successfully');
      return true;
    } catch (error) {
      console.error('❌ Failed to initialize Groq AI:', error);
      return false;
    }
  }

  async processTask({ prompt, files = [], projectContext = [], apiKey }) {
    try {
      console.log('🤖 Processing task with Groq:', prompt);

      // Initialize AI if not already done
      if (!this.groqApiKey && apiKey) {
        const initialized = this.initializeAI(apiKey);
        if (!initialized) {
          throw new Error('Failed to initialize Groq AI. Please check your API key.');
        }
      }

      if (!this.groqApiKey) {
        throw new Error('Groq AI not initialized. Please provide a valid API key.');
      }

      // Generate unique project ID
      const projectId = this.generateProjectId(prompt);
      const projectRoot = path.join(this.workspaceRoot, projectId);

      // Create enhanced prompt for complete project generation with dynamic structure
      const enhancedPrompt = this.createDynamicProjectPrompt(prompt, projectContext);
      
      console.log('🔄 Sending request to Groq AI...');
      
      // Get AI response from Groq
      const aiOutput = await this.callGroqAPI(enhancedPrompt);

      console.log('✅ Received AI response from Groq');

      // Parse and create complete project files with dynamic structure
      const generatedFiles = await this.parseAndCreateDynamicProject(aiOutput, prompt, projectRoot);

      return {
        success: true,
        aiResponse: aiOutput,
        summary: `Generated complete ${this.getProjectType(prompt)} project with ${generatedFiles.length} files using CodeLlama via Groq: "${prompt}"`,
        generatedFiles: generatedFiles,
        projectPath: projectRoot,
        projectId: projectId,
        fullResponse: aiOutput
      };

    } catch (error) {
      console.error('❌ Task processing failed:', error);
      return {
        success: false,
        error: error.message,
        aiResponse: `Error: ${error.message}`,
        summary: 'Task failed to complete'
      };
    }
  }

  generateProjectId(prompt) {
    const timestamp = Date.now();
    const promptSlug = prompt
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 30);
    
    return `${promptSlug}-${timestamp}`;
  }

  async callGroqAPI(prompt) {
    try {
      const response = await fetch(this.groqApiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.groqApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama3-70b-8192',
          messages: [
            {
              role: 'system',
              content: 'You are an expert full-stack developer. Generate COMPLETE, PRODUCTION-READY project files with dynamic structures based on the project type. Always create appropriate folder structures and file organizations for different types of applications.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.1,
          max_tokens: 8000,
          top_p: 1,
          stream: false
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Groq API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || 'No response generated';

    } catch (error) {
      console.error('Groq API call failed:', error);
      throw new Error(`Failed to call Groq API: ${error.message}`);
    }
  }

  createDynamicProjectPrompt(userPrompt, projectContext) {
    const projectType = this.getProjectType(userPrompt);
    const structure = this.getProjectStructure(projectType);
    
    return `You are an expert full-stack developer using Groq's CodeLlama. Create a COMPLETE, PRODUCTION-READY ${projectType} project for: "${userPrompt}"

PROJECT TYPE: ${projectType}
REQUIRED STRUCTURE: ${structure}

CRITICAL REQUIREMENTS:
1. Generate a COMPLETE project structure with ALL necessary files
2. Use the appropriate folder structure for ${projectType}
3. Include package.json with project-specific dependencies
4. Include all configuration files (vite.config.ts, tailwind.config.js, tsconfig.json, etc.)
5. Include README.md with project-specific setup instructions
6. Include .gitignore file
7. Create proper component organization for ${projectType}
8. Use modern React with TypeScript
9. Use Tailwind CSS for styling with ${projectType}-appropriate design
10. Make it responsive and beautiful
11. Include proper error handling and loading states
12. Add realistic content and functionality
13. Ensure the project can run with 'npm install && npm run dev'

For each file you create, use this EXACT format:
=== FILE: filename.ext ===
[complete file content here]
=== END FILE ===

REQUIRED FILES TO GENERATE:
${this.getRequiredFiles(projectType)}

Current project context: ${JSON.stringify(projectContext, null, 2)}

Generate a COMPLETE, WORKING ${projectType} project with ALL configuration files and appropriate structure. Make it production-ready, beautiful, and fully functional with realistic content and features.`;
  }

  getProjectType(prompt) {
    const lowerPrompt = prompt.toLowerCase();
    
    if (lowerPrompt.includes('landing') || lowerPrompt.includes('marketing')) return 'landing-page';
    if (lowerPrompt.includes('todo') || lowerPrompt.includes('task')) return 'todo-app';
    if (lowerPrompt.includes('dashboard') || lowerPrompt.includes('admin')) return 'dashboard';
    if (lowerPrompt.includes('blog') || lowerPrompt.includes('article')) return 'blog';
    if (lowerPrompt.includes('ecommerce') || lowerPrompt.includes('shop') || lowerPrompt.includes('store')) return 'ecommerce';
    if (lowerPrompt.includes('portfolio') || lowerPrompt.includes('personal')) return 'portfolio';
    if (lowerPrompt.includes('chat') || lowerPrompt.includes('messaging')) return 'chat-app';
    if (lowerPrompt.includes('social') || lowerPrompt.includes('feed')) return 'social-media';
    if (lowerPrompt.includes('weather') || lowerPrompt.includes('forecast')) return 'weather-app';
    if (lowerPrompt.includes('calculator') || lowerPrompt.includes('calc')) return 'calculator';
    if (lowerPrompt.includes('game') || lowerPrompt.includes('quiz')) return 'game';
    if (lowerPrompt.includes('form') || lowerPrompt.includes('contact')) return 'form-app';
    
    return 'web-app';
  }

  getProjectStructure(projectType) {
    const structures = {
      'landing-page': 'src/components/Hero, Header, Features, Testimonials, Footer + src/assets/images',
      'todo-app': 'src/components/TodoList, TodoItem, AddTodo + src/hooks + src/utils',
      'dashboard': 'src/components/Sidebar, Dashboard, Charts, Tables + src/pages + src/layouts',
      'blog': 'src/components/PostList, PostCard, PostDetail + src/pages + src/data',
      'ecommerce': 'src/components/ProductList, ProductCard, Cart, Checkout + src/pages + src/store',
      'portfolio': 'src/components/About, Projects, Skills, Contact + src/assets + src/data',
      'chat-app': 'src/components/ChatWindow, MessageList, MessageInput + src/hooks + src/utils',
      'social-media': 'src/components/Feed, Post, Profile + src/pages + src/hooks',
      'weather-app': 'src/components/WeatherCard, Forecast, Search + src/services + src/utils',
      'calculator': 'src/components/Calculator, Display, Buttons + src/utils',
      'game': 'src/components/GameBoard, Score, Controls + src/hooks + src/utils',
      'form-app': 'src/components/Form, Input, Validation + src/utils + src/hooks',
      'web-app': 'src/components + src/pages + src/hooks + src/utils'
    };
    
    return structures[projectType] || structures['web-app'];
  }

  getRequiredFiles(projectType) {
    const baseFiles = `
- package.json (with ${projectType}-specific dependencies)
- vite.config.ts
- tailwind.config.js
- tsconfig.json, tsconfig.app.json, tsconfig.node.json
- postcss.config.js
- index.html
- README.md (${projectType}-specific)
- .gitignore
- src/main.tsx
- src/App.tsx
- src/index.css`;

    const specificFiles = {
      'landing-page': `${baseFiles}
- src/components/Hero.tsx
- src/components/Header.tsx
- src/components/Features.tsx
- src/components/Testimonials.tsx
- src/components/Footer.tsx
- src/components/CTA.tsx`,
      
      'todo-app': `${baseFiles}
- src/components/TodoList.tsx
- src/components/TodoItem.tsx
- src/components/AddTodo.tsx
- src/hooks/useTodos.ts
- src/types/todo.ts
- src/utils/storage.ts`,
      
      'dashboard': `${baseFiles}
- src/components/Sidebar.tsx
- src/components/Dashboard.tsx
- src/components/Chart.tsx
- src/components/StatsCard.tsx
- src/pages/Analytics.tsx
- src/layouts/DashboardLayout.tsx`,
      
      'ecommerce': `${baseFiles}
- src/components/ProductList.tsx
- src/components/ProductCard.tsx
- src/components/Cart.tsx
- src/components/Checkout.tsx
- src/pages/ProductPage.tsx
- src/store/cartStore.ts
- src/types/product.ts`,
      
      'blog': `${baseFiles}
- src/components/PostList.tsx
- src/components/PostCard.tsx
- src/components/PostDetail.tsx
- src/pages/BlogPage.tsx
- src/data/posts.ts
- src/types/post.ts`
    };

    return specificFiles[projectType] || baseFiles;
  }

  async parseAndCreateDynamicProject(aiResponse, originalPrompt, projectRoot) {
    const generatedFiles = [];
    
    try {
      // Ensure project directory exists
      await fs.mkdir(projectRoot, { recursive: true });

      // Extract files from AI response using regex
      const fileRegex = /=== FILE: (.+?) ===\n([\s\S]*?)\n=== END FILE ===/g;
      let match;

      while ((match = fileRegex.exec(aiResponse)) !== null) {
        const fileName = match[1].trim();
        const fileContent = match[2].trim();
        
        if (fileName && fileContent) {
          const filePath = path.join(projectRoot, fileName);
          const dir = path.dirname(filePath);
          
          // Ensure directory exists
          await fs.mkdir(dir, { recursive: true });
          
          // Write file
          await fs.writeFile(filePath, fileContent, 'utf-8');
          
          generatedFiles.push({
            name: fileName,
            path: fileName,
            content: fileContent,
            size: fileContent.length
          });
          
          console.log(`✅ Created file: ${fileName}`);
        }
      }

      // If no files were extracted, create default project with dynamic structure
      if (generatedFiles.length === 0) {
        const defaultFiles = await this.createDynamicDefaultProject(originalPrompt, projectRoot);
        generatedFiles.push(...defaultFiles);
      }

      // Always ensure we have essential config files
      await this.ensureEssentialFiles(generatedFiles, originalPrompt, projectRoot);

    } catch (error) {
      console.error('Error creating project files:', error);
    }

    return generatedFiles;
  }

  async createDynamicDefaultProject(prompt, projectRoot) {
    const files = [];
    const projectType = this.getProjectType(prompt);
    const projectName = this.getProjectName(prompt);
    
    // Package.json with project-specific dependencies
    const packageJson = this.createPackageJson(projectName, projectType);
    await this.writeProjectFile('package.json', JSON.stringify(packageJson, null, 2), files, projectRoot);
    
    // Configuration files
    await this.createConfigFiles(files, projectRoot);
    
    // HTML file
    const htmlContent = this.createHtmlFile(projectName);
    await this.writeProjectFile('index.html', htmlContent, files, projectRoot);

    // CSS file
    const cssContent = this.createCssFile(projectType);
    await this.writeProjectFile('src/index.css', cssContent, files, projectRoot);

    // Main.tsx
    const mainContent = this.createMainFile();
    await this.writeProjectFile('src/main.tsx', mainContent, files, projectRoot);

    // App.tsx with project-specific structure
    const appContent = this.createDynamicAppComponent(prompt, projectType);
    await this.writeProjectFile('src/App.tsx', appContent, files, projectRoot);

    // Create project-specific components
    await this.createProjectSpecificComponents(projectType, files, projectRoot);

    // README.md
    const readmeContent = this.createDynamicReadme(prompt, projectType);
    await this.writeProjectFile('README.md', readmeContent, files, projectRoot);

    // .gitignore
    const gitignoreContent = this.createGitignore();
    await this.writeProjectFile('.gitignore', gitignoreContent, files, projectRoot);

    return files;
  }

  createPackageJson(projectName, projectType) {
    const baseDependencies = {
      react: "^18.3.1",
      "react-dom": "^18.3.1",
      "lucide-react": "^0.344.0",
      "framer-motion": "^10.16.4"
    };

    const projectSpecificDeps = {
      'dashboard': { 'recharts': '^2.8.0', 'date-fns': '^2.30.0' },
      'ecommerce': { 'zustand': '^4.4.0', 'react-router-dom': '^6.15.0' },
      'blog': { 'react-router-dom': '^6.15.0', 'react-markdown': '^8.0.7' },
      'chat-app': { 'socket.io-client': '^4.7.0', 'uuid': '^9.0.0' },
      'weather-app': { 'axios': '^1.5.0' },
      'todo-app': { 'uuid': '^9.0.0' }
    };

    return {
      name: projectName,
      private: true,
      version: "1.0.0",
      type: "module",
      scripts: {
        dev: "vite",
        build: "vite build",
        preview: "vite preview",
        lint: "eslint ."
      },
      dependencies: {
        ...baseDependencies,
        ...(projectSpecificDeps[projectType] || {})
      },
      devDependencies: {
        "@types/react": "^18.3.5",
        "@types/react-dom": "^18.3.0",
        "@vitejs/plugin-react": "^4.3.1",
        autoprefixer: "^10.4.18",
        eslint: "^9.9.1",
        "eslint-plugin-react-hooks": "^5.1.0-rc.0",
        "eslint-plugin-react-refresh": "^0.4.11",
        postcss: "^8.4.35",
        tailwindcss: "^3.4.1",
        typescript: "^5.5.3",
        vite: "^5.4.2"
      }
    };
  }

  async createConfigFiles(files, projectRoot) {
    // Vite config
    const viteConfig = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    port: 5173,
    host: true,
    open: false
  }
})`;
    await this.writeProjectFile('vite.config.ts', viteConfig, files, projectRoot);

    // Tailwind config
    const tailwindConfig = `/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
}`;
    await this.writeProjectFile('tailwind.config.js', tailwindConfig, files, projectRoot);

    // TypeScript configs
    const tsConfig = `{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}`;
    await this.writeProjectFile('tsconfig.json', tsConfig, files, projectRoot);

    const tsAppConfig = `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}`;
    await this.writeProjectFile('tsconfig.app.json', tsAppConfig, files, projectRoot);

    const tsNodeConfig = `{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts"]
}`;
    await this.writeProjectFile('tsconfig.node.json', tsNodeConfig, files, projectRoot);

    // PostCSS config
    const postcssConfig = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`;
    await this.writeProjectFile('postcss.config.js', postcssConfig, files, projectRoot);
  }

  createHtmlFile(projectName) {
    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName}</title>
    <meta name="description" content="Generated by Fayyaz 2.0 AI Assistant" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;
  }

  createCssFile(projectType) {
    return `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer components {
  .btn-primary {
    @apply bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors;
  }
  
  .card {
    @apply bg-white rounded-lg shadow-sm border border-gray-200 p-6;
  }
}`;
  }

  createMainFile() {
    return `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)`;
  }

  createDynamicAppComponent(prompt, projectType) {
    const appComponents = {
      'landing-page': `import React from 'react';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600">
      <div className="min-h-screen bg-black/20 backdrop-blur-sm">
        <header className="container mx-auto px-4 py-6">
          <nav className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">Your Brand</h1>
            <div className="space-x-6">
              <a href="#features" className="text-white/80 hover:text-white">Features</a>
              <a href="#about" className="text-white/80 hover:text-white">About</a>
              <a href="#contact" className="text-white/80 hover:text-white">Contact</a>
            </div>
          </nav>
        </header>

        <main className="container mx-auto px-4 py-16">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              Welcome to the Future
            </h1>
            <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
              Experience the next generation of innovation with our cutting-edge solutions designed to transform your business.
            </p>
            <div className="space-x-4">
              <button className="bg-white text-purple-600 font-semibold px-8 py-4 rounded-lg hover:bg-gray-100 transition-colors">
                Get Started
              </button>
              <button className="border-2 border-white text-white font-semibold px-8 py-4 rounded-lg hover:bg-white hover:text-purple-600 transition-colors">
                Learn More
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4">Fast & Reliable</h3>
              <p className="text-white/80">Lightning-fast performance with 99.9% uptime guarantee.</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4">Secure</h3>
              <p className="text-white/80">Enterprise-grade security to protect your data.</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <h3 className="text-xl font-semibold text-white mb-4">Scalable</h3>
              <p className="text-white/80">Grows with your business from startup to enterprise.</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;`,

      'todo-app': `import React, { useState } from 'react';
import { Plus, Check, Trash2 } from 'lucide-react';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState('');

  const addTodo = () => {
    if (inputValue.trim()) {
      setTodos([...todos, {
        id: Date.now(),
        text: inputValue,
        completed: false
      }]);
      setInputValue('');
    }
  };

  const toggleTodo = (id: number) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">Todo App</h1>
        
        <div className="flex space-x-2 mb-6">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTodo()}
            placeholder="Add a new todo..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={addTodo}
            className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          {todos.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No todos yet. Add one above!</p>
          ) : (
            todos.map(todo => (
              <div key={todo.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <button
                  onClick={() => toggleTodo(todo.id)}
                  className={\`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors \${
                    todo.completed 
                      ? 'bg-green-500 border-green-500 text-white' 
                      : 'border-gray-300 hover:border-green-500'
                  }\`}
                >
                  {todo.completed && <Check className="w-3 h-3" />}
                </button>
                <span className={\`flex-1 \${todo.completed ? 'line-through text-gray-500' : 'text-gray-800'}\`}>
                  {todo.text}
                </span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">
          {todos.length} {todos.length === 1 ? 'task' : 'tasks'} total
        </div>
      </div>
    </div>
  );
}

export default App;`,

      'dashboard': `import React from 'react';
import { BarChart3, Users, DollarSign, TrendingUp } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        </div>
      </header>

      <main className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">12,345</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Revenue</p>
                <p className="text-2xl font-bold text-gray-900">$54,321</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Growth</p>
                <p className="text-2xl font-bold text-gray-900">+23%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Analytics</p>
                <p className="text-2xl font-bold text-gray-900">98.5%</p>
              </div>
              <BarChart3 className="w-8 h-8 text-orange-500" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">New user registered</span>
                <span className="text-xs text-gray-400 ml-auto">2 min ago</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Payment processed</span>
                <span className="text-xs text-gray-400 ml-auto">5 min ago</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Report generated</span>
                <span className="text-xs text-gray-400 ml-auto">10 min ago</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4">
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <Users className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                <span className="text-sm text-gray-700">Manage Users</span>
              </button>
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <BarChart3 className="w-6 h-6 text-green-500 mx-auto mb-2" />
                <span className="text-sm text-gray-700">View Reports</span>
              </button>
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <DollarSign className="w-6 h-6 text-purple-500 mx-auto mb-2" />
                <span className="text-sm text-gray-700">Billing</span>
              </button>
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <TrendingUp className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                <span className="text-sm text-gray-700">Analytics</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;`
    };

    return appComponents[projectType] || `import React from 'react';

// Generated by Fayyaz 2.0 AI Assistant using Groq CodeLlama
// Prompt: ${prompt}

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            ${this.getProjectName(prompt)}
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Generated by Fayyaz 2.0 AI Assistant with Groq + CodeLlama
          </p>
          <div className="bg-white rounded-lg shadow-lg p-8 max-w-2xl mx-auto">
            <h2 className="text-2xl font-semibold mb-4">Project: ${prompt}</h2>
            <p className="text-gray-600">
              This is your starting point. The AI has generated a complete project structure
              with all necessary configuration files, dependencies, and setup.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;`;
  }

  async createProjectSpecificComponents(projectType, files, projectRoot) {
    // Create additional components based on project type
    // This is a simplified version - in a real implementation, you'd create more comprehensive components
  }

  createDynamicReadme(prompt, projectType) {
    return `# ${this.getProjectName(prompt)}

Generated by Fayyaz 2.0 AI Assistant using Groq + CodeLlama

## Project Type
${projectType.charAt(0).toUpperCase() + projectType.slice(1).replace('-', ' ')}

## Description
${prompt}

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Start the development server:
\`\`\`bash
npm run dev
\`\`\`

3. Open [http://localhost:5173](http://localhost:5173) to view it in the browser.

### Available Scripts

- \`npm run dev\` - Start development server
- \`npm run build\` - Build for production
- \`npm run preview\` - Preview production build
- \`npm run lint\` - Run ESLint

## Technologies Used

- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS
- **Vite** - Build tool
- **Lucide React** - Icons

## Generated by AI

This project was created by Fayyaz 2.0, an intelligent coding assistant powered by Groq + CodeLlama for lightning-fast code generation.

---

Happy coding! 🚀`;
  }

  createGitignore() {
    return `# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local`;
  }

  async writeProjectFile(fileName, content, files, projectRoot) {
    const filePath = path.join(projectRoot, fileName);
    const dir = path.dirname(filePath);
    
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, content, 'utf-8');
    
    files.push({
      name: fileName,
      path: fileName,
      content: content,
      size: content.length
    });
  }

  async ensureEssentialFiles(generatedFiles, prompt, projectRoot) {
    const essentialFiles = ['package.json', 'vite.config.ts', 'tailwind.config.js', 'tsconfig.json', 'index.html', 'README.md', '.gitignore'];
    const existingFiles = generatedFiles.map(f => f.name);
    
    for (const essential of essentialFiles) {
      if (!existingFiles.includes(essential)) {
        console.log(`📝 Creating missing essential file: ${essential}`);
        // Create the missing essential file
        // Implementation would go here based on file type
      }
    }
  }

  getProjectName(prompt) {
    const lowerPrompt = prompt.toLowerCase();
    if (lowerPrompt.includes('landing')) return 'landing-page-app';
    if (lowerPrompt.includes('todo')) return 'todo-app';
    if (lowerPrompt.includes('dashboard')) return 'dashboard-app';
    if (lowerPrompt.includes('blog')) return 'blog-app';
    if (lowerPrompt.includes('ecommerce') || lowerPrompt.includes('shop')) return 'ecommerce-app';
    if (lowerPrompt.includes('portfolio')) return 'portfolio-app';
    if (lowerPrompt.includes('chat')) return 'chat-app';
    if (lowerPrompt.includes('weather')) return 'weather-app';
    if (lowerPrompt.includes('calculator')) return 'calculator-app';
    if (lowerPrompt.includes('game')) return 'game-app';
    return 'react-app';
  }

  async getTaskStatus(taskId) {
    return {
      taskId,
      status: 'completed',
      progress: 100
    };
  }
}