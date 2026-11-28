import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { I18nProvider } from './i18n/I18nContext';
import { ToastProvider } from './components/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';
import UpdatePrompt from './components/UpdatePrompt';
import Layout from './components/Layout';
import { LoadingState } from './components/StatusFeedback';

// 5 primary screens + 1 hidden organizer admin route:
// 1. Home
// 2. About The Hike
// 3. Pay
// 4. RSVP (with Who's Going integrated)
// 5. More (Schedule, Packing, Polls, Gallery, Contacts, Language)
// 6. Admin (hidden route /admin)
const HomePage = lazy(() => import('./pages/HomePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const PayPage = lazy(() => import('./pages/PayPage'));
const RsvpPage = lazy(() => import('./pages/RsvpPage'));
const MorePage = lazy(() => import('./pages/MorePage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

export default function App() {
  return (
    <I18nProvider>
      <ToastProvider>
        <BrowserRouter>
          <Layout>
            <ErrorBoundary>
              <Suspense fallback={<LoadingState />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/pay" element={<PayPage />} />
                  <Route path="/rsvp" element={<RsvpPage />} />
                  <Route path="/more" element={<MorePage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  {/* Backward-compatibility redirects for any cached URLs */}
                  <Route path="/going" element={<Navigate to="/rsvp" replace />} />
                  <Route path="/schedule" element={<Navigate to="/about" replace />} />
                  <Route path="/packing" element={<Navigate to="/more" replace />} />
                  <Route path="/polls" element={<Navigate to="/more" replace />} />
                  <Route path="/gallery" element={<Navigate to="/more" replace />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </Layout>
          <UpdatePrompt />
        </BrowserRouter>
      </ToastProvider>
    </I18nProvider>
  );
}
