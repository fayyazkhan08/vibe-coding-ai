import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class ChatService {
  constructor() {
    this.chatHistoryPath = path.join(__dirname, '../../chat-history.json');
    this.ensureChatHistoryFile();
  }

  async ensureChatHistoryFile() {
    try {
      await fs.access(this.chatHistoryPath);
    } catch {
      await fs.writeFile(this.chatHistoryPath, JSON.stringify([], null, 2));
    }
  }

  async getChatHistory() {
    try {
      const data = await fs.readFile(this.chatHistoryPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Failed to read chat history:', error);
      return [];
    }
  }

  async saveChatMessage(message, response, projectId = null) {
    try {
      const history = await this.getChatHistory();
      
      const chatEntry = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        message: message,
        response: response,
        projectId: projectId || this.generateProjectId(message),
        success: response.success || false
      };

      history.push(chatEntry);

      // Keep only last 100 messages to prevent file from getting too large
      if (history.length > 100) {
        history.splice(0, history.length - 100);
      }

      await fs.writeFile(this.chatHistoryPath, JSON.stringify(history, null, 2));
      
      console.log('💬 Chat message saved:', chatEntry.id);
      return { success: true, id: chatEntry.id };
    } catch (error) {
      console.error('Failed to save chat message:', error);
      throw error;
    }
  }

  async clearChatHistory() {
    try {
      await fs.writeFile(this.chatHistoryPath, JSON.stringify([], null, 2));
      console.log('💬 Chat history cleared');
    } catch (error) {
      console.error('Failed to clear chat history:', error);
      throw error;
    }
  }

  generateProjectId(prompt) {
    // Generate a project ID based on the prompt
    const timestamp = Date.now();
    const promptSlug = prompt
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 30);
    
    return `${promptSlug}-${timestamp}`;
  }

  async getProjectHistory(projectId) {
    try {
      const history = await this.getChatHistory();
      return history.filter(entry => entry.projectId === projectId);
    } catch (error) {
      console.error('Failed to get project history:', error);
      return [];
    }
  }

  async getAllProjects() {
    try {
      const history = await this.getChatHistory();
      const projects = new Map();

      history.forEach(entry => {
        if (entry.projectId && !projects.has(entry.projectId)) {
          projects.set(entry.projectId, {
            id: entry.projectId,
            name: this.getProjectName(entry.message),
            createdAt: entry.timestamp,
            lastMessage: entry.message,
            success: entry.success
          });
        }
      });

      return Array.from(projects.values()).sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );
    } catch (error) {
      console.error('Failed to get all projects:', error);
      return [];
    }
  }

  getProjectName(prompt) {
    // Extract a meaningful project name from the prompt
    const words = prompt.split(' ').slice(0, 4);
    return words.join(' ').replace(/[^a-zA-Z0-9\s]/g, '').trim() || 'Untitled Project';
  }
}