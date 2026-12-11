import { Route, Routes } from 'react-router-dom';
import CustomCursor from './components/CustomCursor.jsx';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { LenisProvider } from './context/LenisContext.jsx';
import AdminPage from './pages/AdminPage.jsx';
import HomePage from './pages/HomePage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <LenisProvider>
        <div className="flex min-h-screen flex-col bg-[#0E0F10] text-[#CBC7C1]">
          <CustomCursor />
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </LenisProvider>
    </AuthProvider>
  );
}
