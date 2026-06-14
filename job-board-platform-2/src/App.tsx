import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { JobDetails } from './pages/JobDetails';
import { Profile } from './pages/Profile';
import { Dashboard } from './pages/Dashboard';
import { PostJob } from './pages/PostJob';
import { ManageJobs } from './pages/ManageJobs';
import { ApplicantsList } from './pages/ApplicantsList';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="flex flex-col min-h-screen bg-neutral-50" id="applet-master">
          <Navbar />
          
          <main className="flex-1" id="applet-viewport">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/job/:id" element={<JobDetails />} />

              {/* Protected Seeker & Recruiter routes */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              {/* Protected Recruiter / Admin Exclusive routes */}
              <Route
                path="/post-job"
                element={
                  <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
                    <PostJob />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/edit-job/:id"
                element={
                  <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
                    <PostJob />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manage-jobs"
                element={
                  <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
                    <ManageJobs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/applicants/job/:jobId"
                element={
                  <ProtectedRoute allowedRoles={['recruiter', 'admin']}>
                    <ApplicantsList />
                  </ProtectedRoute>
                }
              />

              {/* Redirect wildcards */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}
