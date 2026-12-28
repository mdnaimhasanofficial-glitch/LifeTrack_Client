import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import {
  ProtectedRoute,
  PublicOnlyRoute,
  RoleRoute,
  RootRedirect,
} from './routes/guards.jsx';

import Login from './pages/auth/Login.jsx';
import Register from './pages/auth/Register.jsx';

import Dashboard from './pages/user/Dashboard.jsx';
import WaterTracking from './pages/user/WaterTracking.jsx';
import ExerciseTracking from './pages/user/ExerciseTracking.jsx';
import SleepTracking from './pages/user/SleepTracking.jsx';
import ActivityHistory from './pages/user/ActivityHistory.jsx';
import WorkoutPlans from './pages/user/WorkoutPlans.jsx';
import Feedback from './pages/user/Feedback.jsx';
import Profile from './pages/user/Profile.jsx';

import TrainerDashboard from './pages/trainer/TrainerDashboard.jsx';
import AssignedUsers from './pages/trainer/AssignedUsers.jsx';
import TrainerWorkoutPlans from './pages/trainer/TrainerWorkoutPlans.jsx';
import TrainerFeedback from './pages/trainer/TrainerFeedback.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import UserManagement from './pages/admin/UserManagement.jsx';
import TrainerManagement from './pages/admin/TrainerManagement.jsx';
import TrainerAssignments from './pages/admin/TrainerAssignments.jsx';
import AdminWorkoutPlans from './pages/admin/AdminWorkoutPlans.jsx';
import FeedbackOverview from './pages/admin/FeedbackOverview.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              {/* User workspace */}
              <Route element={<RoleRoute roles={['user']} />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/water" element={<WaterTracking />} />
                <Route path="/exercise" element={<ExerciseTracking />} />
                <Route path="/sleep" element={<SleepTracking />} />
                <Route path="/history" element={<ActivityHistory />} />
                <Route path="/workout-plans" element={<WorkoutPlans />} />
                <Route path="/feedback" element={<Feedback />} />
              </Route>

              {/* Trainer workspace */}
              <Route element={<RoleRoute roles={['trainer']} />}>
                <Route path="/trainer" element={<TrainerDashboard />} />
                <Route path="/trainer/users" element={<AssignedUsers />} />
                <Route path="/trainer/workout-plans" element={<TrainerWorkoutPlans />} />
                <Route path="/trainer/feedback" element={<TrainerFeedback />} />
              </Route>

              {/* Admin workspace */}
              <Route element={<RoleRoute roles={['admin']} />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<UserManagement />} />
                <Route path="/admin/trainers" element={<TrainerManagement />} />
                <Route path="/admin/assignments" element={<TrainerAssignments />} />
                <Route path="/admin/workout-plans" element={<AdminWorkoutPlans />} />
                <Route path="/admin/feedback" element={<FeedbackOverview />} />
              </Route>

              {/* Shared profile for every role */}
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
