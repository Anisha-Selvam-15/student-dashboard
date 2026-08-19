import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Assignments from "./pages/Assignments";
import Timetable from "./pages/Timetable";
import Announcements from "./pages/Announcements";
import Attendance from "./pages/Attendance";
import Profile from "./pages/Profile";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import AdminDashboard from "./pages/AdminDashboard";
import ViewStudents from "./pages/ViewStudents";
import AdminLogin from "./pages/AdminLogin";
import AdminAnnouncements from "./pages/AdminAnnouncements";
import AdminTimetable from "./pages/AdminTimetable";
import AdminAttendance from "./pages/AdminAttendance";
import AdminAttendanceRecords from "./pages/AdminAttendanceRecords";
import AdminAcademic from "./pages/AdminAcademic";
import CleanupPage from "./pages/CleanupPage";
import DeleteUser from "./pages/DeleteUser";
import DebugStudents from "./pages/DebugStudents";
import AdminRoute from "./components/AdminRoute";
import StudentRoute from "./components/StudentRoute";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup/>}/>
        <Route path="/forgotpassword" element={<ForgotPassword/>} />
        <Route path="/admin-login" element={<AdminLogin />}/>
        <Route path="/cleanup" element={<CleanupPage />}/>
        <Route path="/delete-user" element={<DeleteUser />}/>
        <Route path="/debug" element={<DebugStudents />}/>

        {/* Protected Student Routes */}
        <Route path="/dashboard" element={<StudentRoute><Dashboard /></StudentRoute>} />
        <Route path="/assignments" element={<StudentRoute><Assignments /></StudentRoute>} />
        <Route path="/timetable" element={<StudentRoute><Timetable /></StudentRoute>} />
        <Route path="/announcements" element={<StudentRoute><Announcements /></StudentRoute>} />
        <Route path="/attendance" element={<StudentRoute><Attendance /></StudentRoute>} />
        <Route path="/profile" element={<StudentRoute><Profile /></StudentRoute>} />

        {/* Protected Admin Routes */}
        <Route path="/admin-dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/students" element={<AdminRoute><ViewStudents /></AdminRoute>} />
        <Route path="/admin/notices" element={<AdminRoute><AdminAnnouncements /></AdminRoute>} />
        <Route path="/admin/timetable" element={<AdminRoute><AdminTimetable /></AdminRoute>} />
        <Route path="/admin/attendance" element={<AdminRoute><AdminAttendance /></AdminRoute>} />
        <Route path="/admin-attendance-records" element={<AdminRoute><AdminAttendanceRecords /></AdminRoute>} />
        <Route path="/admin/academic" element={<AdminRoute><AdminAcademic /></AdminRoute>} />
      </Routes>
    </Router>
  );
}

export default App;