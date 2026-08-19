# URGENT: Fix Service Files Structure

## ⚠️ Problem
Service files are in the wrong location. They need to be in `src/services/` folder.

## ✅ Solution - Follow These Steps:

### Step 1: Create services folder
```bash
# In your terminal/command prompt
cd c:\Users\Dell\Documents\Dashboard\src
mkdir services
```

### Step 2: Move all service files to services folder

**Move these files FROM `src/` TO `src/services/`:**
- authService.js
- studentService.js  
- attendanceService.js
- timetableService.js
- assignmentService.js
- announcementService.js
- academicService.js

**You can do this by:**
1. In VS Code file explorer, create folder: `src/services/`
2. Drag and drop each service file into `src/services/`

OR in terminal:
```bash
cd c:\Users\Dell\Documents\Dashboard\src
move authService.js services\
move studentService.js services\
move attendanceService.js services\
move timetableService.js services\
move assignmentService.js services\
move announcementService.js services\
move academicService.js services\
```

### Step 3: Update ALL page imports

**In EVERY page that imports services, change:**

FROM:
```javascript
import { loginUser } from "../authService";
import { getAllStudents } from "../studentService";
```

TO:
```javascript
import { loginUser } from "../services/authService";
import { getAllStudents } from "../services/studentService";
```

**Files to update:**
- src/pages/Login.jsx
- src/pages/Signup.jsx
- src/pages/ForgotPassword.jsx
- src/pages/Profile.jsx
- src/pages/Attendance.jsx
- src/pages/Timetable.jsx
- src/pages/Assignments.jsx
- src/pages/Announcements.jsx
- src/pages/Dashboard.jsx
- src/pages/AdminDashboard.jsx
- src/pages/AdminAttendance.jsx
- src/pages/AdminTimetable.jsx
- src/pages/AdminAnnouncements.jsx
- src/pages/AdminAcademic.jsx

### Step 4: Verify imports in service files

**Inside service files (in `src/services/`), imports should be:**
```javascript
import { db } from "../firebase";
import { auth } from "../firebase";
import { logger } from "../firebaseLogger";
```

(Note: `..` means go up one level from services/ to src/)

### Step 5: Test
```bash
npm run dev
```

Should work without import errors!

---

## 📁 Final Structure Should Be:

```
src/
├── firebase.js                    ← stays here
├── firebaseLogger.js              ← stays here
├── services/                      ← CREATE THIS FOLDER
│   ├── authService.js            ← MOVE HERE
│   ├── studentService.js         ← MOVE HERE
│   ├── attendanceService.js      ← MOVE HERE
│   ├── timetableService.js       ← MOVE HERE
│   ├── assignmentService.js      ← MOVE HERE
│   ├── announcementService.js    ← MOVE HERE
│   └── academicService.js        ← MOVE HERE
├── pages/
│   └── (all page files)
├── components/
│   └── (all component files)
└── assets/
```

---

## 🔧 Quick Fix Commands

**Windows Command Prompt:**
```cmd
cd c:\Users\Dell\Documents\Dashboard\src
mkdir services
move *Service.js services\
```

**Then manually update all imports in page files!**
