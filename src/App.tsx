// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import heroImg from './assets/hero.png'
// import './App.css'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>
//       <section id="center">
//         <div className="hero">
//           <img src={heroImg} className="base" width="170" height="179" alt="" />
//           <img src={reactLogo} className="framework" alt="React logo" />
//           <img src={viteLogo} className="vite" alt="Vite logo" />
//         </div>
//         <div>
//           <h1>Get started</h1>
//           <p>
//             Edit <code>src/App.tsx</code> and save to test <code>HMR</code>
//           </p>
//         </div>
//         <button
//           className="counter"
//           onClick={() => setCount((count) => count + 1)}
//         >
//           Count is {count}
//         </button>
//       </section>

//       <div className="ticks"></div>

//       <section id="next-steps">
//         <div id="docs">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#documentation-icon"></use>
//           </svg>
//           <h2>Documentation</h2>
//           <p>Your questions, answered</p>
//           <ul>
//             <li>
//               <a href="https://vite.dev/" target="_blank">
//                 <img className="logo" src={viteLogo} alt="" />
//                 Explore Vite
//               </a>
//             </li>
//             <li>
//               <a href="https://react.dev/" target="_blank">
//                 <img className="button-icon" src={reactLogo} alt="" />
//                 Learn more
//               </a>
//             </li>
//           </ul>
//         </div>
//         <div id="social">
//           <svg className="icon" role="presentation" aria-hidden="true">
//             <use href="/icons.svg#social-icon"></use>
//           </svg>
//           <h2>Connect with us</h2>
//           <p>Join the Vite community</p>
//           <ul>
//             <li>
//               <a href="https://github.com/vitejs/vite" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#github-icon"></use>
//                 </svg>
//                 GitHub
//               </a>
//             </li>
//             <li>
//               <a href="https://chat.vite.dev/" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#discord-icon"></use>
//                 </svg>
//                 Discord
//               </a>
//             </li>
//             <li>
//               <a href="https://x.com/vite_js" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#x-icon"></use>
//                 </svg>
//                 X.com
//               </a>
//             </li>
//             <li>
//               <a href="https://bsky.app/profile/vite.dev" target="_blank">
//                 <svg
//                   className="button-icon"
//                   role="presentation"
//                   aria-hidden="true"
//                 >
//                   <use href="/icons.svg#bluesky-icon"></use>
//                 </svg>
//                 Bluesky
//               </a>
//             </li>
//           </ul>
//         </div>
//       </section>

//       <div className="ticks"></div>
//       <section id="spacer"></section>
//     </>
//   )
// }

// export default App
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/auth.store";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginScreen from "./pages/Login";
import AdminLayout from "./layouts/AdminLayout";
import FeeDashboard from "./pages/FeeDashboard";
import ManageClasses from "./pages/ManageClasses";
import Announcements from "./pages/Announcements";
import ManageStudents from "./pages/ManageStudents";
import ManageStaff from "./pages/ManageStaff";
import PromoteStudents from "./pages/PromoteStudents";
import AddStaffForm from './pages/AddStaffForm';
import AddStaffSelect from "./pages/AddStaffSelect";
import CreateAnnouncement from "./pages/CreateAnnouncement";
import RegistrationInvite from "./pages/RegistrationInvite"; // Or AdminBulkUpload
import AdminProfile from "./pages/AdminProfile";
import InvoiceGenerator from "./pages/InvoiceGenerator";
import StudentFees from "./pages/StudentFees";
import AdminFeeManager from "./pages/AdminFeeManager";
import AddStudent from "./pages/AddStudent";
import AdminAttendanceDashboard from './pages/student-attendance-dashboard'; 
// (Make sure the path matches where you saved the file)

// We will build this next! You can create an empty file at src/pages/Dashboard.tsx for now so it doesn't crash.
import Dashboard from "./pages/Dashboard"; 

export default function App() {
  const hydrate = useAuthStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginScreen />} />

        {/* Protected Routes Wrapper */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'PRINCIPAL']} />}>
          
          {/* AdminLayout Wraps the Dashboard and inner pages */}
          <Route path="/" element={<AdminLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="classes" element={<ManageClasses />} />
            <Route path="announcements" element={<Announcements />} />
            <Route path="staff" element={<ManageStaff />} />
            
            {/* These pages render INSIDE the <Outlet /> of AdminLayout */}
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="fees" element={<FeeDashboard />} />
            <Route path="students" element={<ManageStudents />} />
            <Route path="promote-students" element={<PromoteStudents />} />
            <Route path="add-staff-select" element={<AddStaffSelect />} />
            <Route path="/add-staff-form" element={<AddStaffForm />} />
            <Route path="create-announcement" element={<CreateAnnouncement />} />
            <Route path="registration-invite" element={<RegistrationInvite />} />
            <Route path="profile" element={<AdminProfile />} />
            <Route path="invoice-generator" element={<InvoiceGenerator />} />
            <Route path="student-fees" element={<StudentFees />} />
            <Route path="fees" element={<AdminFeeManager />} />
            <Route path="add-student" element={<AddStudent />} />
            <Route path="/student-attendance-dashboard" element={<AdminAttendanceDashboard />} />

            
            
            {/* Future routes: */}
            {/* <Route path="students" element={<StudentsPage />} /> */}
            {/* <Route path="fees" element={<FeesPage />} /> */}
          </Route>

        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}