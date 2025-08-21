import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './components/HomePage';
import Login from './components/Login';
import Signup from './components/Signup';
import DailyPractice from './components/DailyPractice';
import PlacementTest from './components/PlacementTest';
import Resources from './components/Resources';
import MusicTinder from './components/MusicTinder';
import SpotifyCallback from './components/SpotifyCallback';

// Protected Route Component
function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();
  
  if (!currentUser) {
    return <Navigate to="/login" />;
  }
  
  return children;
}

function AppContent() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/placement-test" element={<PlacementTest />} />
            <Route path="/auth/spotify/callback" element={<SpotifyCallback />} />
            <Route 
              path="/daily-practice" 
              element={
                <ProtectedRoute>
                  <DailyPractice />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/music-tinder" 
              element={
                <ProtectedRoute>
                  <MusicTinder />
                </ProtectedRoute>
              } 
            />
            <Route path="/resources" element={<Resources />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
