import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { I18nProvider } from './i18n/I18nContext';
import { ToastProvider } from './components/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';
import UpdatePrompt from './components/UpdatePrompt';
import Layout from './components/Layout';
import { LoadingState } from './components/StatusFeedback';

const HomePage = lazy(() => import('./pages/HomePage'));
const RsvpPage = lazy(() => import('./pages/RsvpPage'));
const GoingPage = lazy(() => import('./pages/GoingPage'));
const SchedulePage = lazy(() => import('./pages/SchedulePage'));
const PackingPage = lazy(() => import('./pages/PackingPage'));
const PollsPage = lazy(() => import('./pages/PollsPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const MorePage = lazy(() => import('./pages/MorePage'));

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
                  <Route path="/rsvp" element={<RsvpPage />} />
                  <Route path="/going" element={<GoingPage />} />
                  <Route path="/schedule" element={<SchedulePage />} />
                  <Route path="/packing" element={<PackingPage />} />
                  <Route path="/polls" element={<PollsPage />} />
                  <Route path="/gallery" element={<GalleryPage />} />
                  <Route path="/more" element={<MorePage />} />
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
