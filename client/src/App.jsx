import { Suspense, lazy, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import CustomCursor from './components/CustomCursor.jsx';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import Preloader from './components/Preloader.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { LenisProvider } from './context/LenisContext.jsx';
import HomePage from './pages/HomePage.jsx';

const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage.jsx'));

export default function App() {
  const location = useLocation();
  const skipPreloader = location.pathname !== '/';
  const [preloaderDone, setPreloaderDone] = useState(skipPreloader);
  const [bgReady, setBgReady] = useState(skipPreloader);
  const [heroReady, setHeroReady] = useState(skipPreloader);

  return (
    <LenisProvider>
      <div className="relative flex min-h-screen flex-col bg-[#0b0c0e] text-[#F2EFE9]">
        {!preloaderDone && (
          <Preloader
            onSplitStart={() => setBgReady(true)}
            onReveal={() => setHeroReady(true)}
            onComplete={() => {
              setHeroReady(true);
              setPreloaderDone(true);
            }}
          />
        )}
        <CustomCursor />
        <Navbar ready={heroReady} />
        <div
          data-scroll-rubber-content="true"
          className="flex min-h-screen flex-1 flex-col bg-[#141517]"
        >
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage ready={heroReady} bgReady={bgReady} />} />
              <Route
                path="/projects/:slug"
                element={
                  <Suspense
                    fallback={
                      <main className="mx-auto min-h-[100dvh] max-w-[1440px] px-6 pb-20 pt-28 font-mono text-xs tracking-[0.14em] text-[#B8B3AD] uppercase sm:px-10 md:px-12">
                        Loading project...
                      </main>
                    }
                  >
                    <ProjectDetailPage />
                  </Suspense>
                }
              />
              <Route
                path="/admin"
                element={
                  <AuthProvider>
                    <Suspense
                      fallback={
                        <main className="mx-auto min-h-[100dvh] max-w-4xl px-6 pb-20 pt-28 font-mono text-xs tracking-[0.14em] text-[#B8B3AD] uppercase">
                          Loading workspace...
                        </main>
                      }
                    >
                      <AdminPage />
                    </Suspense>
                  </AuthProvider>
                }
              />
              <Route
                path="*"
                element={
                  <Suspense
                    fallback={
                      <main className="mx-auto min-h-[100dvh] max-w-3xl px-6 pb-20 pt-28 font-mono text-xs tracking-[0.14em] text-[#B8B3AD] uppercase">
                        Loading...
                      </main>
                    }
                  >
                    <NotFoundPage />
                  </Suspense>
                }
              />
            </Routes>
          </div>
          <Footer />
        </div>
      </div>
    </LenisProvider>
  );
}
