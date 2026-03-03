import { simpleGit } from 'simple-git';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class GitService {
  constructor() {
    this.workspaceRoot = path.join(__dirname, '../../project-workspace');
    
    // Ensure the workspace directory exists before initializing simple-git
    fs.mkdirSync(this.workspaceRoot, { recursive: true });
    
    this.git = simpleGit(this.workspaceRoot);
  }

  async cloneRepository(repoUrl, token = null) {
    try {
      console.log(`Cloning repository: ${repoUrl}`);
      
      // Create authenticated URL if token is provided
      let authUrl = repoUrl;
      if (token && repoUrl.includes('github.com')) {
        authUrl = repoUrl.replace('https://github.com', `https://${token}@github.com`);
      }
      
      await this.git.clone(authUrl, this.workspaceRoot);
      
      return {
        success: true,
        message: 'Repository cloned successfully',
        path: this.workspaceRoot
      };
    } catch (error) {
      console.error('Git clone failed:', error);
      throw new Error(`Failed to clone repository: ${error.message}`);
    }
  }

  async commitChanges(message, branch = 'main') {
    try {
      console.log(`Committing changes: ${message}`);
      
      // Check if git repo exists
      const isRepo = await this.git.checkIsRepo();
      if (!isRepo) {
        await this.git.init();
      }
      
      // Add all changes
      await this.git.add('.');
      
      // Check if there are changes to commit
      const status = await this.git.status();
      if (status.files.length === 0) {
        return {
          success: true,
          message: 'No changes to commit'
        };
      }
      
      // Commit changes
      const result = await this.git.commit(message);
      
      return {
        success: true,
        message: 'Changes committed successfully',
        commit: result.commit,
        files: status.files.length
      };
    } catch (error) {
      console.error('Git commit failed:', error);
      throw new Error(`Failed to commit changes: ${error.message}`);
    }
  }

  async pushChanges(repoUrl, token, branch = 'main') {
    try {
      console.log(`Pushing changes to ${branch}`);
      
      // Set remote if not exists
      try {
        await this.git.getRemotes();
      } catch {
        let authUrl = repoUrl;
        if (token && repoUrl.includes('github.com')) {
          authUrl = repoUrl.replace('https://github.com', `https://${token}@github.com`);
        }
        await this.git.addRemote('origin', authUrl);
      }
      
      // Push to remote
      await this.git.push('origin', branch);
      
      return {
        success: true,
        message: 'Changes pushed successfully',
        branch
      };
    } catch (error) {
      console.error('Git push failed:', error);
      throw new Error(`Failed to push changes: ${error.message}`);
    }
  }

  async pullChanges(branch = 'main') {
    try {
      console.log(`Pulling changes from ${branch}`);
      
      await this.git.pull('origin', branch);
      
      return {
        success: true,
        message: 'Changes pulled successfully',
        branch
      };
    } catch (error) {
      console.error('Git pull failed:', error);
      throw new Error(`Failed to pull changes: ${error.message}`);
    }
  }

  async getBranches() {
    try {
      const branches = await this.git.branch();
      return {
        success: true,
        branches: branches.all,
        current: branches.current
      };
    } catch (error) {
      console.error('Failed to get branches:', error);
      throw new Error(`Failed to get branches: ${error.message}`);
    }
  }

  async createBranch(branchName) {
    try {
      await this.git.checkoutLocalBranch(branchName);
      return {
        success: true,
        message: `Branch '${branchName}' created successfully`,
        branch: branchName
      };
    } catch (error) {
      console.error('Failed to create branch:', error);
      throw new Error(`Failed to create branch: ${error.message}`);
    }
  }

  async switchBranch(branchName) {
    try {
      await this.git.checkout(branchName);
      return {
        success: true,
        message: `Switched to branch '${branchName}'`,
        branch: branchName
      };
    } catch (error) {
      console.error('Failed to switch branch:', error);
      throw new Error(`Failed to switch branch: ${error.message}`);
    }
  }

  async getStatus() {
    try {
      const status = await this.git.status();
      return {
        success: true,
        status: {
          current: status.current,
          modified: status.modified,
          created: status.created,
          deleted: status.deleted,
          renamed: status.renamed,
          staged: status.staged
        }
      };
    } catch (error) {
      console.error('Failed to get git status:', error);
      throw new Error(`Failed to get git status: ${error.message}`);
    }
  }

  async getCommitHistory(count = 10) {
    try {
      const log = await this.git.log({ maxCount: count });
      return {
        success: true,
        commits: log.all.map(commit => ({
          hash: commit.hash,
          message: commit.message,
          author: commit.author_name,
          date: commit.date
        }))
      };
    } catch (error) {
      console.error('Failed to get commit history:', error);
      throw new Error(`Failed to get commit history: ${error.message}`);
    }
  }
}