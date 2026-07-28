import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminProtectedRoute } from './AdminProtectedRoute';
import { ErrorBoundary } from '../components/ErrorBoundary';

const AdminLoginPage = lazy(() => import('../pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })));
const AdminDashboardPage = lazy(() => import('../pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const AdminExamListPage = lazy(() => import('../pages/AdminExamListPage').then((m) => ({ default: m.AdminExamListPage })));
const AdminExamDetailPage = lazy(() => import('../pages/AdminExamDetailPage').then((m) => ({ default: m.AdminExamDetailPage })));
const AdminUserListPage = lazy(() => import('../pages/AdminUserListPage').then((m) => ({ default: m.AdminUserListPage })));
const AdminAttemptListPage = lazy(() => import('../pages/AdminAttemptListPage').then((m) => ({ default: m.AdminAttemptListPage })));
const AdminAttemptDetailPage = lazy(() => import('../pages/AdminAttemptDetailPage').then((m) => ({ default: m.AdminAttemptDetailPage })));
const AdminPassagesPage = lazy(() => import('../pages/AdminPassagesPage').then((m) => ({ default: m.AdminPassagesPage })));
const AdminTypingPromptsPage = lazy(() => import('../pages/AdminTypingPromptsPage').then((m) => ({ default: m.AdminTypingPromptsPage })));
const AdminAnalyticsPage = lazy(() => import('../pages/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const LoadingFallback: React.FC = () => (
  <div className="min-h-screen bg-slate-950 flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

export const AdminAppRouter: React.FC = () => {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/login" element={<AdminLoginPage />} />

          <Route
            path="/dashboard"
            element={
              <AdminProtectedRoute>
                <AdminDashboardPage />
              </AdminProtectedRoute>
            }
          />

          <Route
            path="/exams"
            element={
              <AdminProtectedRoute>
                <AdminExamListPage />
              </AdminProtectedRoute>
            }
          />

          <Route
            path="/exams/:examId"
            element={
              <AdminProtectedRoute>
                <AdminExamDetailPage />
              </AdminProtectedRoute>
            }
          />

          <Route
            path="/users"
            element={
              <AdminProtectedRoute>
                <AdminUserListPage />
              </AdminProtectedRoute>
            }
          />

          <Route
            path="/attempts"
            element={
              <AdminProtectedRoute>
                <AdminAttemptListPage />
              </AdminProtectedRoute>
            }
          />

          <Route
            path="/attempts/:attemptId"
            element={
              <AdminProtectedRoute>
                <AdminAttemptDetailPage />
              </AdminProtectedRoute>
            }
          />

          <Route
            path="/passages"
            element={
              <AdminProtectedRoute>
                <AdminPassagesPage />
              </AdminProtectedRoute>
            }
          />

          <Route
            path="/typing-prompts"
            element={
              <AdminProtectedRoute>
                <AdminTypingPromptsPage />
              </AdminProtectedRoute>
            }
          />

          <Route
            path="/analytics"
            element={
              <AdminProtectedRoute>
                <AdminAnalyticsPage />
              </AdminProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
};
