# Quick Setup: Add Logs Viewer to Your App

## Step 1: Import LogsViewer in App.jsx

Add this import at the top of your `src/App.jsx`:

```javascript
import LogsViewer from "./pages/LogsViewer";
```

## Step 2: Add Route

Add this route inside your `<Routes>` component:

```javascript
<Route path="/logs" element={<LogsViewer />} />
```

## Complete Example

Your `src/App.jsx` should look similar to this:

```javascript
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// ... other imports
import LogsViewer from "./pages/LogsViewer";

function App() {
  return (
    <Router>
      <Routes>
        {/* Student Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgotpassword" element={<ForgotPassword />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/timetable" element={<Timetable />} />
        <Route path="/assignments" element={<Assignments />} />
        <Route path="/announcements" element={<Announcements />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/admin/attendance" element={<AdminAttendance />} />
        <Route path="/admin/timetable" element={<AdminTimetable />} />
        <Route path="/admin/academic" element={<AdminAcademic />} />
        <Route path="/admin/notices" element={<AdminAnnouncements />} />
        
        {/* Logs Route - NEW */}
        <Route path="/logs" element={<LogsViewer />} />
      </Routes>
    </Router>
  );
}

export default App;
```

## Step 3: Access the Logs

### Method 1: Direct URL
Navigate to: `http://localhost:5173/logs`

### Method 2: Add Button to Admin Dashboard
In `src/pages/AdminDashboard.jsx`, add a logs button:

```javascript
<button 
  onClick={() => navigate("/logs")} 
  style={{
    padding: "10px 20px",
    background: "#6366f1",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer"
  }}
>
  📊 View Logs
</button>
```

### Method 3: Add to Navbar
You can add a logs link to your navbar for quick access.

## Step 4: Test Logging

1. Start your app: `npm run dev`
2. Navigate to `/logs`
3. Perform some actions (login, signup, etc.)
4. See logs update in real-time!

## Viewing Logs

Once on `/logs`, you can:
- ✅ View all Firebase operations
- ✅ Filter by type (SUCCESS, ERROR, INFO, WARNING)
- ✅ Auto-refresh every 2 seconds
- ✅ Export logs as JSON
- ✅ Clear all logs
- ✅ See statistics (total, success, errors)

## Browser Console Logs

You can also view logs in your browser console:
1. Press `F12` to open Developer Tools
2. Go to **Console** tab
3. See color-coded logs:
   - 🔵 Blue = INFO
   - 🟢 Green = SUCCESS
   - 🔴 Red = ERROR
   - 🟡 Yellow = WARNING

## Example Console Output

```
[SUCCESS] AUTH: Login successful
  { uid: "abc123", email: "student@example.com" }

[INFO] FIRESTORE: Fetching student data
  { studentId: "doc123" }

[ERROR] AUTH: Login failed
  { message: "auth/wrong-password", code: "auth/wrong-password" }
```

## localStorage Logs

Logs are also saved to localStorage. Access them:

```javascript
// In browser console
const logs = localStorage.getItem('firebaseLogs');
console.log(JSON.parse(logs));
```

## That's it! 🎉

You now have a complete logging system for your Firebase operations!

### Quick Links
- View logs: http://localhost:5173/logs
- Read full guide: `LOGS_GUIDE.md`
- Configure logger: `src/firebaseLogger.js`
