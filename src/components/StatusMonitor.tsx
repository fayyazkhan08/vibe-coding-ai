import React, { useState, useEffect } from 'react';
import { Activity, Clock, CheckCircle, AlertCircle, Code, FileText, GitBranch } from 'lucide-react';

interface StatusMonitorProps {
  currentTask: string | null;
}

interface StatusUpdate {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  timestamp: Date;
  details?: string;
}

export const StatusMonitor: React.FC<StatusMonitorProps> = ({ currentTask }) => {
  const [statusUpdates, setStatusUpdates] = useState<StatusUpdate[]>([]);
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    if (currentTask) {
      // Simulate real-time status updates
      const updates = [
        { type: 'info', message: 'Analyzing task requirements...', delay: 500 },
        { type: 'info', message: 'Indexing project files...', delay: 1500 },
        { type: 'info', message: 'Loading AI model context...', delay: 2500 },
        { type: 'info', message: 'Generating code solution...', delay: 4000 },
        { type: 'success', message: 'Task processing complete!', delay: 6000 }
      ];

      updates.forEach(({ type, message, delay }) => {
        setTimeout(() => {
          setStatusUpdates(prev => [...prev, {
            id: Date.now().toString(),
            type: type as any,
            message,
            timestamp: new Date()
          }]);
        }, delay);
      });
    }
  }, [currentTask]);

  const getStatusIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'warning':
        return <AlertCircle className="w-4 h-4 text-yellow-400" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Activity className="w-4 h-4 text-blue-400" />;
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="h-full bg-slate-800/30 border-l border-slate-700 flex flex-col">
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-400" />
            <span>Task Monitor</span>
          </h3>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 hover:bg-slate-700 rounded"
          >
            <Clock className="w-4 h-4 text-slate-400" />
          </button>
        </div>
        {currentTask && (
          <p className="text-sm text-slate-400 mt-2 line-clamp-2">{currentTask}</p>
        )}
      </div>

      {isExpanded && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {statusUpdates.length === 0 ? (
            <div className="text-center text-slate-500 py-8">
              <Activity className="w-8 h-8 mx-auto mb-3 text-slate-600" />
              <p className="text-sm">No active tasks</p>
            </div>
          ) : (
            statusUpdates.map((update) => (
              <div key={update.id} className="bg-slate-700/30 rounded-lg p-3">
                <div className="flex items-start space-x-3">
                  {getStatusIcon(update.type)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium">{update.message}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatTime(update.timestamp)}
                    </p>
                    {update.details && (
                      <p className="text-xs text-slate-400 mt-2 bg-slate-800 rounded p-2">
                        {update.details}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <div className="p-4 border-t border-slate-700 space-y-3">
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="bg-slate-700/30 rounded p-2 text-center">
            <Code className="w-4 h-4 mx-auto mb-1 text-blue-400" />
            <div className="text-white font-medium">12</div>
            <div className="text-slate-400">Files</div>
          </div>
          <div className="bg-slate-700/30 rounded p-2 text-center">
            <FileText className="w-4 h-4 mx-auto mb-1 text-green-400" />
            <div className="text-white font-medium">3</div>
            <div className="text-slate-400">Modified</div>
          </div>
          <div className="bg-slate-700/30 rounded p-2 text-center">
            <GitBranch className="w-4 h-4 mx-auto mb-1 text-purple-400" />
            <div className="text-white font-medium">1</div>
            <div className="text-slate-400">Tasks</div>
          </div>
        </div>
      </div>
    </div>
  );
};