import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './layouts/AppLayout';

function PreviewEntry() {
  const { enterPreviewMode } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    enterPreviewMode();
    navigate('/app/dashboard', { replace: true });
  }, [enterPreviewMode, navigate]);
  return null;
}

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { AssessmentsPage } from './pages/AssessmentsPage';
import { ExamPredictorPage } from './pages/ExamPredictorPage';
import { AssessmentHistoryPage } from './pages/AssessmentHistoryPage';
import { AssessmentReportPage } from './pages/AssessmentReportPage';
import { QuizAttemptPage } from './pages/QuizAttemptPage';
import { QuizResultPage } from './pages/QuizResultPage';
import { GoalsPage } from './pages/GoalsPage';
import { ProgressPage } from './pages/ProgressPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { LoopAIPage } from './pages/LoopAIPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3400,
              style: {
                borderRadius: '10px',
                background: '#24143D',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 500,
              },
              success: { iconTheme: { primary: '#D6BFFF', secondary: '#24143D' } },
            }}
          />

          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/preview" element={<PreviewEntry />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

            {/* Protected application routes */}
            <Route
              path="/app"
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="subjects" element={<SubjectsPage />} />
              <Route path="assessments" element={<AssessmentsPage />} />
              <Route path="predictor" element={<ExamPredictorPage />} />
              <Route path="assessment-history" element={<AssessmentHistoryPage />} />
              <Route path="assessment-history/:id" element={<AssessmentReportPage />} />
              <Route path="quizzes" element={<Navigate to="/app/assessments" replace />} />
              <Route path="quizzes/:id/attempt" element={<QuizAttemptPage />} />
              <Route path="quizzes/results/:resultId" element={<QuizResultPage />} />
              <Route path="goals" element={<GoalsPage />} />
              <Route path="progress" element={<ProgressPage />} />
              <Route path="achievements" element={<AchievementsPage />} />
              <Route path="loop-ai" element={<LoopAIPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}
