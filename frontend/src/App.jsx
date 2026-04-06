import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import GeneratorPage from './pages/GeneratorPage';
import DocumentsPage from './pages/DocumentsPage';
import DownloadPage from './pages/DownloadPage';
import AccountPage from './pages/AccountPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#16161f',
              color: '#e8e8f0',
              border: '1px solid #1e1e2e',
              borderRadius: '10px',
              fontSize: '14px',
              fontFamily: 'Space Grotesk, sans-serif',
            },
          }}
        />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<Navigate to="/generator" replace />} />
          <Route
            path="/generator"
            element={
              <ProtectedRoute>
                <Navbar />
                <GeneratorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/documents"
            element={
              <ProtectedRoute>
                <Navbar />
                <DocumentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/download/:id"
            element={
              <ProtectedRoute>
                <Navbar />
                <DownloadPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <Navbar />
                <AccountPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
