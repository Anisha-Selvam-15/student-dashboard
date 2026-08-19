// Firebase Logging Utility
// This file helps you track and debug Firebase operations

const LOG_LEVELS = {
  INFO: 'INFO',
  SUCCESS: 'SUCCESS',
  ERROR: 'ERROR',
  WARNING: 'WARNING'
};

const COLORS = {
  INFO: '#3b82f6',
  SUCCESS: '#10b981',
  ERROR: '#ef4444',
  WARNING: '#f59e0b'
};

class FirebaseLogger {
  constructor() {
    this.logs = [];
    this.maxLogs = 100;
    this.enableConsole = true;
    this.enableStorage = true;
  }

  log(level, operation, message, data = null) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      operation,
      message,
      data: data ? JSON.stringify(data, null, 2) : null
    };

    this.logs.unshift(logEntry);
    if (this.logs.length > this.maxLogs) {
      this.logs.pop();
    }

    if (this.enableStorage) {
      try {
        localStorage.setItem('firebaseLogs', JSON.stringify(this.logs));
      } catch (e) {
        console.warn('Failed to save logs to localStorage');
      }
    }

    if (this.enableConsole) {
      const style = `color: ${COLORS[level]}; font-weight: bold;`;
      console.log(
        `%c[${level}] ${operation}:`,
        style,
        message,
        data || ''
      );
    }

    return logEntry;
  }

  info(operation, message, data) {
    return this.log(LOG_LEVELS.INFO, operation, message, data);
  }

  success(operation, message, data) {
    return this.log(LOG_LEVELS.SUCCESS, operation, message, data);
  }

  error(operation, message, error) {
    return this.log(LOG_LEVELS.ERROR, operation, message, {
      message: error?.message,
      code: error?.code,
      stack: error?.stack
    });
  }

  warning(operation, message, data) {
    return this.log(LOG_LEVELS.WARNING, operation, message, data);
  }

  getLogs(filter = null) {
    if (!filter) return this.logs;
    return this.logs.filter(log => 
      log.level === filter || 
      log.operation.includes(filter)
    );
  }

  clearLogs() {
    this.logs = [];
    try {
      localStorage.removeItem('firebaseLogs');
    } catch (e) {
      console.warn('Failed to clear logs from localStorage');
    }
  }

  exportLogs() {
    const dataStr = JSON.stringify(this.logs, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `firebase-logs-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  getErrorCount() {
    return this.logs.filter(log => log.level === LOG_LEVELS.ERROR).length;
  }

  getSuccessCount() {
    return this.logs.filter(log => log.level === LOG_LEVELS.SUCCESS).length;
  }
}

export const logger = new FirebaseLogger();
export { LOG_LEVELS };
