import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { ErrorBoundary } from '../components/ErrorBoundary';

const LoginPage = lazy(() => import('../pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const DashboardPage = lazy(() => import('../pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const ExamDetailsPage = lazy(() => import('../pages/ExamDetailsPage').then((m) => ({ default: m.ExamDetailsPage })));
const OnboardingPage = lazy(() => import('../pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })));
const IdentityVerificationPage = lazy(() => import('../pages/IdentityVerificationPage').then((m) => ({ default: m.IdentityVerificationPage })));
const DeviceCheckPage = lazy(() => import('../pages/DeviceCheckPage').then((m) => ({ default: m.DeviceCheckPage })));
const InstructionsPage = lazy(() => import('../pages/InstructionsPage').then((m) => ({ default: m.InstructionsPage })));
const AssessmentPage = lazy(() => import('../pages/AssessmentPage').then((m) => ({ default: m.AssessmentPage })));
const ReviewPage = lazy(() => import('../pages/ReviewPage').then((m) => ({ default: m.ReviewPage })));
const CompletionPage = lazy(() => import('../pages/CompletionPage').then((m) => ({ default: m.CompletionPage })));
const PracticeCoachPage = lazy(() => import('../pages/PracticeCoachPage').then((m) => ({ default: m.PracticeCoachPage })));
const AttemptHistoryPage = lazy(() => import('../pages/AttemptHistoryPage').then((m) => ({ default: m.AttemptHistoryPage })));
const CandidateAnalyticsPage = lazy(() => import('../pages/CandidateAnalyticsPage').then((m) => ({ default: m.CandidateAnalyticsPage })));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const LoadingFallback: React.FC = () => (
  <div className="min-h-screen bg-slate-950 flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

export const AppRouter: React.FC = () => {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/exams/:examId"
            element={
              <ProtectedRoute>
                <ExamDetailsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/verify-identity"
            element={
              <ProtectedRoute>
                <IdentityVerificationPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/device-check"
            element={
              <ProtectedRoute>
                <DeviceCheckPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/instructions"
            element={
              <ProtectedRoute>
                <InstructionsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/assessment"
            element={
              <ProtectedRoute>
                <AssessmentPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/review"
            element={
              <ProtectedRoute>
                <ReviewPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/completion"
            element={
              <ProtectedRoute>
                <CompletionPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/coach"
            element={
              <ProtectedRoute>
                <PracticeCoachPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <AttemptHistoryPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <CandidateAnalyticsPage />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
};
