import { useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import CustomCursor from './components/CustomCursor.jsx';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import Preloader from './components/Preloader.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { LenisProvider } from './context/LenisContext.jsx';
import AdminPage from './pages/AdminPage.jsx';
import HomePage from './pages/HomePage.jsx';

export default function App() {
  const location = useLocation();
  const [preloaderDone, setPreloaderDone] = useState(location.pathname !== '/');

  return (
    <AuthProvider>
      <LenisProvider>
        <div className="flex min-h-screen flex-col bg-[#141517] text-[#F2EFE9]">
          {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}
          <CustomCursor />
          <Navbar ready={preloaderDone} />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage ready={preloaderDone} />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </LenisProvider>
    </AuthProvider>
  );
}
