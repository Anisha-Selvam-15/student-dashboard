# Firebase Logs Guide

## 📊 How to View and Manage Firebase Logs

### Quick Access Methods

#### Method 1: Using the LogsViewer Component
1. Add the route to your `App.jsx`:
```javascript
import LogsViewer from "./pages/LogsViewer";

// In your routes
<Route path="/logs" element={<LogsViewer />} />
```

2. Navigate to `/logs` in your browser
3. View real-time Firebase operation logs

#### Method 2: Browser Console
All Firebase operations are automatically logged to the browser console with color coding:
- 🔵 **INFO** (Blue): General information
- 🟢 **SUCCESS** (Green): Successful operations
- 🔴 **ERROR** (Red): Failed operations
- 🟡 **WARNING** (Yellow): Warnings

#### Method 3: Browser Developer Tools
1. Press `F12` to open Developer Tools
2. Go to **Console** tab
3. Filter by:
   - `[INFO]` - Information logs
   - `[SUCCESS]` - Successful operations
   - `[ERROR]` - Error logs
   - `[WARNING]` - Warning logs

---

## 🎛️ Log Configuration

### Enabling/Disabling Logs

In `src/firebaseLogger.js`, you can control logging:

```javascript
const logger = new FirebaseLogger();

// Disable console logging
logger.enableConsole = false;

// Disable localStorage persistence
logger.enableStorage = false;

// Change maximum log entries
logger.maxLogs = 200;
```

### Custom Log Levels

You can add custom log tracking in any service file:

```javascript
import { logger } from '../firebaseLogger';

// Log information
logger.info('OPERATION_NAME', 'Description', { additionalData });

// Log success
logger.success('OPERATION_NAME', 'Success message', { result });

// Log errors
logger.error('OPERATION_NAME', 'Error message', error);

// Log warnings
logger.warning('OPERATION_NAME', 'Warning message', { data });
```

---

## 📝 Types of Logs Being Tracked

### 1. Authentication Logs
- **Login attempts**: Tracks email, success/failure
- **Registration**: Tracks new user creation
- **Password reset**: Tracks reset email requests
- **Logout**: Tracks user logout

### 2. Firestore Operations
- **Read operations**: Document and collection reads
- **Write operations**: Create, update, delete
- **Real-time subscriptions**: Active listeners
- **Query operations**: Complex queries and filters

### 3. Student Operations
- **Profile updates**: Student information changes
- **Registration**: New student accounts
- **Data retrieval**: Student data access

### 4. Attendance Operations
- **Session creation**: New attendance records
- **Attendance queries**: Fetching attendance data
- **Real-time updates**: Live attendance changes

### 5. Timetable Operations
- **Timetable updates**: Schedule modifications
- **Subject management**: Add/remove subjects
- **Period configuration**: Time slot changes

### 6. Assignment Operations
- **New assignments**: Assignment creation
- **Updates**: Assignment modifications
- **Deletions**: Assignment removal

### 7. Announcement Operations
- **Post announcements**: New announcements
- **Updates**: Announcement modifications
- **Deletions**: Announcement removal

---

## 🔍 Viewing Logs in Firebase Console

### Firebase Authentication Logs
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Authentication** → **Users**
4. View user activity and sign-in history

### Firestore Usage Logs
1. Go to Firebase Console
2. Navigate to **Firestore Database**
3. Click on **Usage** tab
4. View:
   - Document reads/writes
   - Data transfer
   - Storage usage

### Firebase Console Activity Logs
1. Go to Firebase Console
2. Click on **Project Settings** (gear icon)
3. Navigate to **Service Accounts** tab
4. View API usage and service account activity

---

## 📥 Exporting Logs

### From LogsViewer Component
1. Navigate to `/logs`
2. Click **Export** button
3. Logs will be downloaded as JSON file
4. Format: `firebase-logs-{timestamp}.json`

### From Browser Console
```javascript
// Access the logger
import { logger } from './firebaseLogger';

// Get all logs
const logs = logger.getLogs();

// Get filtered logs
const errorLogs = logger.getLogs('ERROR');

// Export as JSON
console.log(JSON.stringify(logs, null, 2));
```

### From localStorage
```javascript
// Get logs from localStorage
const logs = localStorage.getItem('firebaseLogs');
console.log(JSON.parse(logs));
```

---

## 🛠️ Debugging with Logs

### Finding Authentication Issues
```javascript
// Filter authentication logs
const authLogs = logs.filter(log => log.operation === 'AUTH');

// Check for errors
const authErrors = authLogs.filter(log => log.level === 'ERROR');
console.log(authErrors);
```

### Finding Firestore Issues
```javascript
// Filter Firestore logs
const firestoreLogs = logs.filter(log => 
  log.operation.includes('FIRESTORE') || 
  log.operation.includes('STUDENT') ||
  log.operation.includes('ATTENDANCE')
);
```

### Finding Failed Operations
```javascript
// Get all errors
const errors = logger.getLogs('ERROR');

// Group by operation
const errorsByOperation = errors.reduce((acc, log) => {
  acc[log.operation] = acc[log.operation] || [];
  acc[log.operation].push(log);
  return acc;
}, {});

console.log(errorsByOperation);
```

---

## 🔔 Common Log Messages

### Success Messages
- ✅ `Login successful` - User logged in
- ✅ `Registration successful` - New user created
- ✅ `Profile updated` - Student profile updated
- ✅ `Attendance marked` - Attendance recorded
- ✅ `Announcement posted` - New announcement created

### Error Messages
- ❌ `Login failed: auth/user-not-found` - User doesn't exist
- ❌ `Login failed: auth/wrong-password` - Incorrect password
- ❌ `Registration failed: auth/email-already-in-use` - Email exists
- ❌ `Firestore permission denied` - Security rule issue
- ❌ `Network error` - Connection issue

### Warning Messages
- ⚠️ `No data found` - Empty result set
- ⚠️ `Slow operation` - Performance warning
- ⚠️ `Deprecated method` - Code update needed

---

## 📊 Log Statistics

### Viewing Statistics
```javascript
import { logger } from './firebaseLogger';

// Get counts
const totalLogs = logger.logs.length;
const errorCount = logger.getErrorCount();
const successCount = logger.getSuccessCount();

console.log({
  total: totalLogs,
  errors: errorCount,
  success: successCount,
  errorRate: (errorCount / totalLogs * 100).toFixed(2) + '%'
});
```

---

## 🔧 Advanced Configuration

### Custom Log Format
Edit `src/firebaseLogger.js`:

```javascript
log(level, operation, message, data = null) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    operation,
    message,
    data,
    // Add custom fields
    userId: auth.currentUser?.uid,
    sessionId: sessionStorage.getItem('sessionId'),
    userAgent: navigator.userAgent
  };
  // ... rest of the code
}
```

### Log to External Service
```javascript
log(level, operation, message, data = null) {
  // ... existing code ...
  
  // Send to external logging service
  if (level === 'ERROR') {
    fetch('https://your-logging-service.com/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logEntry)
    });
  }
}
```

### Set Log Retention Period
```javascript
// Clear old logs automatically
setInterval(() => {
  const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
  logger.logs = logger.logs.filter(log => 
    new Date(log.timestamp).getTime() > oneDayAgo
  );
}, 60 * 60 * 1000); // Run every hour
```

---

## 🎯 Quick Troubleshooting

### Problem: No logs appearing
**Solution:**
```javascript
// Check if logging is enabled
import { logger } from './firebaseLogger';
console.log('Console logging:', logger.enableConsole);
console.log('Storage logging:', logger.enableStorage);

// Enable if disabled
logger.enableConsole = true;
logger.enableStorage = true;
```

### Problem: Too many logs
**Solution:**
```javascript
// Reduce max logs
logger.maxLogs = 50;

// Or clear logs
logger.clearLogs();
```

### Problem: Can't see logs in component
**Solution:**
1. Check if logs route is added to `App.jsx`
2. Verify `LogsViewer.jsx` is imported correctly
3. Check localStorage: `localStorage.getItem('firebaseLogs')`

---

## 📱 Mobile/Remote Monitoring

### View Logs on Mobile
1. Access `/logs` route on mobile browser
2. Logs are responsive and mobile-friendly
3. Export logs and share via email

### Remote Log Access
Since logs are stored in localStorage:
- They persist across page refreshes
- Available on the same device/browser
- Not shared across devices
- Clear when cache is cleared

---

## ✅ Best Practices

1. **Regular Monitoring**: Check logs daily for errors
2. **Export Important Logs**: Save critical error logs
3. **Clean Up**: Clear logs periodically to free storage
4. **Security**: Don't log sensitive data (passwords, tokens)
5. **Performance**: Disable console logging in production
6. **Retention**: Keep logs for debugging, not forever

---

## 🚀 Production Considerations

For production deployments:

```javascript
// Disable console logging in production
if (process.env.NODE_ENV === 'production') {
  logger.enableConsole = false;
}

// Limit log storage
logger.maxLogs = 50;

// Only log errors in production
if (process.env.NODE_ENV === 'production') {
  const originalLog = logger.log.bind(logger);
  logger.log = (level, ...args) => {
    if (level === 'ERROR') {
      originalLog(level, ...args);
    }
  };
}
```

---

**Need more help?** Check the console for real-time logs or navigate to `/logs` for the complete log viewer!
