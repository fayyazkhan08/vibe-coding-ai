# Fayyaz 2.0 - Agentic AI Coding Assistant

A sophisticated full-stack web application that acts as an autonomous coding assistant AI. Users can give natural language commands to build apps, fix bugs, refactor code, and perform various development tasks.

## 🚀 Features

### Frontend (Web UI)
- **Chat Interface**: Natural language interaction with the AI assistant
- **File Management**: Upload files or connect GitHub repositories
- **Project Viewer**: Interactive folder structure and file content display
- **Real-time Monitoring**: Progress tracking and AI reasoning logs
- **Git Integration**: Version control and deployment capabilities

### Backend (API Server)
- **Task Processing**: Intelligent interpretation and execution of coding tasks
- **File Operations**: Secure file upload, processing, and management
- **AI Integration**: Connection to powerful coding models (DeepSeek, StarCoder2)
- **Git Operations**: Automated version control and GitHub integration

### AI Capabilities
- **Code Generation**: Create complete applications from descriptions
- **Bug Fixing**: Analyze and repair code issues automatically
- **Refactoring**: Improve code quality and maintainability
- **Authentication**: Implement secure login systems
- **Full-Stack Development**: Handle both frontend and backend tasks

## 🛠 Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express
- **AI Integration**: HuggingFace API + DeepSeek Coder/StarCoder2
- **Version Control**: Git + GitHub API
- **File Processing**: Multer + Unzipper
- **Development**: Vite + Concurrently + Nodemon

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fayyaz-ai-assistant
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys and configuration
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

## 🔧 Configuration

### Required Environment Variables

```env
# HuggingFace API Key (required for AI features)
HUGGINGFACE_API_KEY=your_huggingface_api_key_here

# Server Configuration
PORT=3001
NODE_ENV=development

# GitHub Integration (optional, for repository features)
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
```

### Getting API Keys

1. **HuggingFace API Key**:
   - Sign up at [HuggingFace](https://huggingface.co/)
   - Go to Settings → Access Tokens
   - Create a new token with "Read" permissions

2. **GitHub Integration** (optional):
   - Go to GitHub Settings → Developer settings → OAuth Apps
   - Create a new OAuth App
   - Copy the Client ID and Secret

## 🎯 Usage Examples

### Building Applications
```
"Build a todo app with React and TypeScript"
"Create a blog platform with authentication"
"Build an e-commerce cart component"
```

### Fixing Issues
```
"Fix the memory leak in UserDashboard component"
"Debug the authentication error in login form"
"Resolve TypeScript errors in ApiService"
```

### Refactoring Code
```
"Refactor the AuthService to use modern patterns"
"Convert class components to functional components"
"Optimize the performance of the product list"
```

### Adding Features
```
"Add Google OAuth to this React app"
"Implement real-time chat with WebSocket"
"Add responsive design to the dashboard"
```

## 🏗 Architecture

### Frontend Components
```
src/
├── components/
│   ├── Header.tsx              # Main navigation header
│   ├── Sidebar.tsx             # Project file explorer
│   ├── ChatInterface.tsx       # AI chat interaction
│   ├── ProjectViewer.tsx       # File content viewer
│   ├── FileUpload.tsx          # File upload interface
│   ├── StatusMonitor.tsx       # Real-time task monitoring
│   └── GitIntegration.tsx      # Version control interface
├── services/
│   ├── TaskProcessor.ts        # AI task processing client
│   └── ProjectManager.ts       # File management client
└── App.tsx                     # Main application component
```

### Backend Services
```
server/
├── services/
│   ├── AIAgent.js              # Core AI processing logic
│   ├── ProjectService.js       # File and project management
│   └── GitService.js           # Git operations and GitHub integration
└── index.js                    # Express server and API routes
```

## 🔌 API Endpoints

### Task Processing
- `POST /api/agent/task` - Submit a coding task
- `GET /api/agent/status/:taskId` - Check task status

### File Management
- `GET /api/project/files` - Get project structure
- `POST /api/project/upload` - Upload files
- `GET /api/project/file` - Get file content
- `PUT /api/project/file` - Save file content

### Git Integration
- `POST /api/git/clone` - Clone repository
- `POST /api/git/commit` - Commit changes
- `POST /api/git/push` - Push to remote

## 🧠 AI Model Integration

The application supports multiple AI models:

1. **DeepSeek Coder 33B** - Specialized for code generation
2. **StarCoder2** - Advanced code completion and editing
3. **Code Llama 70B** - General purpose coding assistant

Models are accessed via HuggingFace Inference API for scalability and cost-effectiveness.

## 🔒 Security Features

- **File Upload Validation**: Secure file type checking
- **API Rate Limiting**: Prevents abuse of AI endpoints
- **Input Sanitization**: Protects against code injection
- **Token Encryption**: Secure storage of GitHub tokens
- **Sandboxed Execution**: Isolated code execution environment

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

### Docker Deployment
```bash
docker build -t fayyaz-ai-assistant .
docker run -p 3001:3001 fayyaz-ai-assistant
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review example use cases

## 🔮 Future Roadmap

- [ ] Multi-model AI support (GPT-4, Claude)
- [ ] Visual code editor integration
- [ ] Real-time collaboration features
- [ ] Plugin system for extensions
- [ ] Mobile app development support
- [ ] Advanced debugging capabilities
- [ ] Code review and quality analysis
- [ ] Integration with popular IDEs

---

**Fayyaz 2.0** - Empowering developers with intelligent, autonomous coding assistance. 🤖✨