import { Suspense, lazy, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import CustomCursor from './components/CustomCursor.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import Preloader from './components/Preloader.jsx';
import ScrollProgress from './components/ScrollProgress.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { LenisProvider } from './context/LenisContext.jsx';
import { NavigationProvider } from './context/NavigationContext.jsx';
import { SiteProvider } from './context/SiteContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import HomePage from './pages/HomePage.jsx';

const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage.jsx'));

function RouteFallback({ label = 'Loading archive...' }) {
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-[1680px] items-center px-5 pb-20 pt-28 font-mono text-xs tracking-[0.18em] text-[#AAA69E] uppercase sm:px-8 md:px-10">
      <span className="inline-flex items-center gap-3">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C46B42]" />
        {label}
      </span>
    </main>
  );
}

export default function App() {
  const location = useLocation();
  const skipPreloader = location.pathname !== '/';
  const [preloaderDone, setPreloaderDone] = useState(skipPreloader);
  const [heroReady, setHeroReady] = useState(skipPreloader);

  return (
    <ThemeProvider>
      <SiteProvider>
        <LenisProvider>
          <NavigationProvider>
            <div className="relative flex min-h-screen flex-col bg-[#090909] text-[#E9E5DD]">
              {/* Subtle ambient film grain overlay */}
              <div
                aria-hidden="true"
                className="archive-grain pointer-events-none fixed inset-0 z-[90]"
              />

              {!preloaderDone && (
                <Preloader
                  onReveal={() => setHeroReady(true)}
                  onComplete={() => {
                    setHeroReady(true);
                    setPreloaderDone(true);
                  }}
                />
              )}

              <CustomCursor />
              <ScrollProgress />
              <Navbar ready={heroReady} />

              <div
                data-scroll-rubber-content="true"
                className="flex min-h-screen flex-1 flex-col bg-[#090909]"
              >
                <div className="flex-1">
                  <ErrorBoundary>
                    <Routes>
                    <Route path="/" element={<HomePage ready={heroReady} />} />
                    <Route
                      path="/projects/:slug"
                      element={
                        <Suspense fallback={<RouteFallback label="Loading entry..." />}>
                          <ProjectDetailPage />
                        </Suspense>
                      }
                    />
                    <Route
                      path="/admin"
                      element={
                        <AuthProvider>
                          <Suspense fallback={<RouteFallback label="Loading admin console..." />}>
                            <AdminPage />
                          </Suspense>
                        </AuthProvider>
                      }
                    />
                    <Route
                      path="*"
                      element={
                        <Suspense fallback={<RouteFallback label="Resolving route..." />}>
                          <NotFoundPage />
                        </Suspense>
                      }
                    />
                    </Routes>
                  </ErrorBoundary>
                </div>
                <Footer />
              </div>
            </div>
          </NavigationProvider>
        </LenisProvider>
      </SiteProvider>
    </ThemeProvider>
  );
}
