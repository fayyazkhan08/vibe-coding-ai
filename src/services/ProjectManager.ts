export interface ProjectFile {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size?: number;
  modified?: boolean;
  children?: ProjectFile[];
}

export class ProjectManager {
  private apiBaseUrl = '/api';

  async getProjectStructure(): Promise<ProjectFile[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/project/files`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Failed to load project structure:', error);
      return this.getMockProjectStructure();
    }
  }

  async uploadFiles(files: FileList): Promise<void> {
    const formData = new FormData();
    Array.from(files).forEach((file, index) => {
      formData.append(`file_${index}`, file);
    });

    try {
      const response = await fetch(`${this.apiBaseUrl}/project/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('File upload failed:', error);
      throw error;
    }
  }

  async getFileContent(filePath: string): Promise<string> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/project/file?path=${encodeURIComponent(filePath)}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.text();
    } catch (error) {
      console.error('Failed to load file content:', error);
      return this.getMockFileContent(filePath);
    }
  }

  async saveFileContent(filePath: string, content: string): Promise<void> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/project/file`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ path: filePath, content }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to save file:', error);
      throw error;
    }
  }

  private getMockProjectStructure(): ProjectFile[] {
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
      { name: 'README.md', path: 'README.md', type: 'file', size: 512 }
    ];
  }

  private getMockFileContent(filePath: string): string {
    const fileContents: { [key: string]: string } = {
      'src/components/App.tsx': `import React from 'react';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>My React App</h1>
        <p>Welcome to the AI-assisted development environment!</p>
      </header>
    </div>
  );
}

export default App;`,
      'src/components/TodoApp.tsx': `import React, { useState } from 'react';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

export const TodoApp: React.FC = () => {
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

  return (
    <div className="todo-app">
      <h2>Todo List</h2>
      <div className="todo-input">
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add a new todo..."
          onKeyPress={(e) => e.key === 'Enter' && addTodo()}
        />
        <button onClick={addTodo}>Add</button>
      </div>
      <ul className="todo-list">
        {todos.map(todo => (
          <li key={todo.id} className={todo.completed ? 'completed' : ''}>
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
            />
            <span>{todo.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};`,
      'package.json': `{
  "name": "ai-assisted-project",
  "version": "1.0.0",
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^4.9.0"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  }
}`
    };

    return fileContents[filePath] || `// File: ${filePath}\n// Content would be loaded here...`;
  }
}