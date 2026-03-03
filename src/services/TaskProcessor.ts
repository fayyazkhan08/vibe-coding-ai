export interface TaskRequest {
  prompt: string;
  files?: File[];
  projectContext?: any[];
  apiKey?: string;
}

export interface TaskResult {
  success: boolean;
  summary: string;
  generatedFiles?: any[];
  modifiedFiles?: string[];
  error?: string;
  aiResponse?: string;
  fullResponse?: string;
}

export class TaskProcessor {
  private apiBaseUrl = '/api';

  async processTask(request: TaskRequest): Promise<TaskResult> {
    try {
      console.log('📤 Sending task to backend:', request.prompt);
      
      // Prepare the request data
      const formData = new FormData();
      formData.append('prompt', request.prompt);
      formData.append('projectContext', JSON.stringify(request.projectContext || []));
      formData.append('apiKey', request.apiKey || '');

      if (request.files) {
        request.files.forEach((file, index) => {
          formData.append(`files[]`, file);
        });
      }

      // Send request to backend
      const response = await fetch(`${this.apiBaseUrl}/agent/task`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log('📥 Received result from backend:', result);
      
      return result;
    } catch (error) {
      console.error('❌ Task processing failed:', error);
      throw error;
    }
  }

  async getTaskStatus(taskId: string): Promise<any> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/agent/status/${taskId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Failed to get task status:', error);
      return { status: 'unknown' };
    }
  }
}